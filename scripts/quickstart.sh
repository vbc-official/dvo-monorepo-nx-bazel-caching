#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="145"
SKILL_SLUG="dvo-monorepo-nx-bazel-caching"
REPO_URL="https://github.com/vbc-official/dvo-monorepo-nx-bazel-caching.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Monorepo Tooling" "Nx, Turborepo, Bazel, or Rush/Moon and package manager (pnpm, npm, yarn, Go, Python)."
  printf '  - %s: %s\n' "Workspace Graph" "Apps, shared libraries, and task pipeline (build, test, lint, typecheck)."
  printf '  - %s: %s\n' "CI Provider" "GitHub Actions, GitLab CI, or Buildkite and base-commit comparison strategy."
  printf '  - %s: %s\n' "Remote Cache Backend" "S3/GCS bucket, Nx Cloud, Vercel Remote Cache, or Bazel Remote Cache."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Configured nx.json / turbo.json / Bazel rules with explicit inputs, outputs, and env keys"
  printf '%s\n' "2. [ ] CI workflow running affected-only targets with proper base-branch git depth"
  printf '%s\n' "3. [ ] Remote build cache connected and authenticated"
  printf '%s\n' "4. [ ] Before/after CI duration and cache hit-rate verification"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
