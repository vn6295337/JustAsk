# JustAsk Registry Architecture

## Overview

Multi-pipeline system for discovering, enriching, and managing AI model metadata from Google, Groq, and OpenRouter.

## Directory Structure

```
justask-registry/
├── src/
│   ├── main.py                   # Unified CLI entry point
│   ├── pipelines/
│   │   ├── base.py               # Base pipeline runner
│   │   ├── google/steps/         # Google pipeline (8 steps)
│   │   ├── groq/steps/           # Groq pipeline (9 steps)
│   │   └── openrouter/steps/     # OpenRouter pipeline (21 steps)
│   └── utils/                    # Shared utilities (db, publish_gate, model_aa_mapping, rate_limit_parser)
├── config/
│   ├── google/                   # Google pipeline configs
│   ├── groq/                     # Groq pipeline configs
│   └── openrouter/               # OpenRouter pipeline configs
├── outputs/                      # Pipeline outputs (tracked; CI commits updates)
│   ├── google/
│   ├── groq/
│   └── openrouter/
├── tests/                        # Test suite
├── pyproject.toml
└── requirements.txt
```

## Usage

```bash
# Run from project root
python3 -m src.main google --steps 1-7      # daily: fetch, refresh draft (6), compare draft with live (7)
python3 -m src.main groq --steps 1-8        # daily: ... refresh draft (7), compare (8)
python3 -m src.main openrouter --steps 1-20 # daily: ... refresh draft (19), compare (20)
# Publish (manual): Google step 8, Groq step 9, OpenRouter step 21, via registry-<provider>-deploy.yml

# Dry run
python3 -m src.main google --dry-run

# Specific steps
python3 -m src.main openrouter --steps 1,3,5
```

## Pipelines

### Google Pipeline (8 steps)
Fetches models from Google AI API, enriches with modality information.

### Groq Pipeline (9 steps)
Scrapes Groq's model catalog, extracts license/modality data.
Requires Selenium/Chrome for web scraping.

### OpenRouter Pipeline (21 steps)
Most comprehensive - aggregates models from multiple providers with full license and modality enrichment.

## Data Flow

```
Source → Fetch → Filter → Enrich → Normalize → Compare → Deploy
```

1. **Fetch**: Get raw model data from API/web
2. **Filter**: Apply inclusion/exclusion rules
3. **Enrich**: Add licenses, modalities, provider info
4. **Normalize**: Standardize field names and values
5. **Compare**: Diff the staging table (10) against the live table (11)
6. **Deploy** (manual, `registry-<provider>-deploy.yml`, `workflow_dispatch`): runs only if the publish gate passes, then copies the provider's rows from table 10 to 11

## Configuration

Each pipeline has its own config directory:
- `config/google/` - filtering_rules.json, licenses.json, etc.
- `config/groq/` - api_endpoints.json, hf_mappings.json, etc.
- `config/openrouter/` - filtering_rules.json, provider_enrichment.json, etc.

## Database

Tables in schema `justask` (Supabase):
- `10_free-models-staging` - Written by the daily pipelines (draft)
- `11_free-models-live` - Read by the dashboard and the ranking; written only by the deploy step
- `22_router-provider-rate-limits` - Also written by the deploy step (`src/utils/rate_limit_parser.py`)
- `21_router-model-benchmark-map` - Rebuilt by each deploy workflow after the publish (`src/utils/model_aa_mapping.py`), and nightly by the AA refresh

**Publish gate** (`src/utils/publish_gate.py`): the deploy refuses to publish a provider's rows if the two tables' columns differ, the provider has no staged rows, the staged count is more than `PUBLISH_MAX_DROP_PCT` (default 20%) below the live count, a required field is empty, or a model appears twice. If a check cannot run, the publish is blocked.

See [security.md](./security.md) for RLS configuration. Table details: [../database-map.md](../database-map.md).
