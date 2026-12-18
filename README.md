# Remote Build Caching and Affected-Only CI in Monorepos (Tăng tốc CI Monorepo bằng Remote Build Cache với Nx và Bazel)

> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-monorepo-nx-bazel-caching` | **License:** MIT

- **EN:** Accelerates monorepo CI/CD pipelines using Nx, Turborepo, or Bazel remote build caching, affected-graph detection, and Hermetic task dependencies.
- **VI:** **Tăng tốc CI Monorepo bằng Remote Build Cache với Nx và Bazel** - Tăng tốc pipeline CI/CD cho monorepo bằng remote build cache trên Nx, Turborepo hoặc Bazel, chỉ chạy vùng bị ảnh hưởng và quản lý phụ thuộc task khép kín.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Remote Build Caching and Affected-Only CI in Monorepos** (**Tăng tốc CI Monorepo bằng Remote Build Cache với Nx và Bazel**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Monorepo CI rebuilds and retests all 20+ packages on a 1-line change to a single leaf app or README.
- Developers wait 20+ minutes for CI feedback and duplicate identical build/test work across PRs.
- Ensuring deterministic cache hits across local developer machines and ephemeral CI runners.

**Sample Prompts (EN / VI):**
- *"Use `dvo-monorepo-nx-bazel-caching` to execute Remote Build Caching and Affected-Only CI in Monorepos for my current project."*
- *"Áp dụng skill `dvo-monorepo-nx-bazel-caching` (Tăng tốc CI Monorepo bằng Remote Build Cache với Nx và Bazel) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Remote Build Caching and Affected-Only CI in Monorepos."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Run lint, build, and test only on projects affected by the PR diff (plus their downstream dependents).
- Make tasks hermetic by declaring exact inputs (source files, env vars, lockfiles) and outputs so remote cache hits are 100% safe.
- Read-only remote cache on untrusted PRs if needed, with read-write cache population from trusted main/CI builds.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Monorepo Tooling** | Nx, Turborepo, Bazel, or Rush/Moon and package manager (pnpm, npm, yarn, Go, Python). |
| **Workspace Graph** | Apps, shared libraries, and task pipeline (build, test, lint, typecheck). |
| **CI Provider** | GitHub Actions, GitLab CI, or Buildkite and base-commit comparison strategy. |
| **Remote Cache Backend** | S3/GCS bucket, Nx Cloud, Vercel Remote Cache, or Bazel Remote Cache. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Monorepo Tooling": "<Nx, Turborepo, Bazel, or Rush/Moon and package m>",
  "Workspace Graph": "<Apps, shared libraries, and task pipeline (build>",
  "CI Provider": "<GitHub Actions, GitLab CI, or Buildkite and base>",
  "Remote Cache Backend": "<S3/GCS bucket, Nx Cloud, Vercel Remote Cache, or>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Audit Task Graph and Declare Strict Inputs/Outputs
  - Define task dependencies (^build before build/test) in nx.json, turbo.json, or BUILD.bazel.
  - Explicitly list environment variables and config files that affect build output to prevent poisoned cache hits.

### Step 2: Configure Affected-Only Execution in CI
  - Use shallow=0 or fetch-depth: 0 (or merge-base calculation) so CI accurately compares HEAD against the target base branch.
  - Run affected commands (nx affected -t lint test build or turbo run ... --filter=[origin/main...HEAD]).

### Step 3: Enable Remote Build Cache
  - Connect CI runners to a shared remote cache (S3/GCS self-hosted or managed cache) with compression enabled.
  - Configure cache signing/keying by OS, architecture, and Node/compiler version.

### Step 4: Handle Global Root Changes Safely
  - Configure implicitDependencies / globalDependencies for root lockfiles, tsconfig.base.json, and CI workflows.
  - Ensure a lockfile update triggers full affected validation across dependent packages.

### Step 5: Benchmark Cache Hit Rate and Correctness
  - Run CI twice on a no-op change and verify near-100% remote cache hit rate and sub-2-minute completion.
  - Verify a deliberate test failure in a shared library still fails all downstream affected apps.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Always fetch git history (fetch-depth: 0 or base ref) in CI; shallow clones break affected-diff calculation.
- Never include secrets or timestamps in cached build outputs.
- Separate build-affecting env vars (NEXT_PUBLIC_*, API_URL) into task env inputs so staging and prod builds never collide in cache.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Omitting an environment variable from task inputs, causing a staging build to receive a cached production URL bundle.
- [!] Using fetch-depth: 1 in GitHub Actions, causing nx affected to fail or fall back to running everything.
- [!] Caching node_modules alongside task outputs, bloating cache transfers.

### Verification Checklist
- [ ] Configured nx.json / turbo.json / Bazel rules with explicit inputs, outputs, and env keys
- [ ] CI workflow running affected-only targets with proper base-branch git depth
- [ ] Remote build cache connected and authenticated
- [ ] Before/after CI duration and cache hit-rate verification

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dvo-monorepo-nx-bazel-caching.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dvo-monorepo-nx-bazel-caching` (Windows) or `~/.gemini/config/plugins/dvo-monorepo-nx-bazel-caching` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dvo-monorepo-nx-bazel-caching/` into `.agents/skills/dvo-monorepo-nx-bazel-caching` or `.claude/skills/dvo-monorepo-nx-bazel-caching`.

### Repository Layout / Cấu trúc tệp
```text
dvo-monorepo-nx-bazel-caching/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dvo-monorepo-nx-bazel-caching/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
