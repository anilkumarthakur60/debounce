# GitHub Configuration

This directory contains GitHub-specific configuration files for the debounce-kit project.

## Directory Structure

```
.github/
├── workflows/              # GitHub Actions CI/CD workflows
│   ├── ci.yml             # Main CI pipeline (validation & build)
│   ├── publish.yml        # npm publishing workflow
│   ├── security.yml       # Security checks and audits
│   ├── quality.yml        # Code quality and bundle analysis
│   └── release.yml        # Automated release management
├── ISSUE_TEMPLATE/        # Issue templates
│   ├── bug_report.md
│   └── feature_request.md
├── pull_request_template.md   # PR template
├── CODEOWNERS             # Code ownership rules
├── dependabot.yml         # Dependency update automation
└── README.md              # This file
```

## Quick Start

### 1. Initial Setup

After pushing this configuration:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Add `NPM_TOKEN` secret with your npm authentication token
3. (Optional) Configure branch protection rules

### 2. Local Development

```bash
npm run validate     # Validate all checks
npm run build        # Build the package
npm run lint:fix     # Auto-fix linting issues
```

### 3. Creating a Release

Via GitHub Actions UI:

- Go to **Actions** → **Release**
- Click **Run workflow**
- Input version number (e.g., 1.0.1)
- Select release type

Or manually:

```bash
npm version 1.0.1
git push origin main --follow-tags
```

## Workflows

### CI Pipeline (`ci.yml`)

- Runs on: push to main/develop, all PRs
- Tests on: Node 18, 20, 22
- Validates: TypeScript, ESLint, Prettier, Build

### Publishing (`publish.yml`)

- Runs on: GitHub releases or manual dispatch
- Publishes to npm with authentication
- Requires `NPM_TOKEN` secret

### Security (`security.yml`)

- Runs on: push, PRs, daily schedule
- Audits: npm packages, vulnerabilities

### Code Quality (`quality.yml`)

- Runs on: push, PRs
- Analyzes: Types, linting, formatting
- Reports: Bundle sizes, artifacts

### Release Management (`release.yml`)

- Runs on: Manual workflow dispatch
- Updates: package.json version
- Creates: Git tag, GitHub Release

## Automation Features

- **Dependency updates**: Dependabot checks for updates weekly
- **Issue templates**: Guide users when reporting issues
- **PR template**: Ensures quality PRs with checklist
- **Code owners**: Automatic review assignment
- **Build artifacts**: Auto-generated on each build

## Configuration Notes

- **Node versions**: Pinned to LTS (18.x, 20.x) and latest (22.x)
- **npm registry**: Uses official npmjs.org
- **Branch protection**: Recommended for main branch
- **Status checks**: All CI jobs must pass before merge

## Troubleshooting

**Publishing fails?**

- Check NPM_TOKEN in secrets
- Verify token hasn't expired
- Ensure package name is available

**CI fails locally?**

- Run `npm run validate` locally
- Check Node version matches workflow
- Clear cache: `npm ci`

**Workflows not running?**

- Check branch name (main/develop)
- Verify workflow file syntax YAML
- Enable Actions in Settings

## See Also

- [CONTRIBUTING.md](../../CONTRIBUTING.md) - Detailed contribution guide
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [npm Token Management](https://docs.github.com/en/packages/working-with-a-github-packages-registry)
