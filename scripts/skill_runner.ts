import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
