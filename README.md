# <img src="assets/icon/icon.svg" width="40" alt="" align="top"> SurfHeader

> [!NOTE]
> **This is an AI-driven project.** The code, tests, and documentation are written primarily by an AI coding agent (Claude), with a human directing the work and reviewing every change through small, incremental pull requests. Review the code yourself before relying on it.

A browser extension for Firefox and Chrome that modifies HTTP request and response headers, built for local web development.

SurfHeader is a clean-room alternative to header-modifier extensions such as ModHeader. It shares no code with them.

## Principles

- **No network access.** The extension never makes its own network requests: no telemetry, no remote profile sync, no remote code.
- **No external control.** No website can message or configure the extension.
- **Declarative only.** Header changes are applied through the browser's `declarativeNetRequest` API, so the extension never reads your traffic.
- **Minimal permissions.** Only what header modification requires.

## Status

Early development. Features land incrementally; see the pull requests for progress.

## Install

**Firefox:** download `surfheader-<version>.xpi` from the [latest release](https://github.com/JimmyMultani/surfheader/releases/latest) and open it in Firefox. Builds are signed by Mozilla as an unlisted add-on (there's no public store page), and Firefox updates them automatically from `https://jimmymultani.com/surfheader/updates.json`. That update check is made by Firefox itself, not by the extension.

**Chrome:** download `surfheader-<version>-chrome.zip` from the latest release, unzip it, open `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**.

## Development

Requires Node 26 (see `.nvmrc`) and pnpm.

```sh
pnpm install
pnpm dev            # Chrome, with hot reload
pnpm dev:firefox    # Firefox, with hot reload
pnpm build          # Production build for Chrome
pnpm build:firefox  # Production build for Firefox
pnpm test           # Unit tests
pnpm lint           # ESLint
pnpm lint:firefox   # Mozilla's add-on linter on the Firefox build
pnpm compile        # Type-check
```

Build output is written to `.output/`.

## Releasing

Releases are automated with [release-please](https://github.com/googleapis/release-please). It keeps a release PR open on `main` that bumps the version and updates `CHANGELOG.md` from Conventional Commits. Merging that PR:

1. Tags the version and creates a GitHub release.
2. Signs the Firefox build on AMO through the unlisted channel (`pnpm sign:firefox`).
3. Attaches the signed `.xpi` and the Chrome zip to the release.
4. Publishes `updates.json` and the `.xpi` to GitHub Pages so installed copies update.

Signing waits up to 60 minutes for AMO to approve the upload. If it takes longer, or publishing fails for another reason, re-publish that release once it's fixed:

```sh
gh workflow run release.yml -f tag=v0.1.0
```

This rebuilds the tag, skips the upload if AMO already has that version, waits for the signed file, and replaces any assets already attached to the release.

### One-time setup

- **AMO API key:** generate one at addons.mozilla.org under **Tools → Manage API Keys**, and store it as the repository secrets `WEB_EXT_API_KEY` (JWT issuer) and `WEB_EXT_API_SECRET` (JWT secret). For local signing, keep them in the macOS Keychain as `amo-jwt-issuer` and `amo-jwt-secret`, or export the same environment variables.
- **`RELEASE_PLEASE_TOKEN`:** a fine-grained personal access token for this repository with **Contents** and **Pull requests** set to read and write. Release PRs opened with the default token don't trigger CI, and `main` requires CI to pass.
- **GitHub Pages:** set to deploy from GitHub Actions.

The Firefox add-on ID (`surfheader@jimmymultani.com`) is tied to the AMO account on first signing. Never change it.

## License

[MIT](LICENSE). You're free to use, modify, and redistribute this code, provided the copyright notice is kept.
