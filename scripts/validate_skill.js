#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
