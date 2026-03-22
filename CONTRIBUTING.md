# Contributing Guide

## Setting Up CI/CD

This project uses GitHub Actions for continuous integration and deployment. All workflows are located in `.github/workflows/`.

### Workflows Overview

#### 1. **CI Workflow** (`ci.yml`)

- **Triggers**: Pushes to `main`/`develop`, Pull Requests
- **Runs on**: Node.js 18.x, 20.x, 22.x (matrix)
- **Tasks**:
  - Installs dependencies
  - Validates code quality (typecheck, lint, format)
  - Builds the package
  - Verifies build artifacts

#### 2. **Publish Workflow** (`publish.yml`)

- **Triggers**: GitHub Releases, or manual workflow dispatch
- **Tasks**:
  - Runs full validation
  - Builds package
  - Publishes to npm registry
- **Requirements**:
  - `NPM_TOKEN` secret (see setup below)

#### 3. **Security Workflow** (`security.yml`)

- **Triggers**: Pushes to `main`/`develop`, Pull Requests, Daily schedule (2 AM UTC)
- **Tasks**:
  - Runs npm audit
  - Checks for vulnerabilities
  - Reports on dependencies

#### 4. **Release Workflow** (`release.yml`)

- **Triggers**: Manual workflow dispatch
- **Inputs**:
  - `version`: Semantic version (e.g., 1.0.1)
  - `release_type`: patch, minor, major, or prerelease
- **Tasks**:
  - Updates `package.json` version
  - Commits and tags the release
  - Creates GitHub Release with release notes

#### 5. **Code Quality Workflow** (`quality.yml`)

- **Triggers**: Pushes to `main`/`develop`, Pull Requests
- **Tasks**:
  - TypeScript strict checking
  - ESLint analysis
  - Prettier formatting check
  - Build bundle analysis
  - Generates and uploads build reports

### Initial Setup

#### Step 1: Add NPM_TOKEN Secret

To enable automatic npm publishing:

1. Navigate to GitHub repository → **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Name: `NPM_TOKEN`
4. Value: Your npm authentication token (from https://www.npmjs.com/settings/~/tokens)
   - Create a token with **"Automation"** type
   - Or use **"Granular Access Token"** with publish permissions

#### Step 2: Configure Branch Protection (Recommended)

1. Go to **Settings** → **Branches**
2. Click **Add rule** for branch protection
3. Set pattern to `main`
4. Enable:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass before merging
   - Select `validate (18.x, 20.x, 22.x)` and `code-quality` as required

#### Step 3: Update Repository Topics (Optional)

Add relevant topics in repository settings:

- `debounce`, `throttle`, `typescript`, `react`, `vue`, `npm-package`

### Workflow Usage

#### Running CI Validation Locally

Before pushing, run validation locally:

```bash
npm run validate        # TypeScript + ESLint + Prettier
npm run lint:fix       # Auto-fix linting issues
npm run format         # Auto-format code
npm run build          # Build package
```

#### Creating a Release (Recommended Flow)

1. **Via GitHub Actions** (automated):

   ```
   Go to Actions → Release → Run workflow
   Input version: 1.0.1 (or desired version)
   Select release type: patch/minor/major
   ```

2. **Manual Process**:
   ```bash
   npm version 1.0.1
   git push origin main --follow-tags
   ```
   Then create a GitHub Release from the tag

#### Verifying Build Artifacts

After a successful build, artifacts are automatically generated in `dist/`:

```
dist/
├── index.js           # Core module (ESM)
├── index.d.ts         # TypeScript declarations
├── react.js           # React hooks (ESM)
├── react.d.ts         # React declarations
├── vue.js             # Vue 3 composables (ESM)
└── vue.d.ts           # Vue declarations
```

### Troubleshooting

#### Build Fails in CI but Passes Locally

1. Check Node.js version: `node --version`
2. Clear cache: `npm ci` (instead of `npm install`)
3. Check for environment-specific code:
   - Platform-specific paths
   - Environment variables

#### npm Publishing Fails

1. Verify `NPM_TOKEN` is set in secrets
2. Check token hasn't expired at https://www.npmjs.com/settings/~/tokens
3. Ensure package name is available on npm (or already published)
4. Check for `private: true` in `package.json`

#### ESLint or TypeScript Fails

Run locally to debug:

```bash
npm run lint           # See linting errors
npm run typecheck      # See type errors
npm run format:check   # See formatting issues

# Fix issues
npm run lint:fix
npm run format
```

### Best Practices

1. **Always validate locally before pushing**:

   ```bash
   npm run validate && npm run build
   ```

2. **Use meaningful commit messages**:
   - `feat: add new debounce option`
   - `fix: resolve type inference issue`
   - `docs: update README examples`

3. **Keep dependencies updated**:
   - Regularly run `npm outdated`
   - Update when safe (check changelogs)

4. **Review workflow logs**:
   - Check failed CI runs in Actions tab
   - Fix issues locally, then push

5. **Test multiple Node versions**:
   - CI runs on 18.x, 20.x, 22.x
   - Ensure compatibility across versions

### Scripts Reference

| Script                 | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| `npm run build`        | Build package (Vite)                       |
| `npm run typecheck`    | TypeScript strict check                    |
| `npm run lint`         | ESLint analysis                            |
| `npm run lint:fix`     | Auto-fix ESLint issues                     |
| `npm run format`       | Auto-format with Prettier                  |
| `npm run format:check` | Check Prettier formatting                  |
| `npm run validate`     | Run all checks (typecheck + lint + format) |
| `npm run clean`        | Remove dist/ directory                     |

### Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [npm Authentication Tokens](https://docs.github.com/en/packages/working-with-a-github-packages-registry)
- [Semantic Versioning](https://semver.org/)
- [Conventional Commits](https://www.conventionalcommits.org/)

## Questions?

For issues or questions about the CI/CD setup, please check the workflow logs or open an issue.
