#!/usr/bin/env bash
# Recount the checkboxes in egm-test-plan.md and rewrite its counts table.
set -euo pipefail

plan="${1:-$(dirname "$0")/egm-test-plan.md}"

total=$(grep -cE '^[0-9]+\. \[[ xX]\] ' "$plan" || true)
done_count=$(grep -cE '^[0-9]+\. \[[xX]\] ' "$plan" || true)
remaining=$((total - done_count))

tmp=$(mktemp)
awk -v row="| $total | $done_count | $remaining |" '
  /^\| Total checkpoints \| Completed \| Remaining \|$/ { print; header = NR; next }
  header && NR == header + 2 { print row; next }
  { print }
' "$plan" > "$tmp"
cat "$tmp" > "$plan"
rm -f "$tmp"

echo "Total: $total  Completed: $done_count  Remaining: $remaining"
