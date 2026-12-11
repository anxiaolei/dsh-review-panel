# dsh-review-panel · Work Board

[中文](./README.md) · [Changelog](./CHANGELOG.md) · [Release guide](./RELEASE.md)

A [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness) sidebar plugin that gathers history from **multiple AI tools** into one day / week / month work board, and can distill each day's material into a Chinese daily report using a model available in your chat.

> Session files are read locally and never uploaded. Distillation calls DSH's own LLM service; you pick the model and reasoning effort in the settings panel.

## Features

- **Multi-source**: DSH sessions, WorkBuddy logs, Codex / ChatGPT, Claude desktop, Cursor, and generic Markdown / JSONL logs. Each source has its own color and tag, and can be toggled, added or removed.
- **Day / week / month views** with range navigation, date picker, search, category & source filters, trend bars, distribution and 5 stat cards.
- **Session details**: expand to see real questions, full conclusions, deliverables and source file paths.
- **Type presets**: switching a source type auto-fills its name and default directory (editable).
- **AI distillation**:
  - Model picker is populated from DSH's chat model catalog (`modelController.catalog()`), with optional reasoning effort.
  - Run now or schedule daily; results and errors are shown in the UI.
  - **History**: every run is listed by date; click to view the report and raw material.
  - Output directory is created automatically if missing.
- Dark / light theme; the board refreshes immediately after settings changes.

## Supported sources

| Type | Description | Common default |
|---|---|---|
| `dsh` | DSH sessions (`session.v4.jsonl.zstd`, Node zstd) | `~/.dsh/sessions` |
| `workbuddy` | WorkBuddy daily notes and session memory | `~/WorkBuddy` |
| `codex` | Codex / ChatGPT rollout JSONL | `~/.codex/sessions` |
| `claude` | Claude desktop local-agent-mode-sessions | varies, set manually |
| `cursor` | Cursor agent transcript JSONL | `~/.cursor/projects` |
| `markdown` / `jsonl` | Generic log directories | manual |

> Paths above are common defaults, not requirements — every source path is editable.

## Install

```sh
dsh plugin --profile web add dsh-review-panel
```

Or in the DSH GUI: **Plugins → Add plugin → package name / local directory → Install → Enable**. Restart DSH once for the host side to load.

## Configuration

Copy the sanitized template [`config.example.json`](./config.example.json) to `config.json` and adjust paths:

```sh
cp config.example.json config.json
```

- `sources[].enabled: false` disables a source; the settings checkbox writes this file directly.
- The DSH source's `roots[0]` is the session home (containing `sessions/`); changes require a DSH restart.
- Prefer picking `provider` / `model` / `reasoningEffort` in the settings panel over editing by hand.

### Environment overrides

| Variable | Purpose |
|---|---|
| `DSH_HOME` | DSH data directory, default `~/.dsh` |
| `WORKBUDDY_HOME` | Override WorkBuddy roots (semicolon-separated) |
| `AI_REVIEW_OUTPUT` | Override distill output directory |
| `DSH_REVIEW_DISTILL=0` | Disable distillation temporarily |
| `DSH_REVIEW_WORKBUDDY=0` | Disable WorkBuddy source temporarily |

## Architecture

| Side | File | Role |
|---|---|---|
| host | `lib/index.js` | Web routes, aggregation, distillation scheduling |
| host | `lib/sources.js` | Config I/O and source collectors |
| host | `lib/distill.js` | LLM call, report writing, history & report readers |
| host | `lib/workbuddy.js` | WorkBuddy log parser |
| client | `lib/client.js` | Sidebar entry and panel UI |

HTTP routes (prefix `/plugins/dsh-review`): `GET /state`, `GET /models`, `GET|POST /config`, `POST /distill`, `GET /distill/history`, `GET /distill/report?date=...`.

## Compatibility

- DSH `>=0.2.2-rc.1`, Node `>=24` (`zstdDecompressSync`). Desktop and Web.

## Development

```sh
npm run check
npm pack --dry-run
```

## License

MIT — see [LICENSE](./LICENSE).
