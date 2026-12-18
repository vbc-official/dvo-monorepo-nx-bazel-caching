<#
.SYNOPSIS
PowerShell runner for standalone skill repository dvo-monorepo-nx-bazel-caching.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dvo-monorepo-nx-bazel-caching'
)

$ErrorActionPreference = 'Stop'
$SkillId = '145'
$SkillSlug = 'dvo-monorepo-nx-bazel-caching'
$RepoUrl = 'https://github.com/vbc-official/dvo-monorepo-nx-bazel-caching.git'

$RequiredInputs = @(
    @{ Field = 'Monorepo Tooling'; Detail = 'Nx, Turborepo, Bazel, or Rush/Moon and package manager (pnpm, npm, yarn, Go, Python).' },
    @{ Field = 'Workspace Graph'; Detail = 'Apps, shared libraries, and task pipeline (build, test, lint, typecheck).' },
    @{ Field = 'CI Provider'; Detail = 'GitHub Actions, GitLab CI, or Buildkite and base-commit comparison strategy.' },
    @{ Field = 'Remote Cache Backend'; Detail = 'S3/GCS bucket, Nx Cloud, Vercel Remote Cache, or Bazel Remote Cache.' }
)
$Checklist = @(
    'Configured nx.json / turbo.json / Bazel rules with explicit inputs, outputs, and env keys',
    'CI workflow running affected-only targets with proper base-branch git depth',
    'Remote build cache connected and authenticated',
    'Before/after CI duration and cache hit-rate verification'
)

$WorkflowSteps = @(
    @{ Step = 'Audit Task Graph and Declare Strict Inputs/Outputs'; Actions = @('Define task dependencies (^build before build/test) in nx.json, turbo.json, or BUILD.bazel.', 'Explicitly list environment variables and config files that affect build output to prevent poisoned cache hits.') },
    @{ Step = 'Configure Affected-Only Execution in CI'; Actions = @('Use shallow=0 or fetch-depth: 0 (or merge-base calculation) so CI accurately compares HEAD against the target base branch.', 'Run affected commands (nx affected -t lint test build or turbo run ... --filter=[origin/main...HEAD]).') },
    @{ Step = 'Enable Remote Build Cache'; Actions = @('Connect CI runners to a shared remote cache (S3/GCS self-hosted or managed cache) with compression enabled.', 'Configure cache signing/keying by OS, architecture, and Node/compiler version.') },
    @{ Step = 'Handle Global Root Changes Safely'; Actions = @('Configure implicitDependencies / globalDependencies for root lockfiles, tsconfig.base.json, and CI workflows.', 'Ensure a lockfile update triggers full affected validation across dependent packages.') },
    @{ Step = 'Benchmark Cache Hit Rate and Correctness'; Actions = @('Run CI twice on a no-op change and verify near-100% remote cache hit rate and sub-2-minute completion.', 'Verify a deliberate test failure in a shared library still fails all downstream affected apps.') }
)
$Rules = @(
    'Always fetch git history (fetch-depth: 0 or base ref) in CI; shallow clones break affected-diff calculation.',
    'Never include secrets or timestamps in cached build outputs.',
    'Separate build-affecting env vars (NEXT_PUBLIC_*, API_URL) into task env inputs so staging and prod builds never collide in cache.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Remote Build Caching and Affected-Only CI in Monorepos'
            Category = 'Cloud, DevOps & Platform'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
