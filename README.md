# Quota Deck (v0.1.0 alpha)

An independent, local-only Stream Deck plugin that displays the quota windows reported by the official Codex App Server. For accounts with shared ChatGPT/Codex usage, these windows can reflect the shared allowance. Separate ChatGPT limits are not exposed or inferred by this plugin. Not affiliated with OpenAI or Elgato.

## Features

- Individual 5-hour and weekly keys, plus a combined key.
- Remaining percentage, color indicator and reset countdown; weekly-only plans do not display a fabricated 5-hour quota.
- Polling once per 60 seconds while at least one key is visible; pressing a key refreshes immediately unless a request is in flight.
- Last known values are marked `STALE` if a refresh fails. Missing windows show `Not reported`.
- No bundled credentials, browser cookie access, telemetry, external relay, or model inference requests. Codex itself communicates with its configured service using its normal authenticated session.

## Windows prerequisites

1. Stream Deck software 7.1 or newer.
2. Official [Codex CLI](https://github.com/openai/codex), installed for your Windows user, and signed in with your ChatGPT account (`codex login`). Verify `codex --version` and `codex login status` in PowerShell. API-key-only authentication does not provide subscription quotas.
3. Restart Stream Deck after installing Codex so it inherits the current PATH. Windows discovery supports `codex.exe` on PATH and the official npm installation (`@openai/codex/bin/codex.js` under an npm PATH directory). For other installations, set the user environment variable `CODEX_BIN` to the absolute path of the CLI executable or JS entrypoint, then restart Stream Deck. Shell scripts are intentionally not executed.

## Development installation

Install Node.js 24+ and the [Stream Deck CLI](https://docs.elgato.com/streamdeck/cli/intro/). From the repository root:

```powershell
npm install -g @elgato/cli
npm test
streamdeck dev
streamdeck link .\com.quotadeck.monitor.sdPlugin
streamdeck restart com.quotadeck.monitor
```

Drag a Quota Deck action from the Stream Deck action list onto a key. Compare the displayed numbers with the usage screen for the same account and workspace. If your plan does not share allowance with ChatGPT, interpret the result as Codex usage only.

## Packaging

```powershell
npm run pack
```

The official packaging command validates the manifest and creates a `.streamDeckPlugin` installer. This alpha has not yet been tested on a real Windows Stream Deck or signed-in Codex account; do not represent it as a verified production release until those tests pass.

## Architecture

`bin/usage.mjs` starts `codex app-server` using stdio and sends `initialize`, `initialized`, and the read-only `account/rateLimits/read` method. It uses the reported `codex` bucket, filters on the actual window duration, and stops the subprocess on completion/timeout. `bin/render.mjs` creates SVG key images. `bin/plugin.mjs` connects to Stream Deck over its local WebSocket protocol using the host-supplied port and registration ID. No npm runtime dependencies.

- [App Server protocol](https://learn.chatgpt.com/docs/app-server)
- [Stream Deck SDK](https://docs.elgato.com/streamdeck/sdk/)
- [Shared allowance information](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits)

## Roadmap

- Windows hardware and signed-in usage verification; Elgato packaging validation.
- Configurable polling and thresholds, localization, macOS validation.
- Optional low-limit notification and open-usage-page action.

License: MIT. See [LICENSE](LICENSE).
