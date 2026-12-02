/**
 * Last-resort models: used only when the ranking cannot be read
 * (Supabase error or timeout with no cached copy, or an empty table).
 *
 * At startup, discoverLastResortModels() reads each provider's model list and
 * keeps the Gemma models whose names match:
 *   Google:     gemma-*-*-it            (Gemini API, e.g. models/gemma-4-31b-it)
 *   OpenRouter: google/gemma-*-*-it:free
 * ordered by Gemma version (first number after "gemma-"), then size (first
 * "<number>b"), largest first. Google matches come first, then OpenRouter.
 * If a provider's list cannot be read or has no match, its pinned model is
 * used instead; the pinned models are also kept at the end as a backup.
 */
import axios from 'axios';
import { getApiKey } from '../utils/supabase.js';

const DISCOVERY_TIMEOUT_MS = 5000;
const MAX_GOOGLE_PAGES = 10;

export const PINNED_LAST_RESORT = Object.freeze([
  Object.freeze({ provider: 'gemini', modelName: 'gemma-4-31b-it' }),
  Object.freeze({ provider: 'openrouter', modelName: 'google/gemma-4-31b-it:free' }),
]);

const GOOGLE_PATTERN = /^gemma-.+-.+-it$/;
const OPENROUTER_PATTERN = /^google\/gemma-.+-.+-it:free$/;

let discovered = null; // [{ provider, modelName }] once discovery has run

/** "gemma-4-31b-it" -> { version: 4, size: 31 }; missing parts sort last. */
export const gemmaSortKey = (modelName) => {
  const name = String(modelName).replace(/^google\//, '');
  const versionMatch = name.match(/^gemma-(\d+(?:\.\d+)?)/);
  const rest = versionMatch ? name.slice(versionMatch[0].length) : name;
  const sizeMatch = rest.match(/(\d+(?:\.\d+)?)b/);
  return {
    version: versionMatch ? parseFloat(versionMatch[1]) : -1,
    size: sizeMatch ? parseFloat(sizeMatch[1]) : -1,
  };
};

const byVersionThenSize = (a, b) => {
  const ka = gemmaSortKey(a);
  const kb = gemmaSortKey(b);
  return kb.version - ka.version || kb.size - ka.size || a.localeCompare(b);
};

/** Google model names ("models/gemma-4-31b-it") that match, best first. */
export const matchGoogleGemma = (models) =>
  [...new Set(
    (models || [])
      .filter((m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => GOOGLE_PATTERN.test(name))
  )].sort(byVersionThenSize);

/** OpenRouter model IDs that match, best first. */
export const matchOpenRouterGemma = (models) =>
  [...new Set(
    (models || []).map((m) => String(m.id || '')).filter((id) => OPENROUTER_PATTERN.test(id))
  )].sort(byVersionThenSize);

const fetchGoogleModels = async () => {
  const apiKey = await getApiKey('gemini');
  const all = [];
  let pageToken;
  for (let page = 0; page < MAX_GOOGLE_PAGES; page++) {
    const { data } = await axios.get('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': apiKey },
      params: pageToken ? { pageToken } : {},
      timeout: DISCOVERY_TIMEOUT_MS,
    });
    all.push(...(data.models || []));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return all;
};

const fetchOpenRouterModels = async () => {
  const apiKey = await getApiKey('openrouter');
  const { data } = await axios.get('https://openrouter.ai/api/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` },
    timeout: DISCOVERY_TIMEOUT_MS,
  });
  return data.data || [];
};

/**
 * Build the last-resort list from the providers' model lists.
 * Fetchers can be injected for tests. Never throws.
 */
export const discoverLastResortModels = async ({
  fetchGoogle = fetchGoogleModels,
  fetchOpenRouter = fetchOpenRouterModels,
} = {}) => {
  const [google, openrouter] = await Promise.allSettled([fetchGoogle(), fetchOpenRouter()]);
  const pinned = (provider) => PINNED_LAST_RESORT.filter((m) => m.provider === provider).map((m) => m.modelName);

  const pick = (result, match, provider) => {
    if (result.status !== 'fulfilled') {
      console.warn(`[LastResort] ${provider} model list unavailable (${result.reason?.message}); using pinned model`);
      return pinned(provider);
    }
    const names = match(result.value);
    if (names.length === 0) {
      console.warn(`[LastResort] No Gemma match in the ${provider} model list; using pinned model`);
      return pinned(provider);
    }
    return names;
  };

  const list = [
    ...pick(google, matchGoogleGemma, 'gemini').map((modelName) => ({ provider: 'gemini', modelName })),
    ...pick(openrouter, matchOpenRouterGemma, 'openrouter').map((modelName) => ({ provider: 'openrouter', modelName })),
  ];
  // Pinned models stay at the end as a backup (skipped if already listed)
  for (const p of PINNED_LAST_RESORT) {
    if (!list.some((m) => m.provider === p.provider && m.modelName === p.modelName)) list.push({ ...p });
  }

  discovered = list;
  console.log(`[LastResort] ${list.map((m) => `${m.provider}:${m.modelName}`).join(', ')}`);
  return list;
};

/** Current last-resort chain (pinned models until discovery has run). */
export const getLastResortModels = () =>
  (discovered || PINNED_LAST_RESORT).map((m) => ({ ...m, rank: 0, fallback: true }));

/** Test helper */
export const _resetLastResort = () => {
  discovered = null;
};
