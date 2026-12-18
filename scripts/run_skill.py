#!/usr/bin/env python3
"""Python runner and input validator for dvo-monorepo-nx-bazel-caching."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "145",
  "slug": "dvo-monorepo-nx-bazel-caching",
  "title": "Remote Build Caching and Affected-Only CI in Monorepos",
  "description": "Accelerates monorepo CI/CD pipelines using Nx, Turborepo, or Bazel remote build caching, affected-graph detection, and Hermetic task dependencies.",
  "category": "Cloud, DevOps & Platform",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Monorepo Tooling",
      "detail": "Nx, Turborepo, Bazel, or Rush/Moon and package manager (pnpm, npm, yarn, Go, Python)."
    },
    {
      "field": "Workspace Graph",
      "detail": "Apps, shared libraries, and task pipeline (build, test, lint, typecheck)."
    },
    {
      "field": "CI Provider",
      "detail": "GitHub Actions, GitLab CI, or Buildkite and base-commit comparison strategy."
    },
    {
      "field": "Remote Cache Backend",
      "detail": "S3/GCS bucket, Nx Cloud, Vercel Remote Cache, or Bazel Remote Cache."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Audit Task Graph and Declare Strict Inputs/Outputs",
      "actions": [
        "Define task dependencies (^build before build/test) in nx.json, turbo.json, or BUILD.bazel.",
        "Explicitly list environment variables and config files that affect build output to prevent poisoned cache hits."
      ]
    },
    {
      "stepTitle": "Configure Affected-Only Execution in CI",
      "actions": [
        "Use shallow=0 or fetch-depth: 0 (or merge-base calculation) so CI accurately compares HEAD against the target base branch.",
        "Run affected commands (nx affected -t lint test build or turbo run ... --filter=[origin/main...HEAD])."
      ]
    },
    {
      "stepTitle": "Enable Remote Build Cache",
      "actions": [
        "Connect CI runners to a shared remote cache (S3/GCS self-hosted or managed cache) with compression enabled.",
        "Configure cache signing/keying by OS, architecture, and Node/compiler version."
      ]
    },
    {
      "stepTitle": "Handle Global Root Changes Safely",
      "actions": [
        "Configure implicitDependencies / globalDependencies for root lockfiles, tsconfig.base.json, and CI workflows.",
        "Ensure a lockfile update triggers full affected validation across dependent packages."
      ]
    },
    {
      "stepTitle": "Benchmark Cache Hit Rate and Correctness",
      "actions": [
        "Run CI twice on a no-op change and verify near-100% remote cache hit rate and sub-2-minute completion.",
        "Verify a deliberate test failure in a shared library still fails all downstream affected apps."
      ]
    }
  ],
  "rules": [
    "Always fetch git history (fetch-depth: 0 or base ref) in CI; shallow clones break affected-diff calculation.",
    "Never include secrets or timestamps in cached build outputs.",
    "Separate build-affecting env vars (NEXT_PUBLIC_*, API_URL) into task env inputs so staging and prod builds never collide in cache."
  ],
  "pitfalls": [
    "Omitting an environment variable from task inputs, causing a staging build to receive a cached production URL bundle.",
    "Using fetch-depth: 1 in GitHub Actions, causing nx affected to fail or fall back to running everything.",
    "Caching node_modules alongside task outputs, bloating cache transfers."
  ],
  "checklist": [
    "Configured nx.json / turbo.json / Bazel rules with explicit inputs, outputs, and env keys",
    "CI workflow running affected-only targets with proper base-branch git depth",
    "Remote build cache connected and authenticated",
    "Before/after CI duration and cache hit-rate verification"
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
