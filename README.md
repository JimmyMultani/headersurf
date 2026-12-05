# HeaderSurf

> [!NOTE]
> **This is an AI-driven project.** The code, tests, and documentation are written primarily by an AI coding agent (Claude), with a human directing the work and reviewing every change through small, incremental pull requests. Review the code yourself before relying on it.

A browser extension for Firefox and Chrome that modifies HTTP request and response headers, built for local web development.

HeaderSurf is a clean-room alternative to header-modifier extensions such as ModHeader. It shares no code with them.

## Principles

- **No network access.** The extension never makes its own network requests: no telemetry, no remote profile sync, no remote code.
- **No external control.** No website can message or configure the extension.
- **Declarative only.** Header changes are applied through the browser's `declarativeNetRequest` API, so the extension never reads your traffic.
- **Minimal permissions.** Only what header modification requires.

## Status

Early development. Features land incrementally; see the pull requests for progress.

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
pnpm compile        # Type-check
```

Build output is written to `.output/`.

## License

[MIT](LICENSE). You're free to use, modify, and redistribute this code, provided the copyright notice is kept.
