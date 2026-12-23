# scrubtrace

[![CI](https://github.com/DaveSimoes/scrubtrace/actions/workflows/ci.yml/badge.svg)](https://github.com/DaveSimoes/scrubtrace/actions/workflows/ci.yml)

**Replay AI agent runs like a video.** Drop a trace file, press play, and scrub the timeline to see every model message, tool call, error and recovery, with tokens, cost and latency.

**[Live demo](https://scrubtrace.vercel.app)**

![scrubtrace demo](docs/demo.gif)

## Why

When an agent misbehaves, the hard part is understanding what actually happened: which tool call hung, how the model reacted, where the tokens went. Raw logs are hard to read, and hosted observability tools need an account and an upload. scrubtrace is a small, local-first viewer: open the page, drop a file, and watch the run.

- **Private by design.** The file is read in your browser and never uploaded anywhere.
- **No account, no install.** A static page.
- **Built for debugging.** Errors are highlighted, and the timeline lets you jump to any moment of the run.

## Try it

1. Open the [live demo](https://scrubtrace.vercel.app).
2. Click **Load sample trace** (a flight search that times out and recovers), or drop your own `.json` trace.
3. Press **Play**, change the speed, or drag the slider to scrub.

## Trace format

A trace is a JSON file with a version, some metadata and an ordered list of steps:

```json
{
  "version": 1,
  "title": "My first trace",
  "model": "my-model",
  "startedAt": "2026-12-12T10:00:00Z",
  "steps": [
    {
      "id": "a",
      "kind": "user",
      "startMs": 0,
      "durationMs": 0,
      "title": "Question",
      "content": "What is the capital of France?"
    },
    {
      "id": "b",
      "kind": "assistant",
      "startMs": 500,
      "durationMs": 1200,
      "title": "Answer",
      "content": "The capital of France is Paris.",
      "usage": { "inputTokens": 40, "outputTokens": 12, "costUsd": 0.0004 }
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `kind` | `user`, `assistant`, `tool_call`, `tool_result` or `error` |
| `startMs` / `durationMs` | Offset from the start of the run, and how long the step took |
| `parentId` | Optional. Links a `tool_result` or `error` to the `tool_call` that caused it |
| `toolName`, `usage` | Optional. Tool name, and token counts and cost |

Invalid files are rejected with a message that points at the exact field, for example `steps[0].kind must be one of: user, assistant, tool_call, tool_result, error.`

## Design decisions

- **Own, versioned trace format.** A small `version: 1` schema keeps the viewer simple. Importers for other formats can be added as adapters that produce this shape.
- **Hand-written validator with precise errors.** `parseTrace` returns a typed result (`ok` or an error message with the path of the offending field), has no dependencies, and is covered by unit tests.
- **Playback is a hook, not a library.** `usePlayback` drives the clock with `requestAnimationFrame` and keeps the time in a ref, so speed changes and seeking do not restart the loop.
- **Logic lives in pure functions.** Summaries, formatting, active-step lookup and parsing are plain functions with tests. Components stay thin.
- **Accessible controls.** The timeline is a native range input (keyboard friendly), the current step is marked with `aria-current`, and transitions respect `prefers-reduced-motion`.

## Tech stack

React, TypeScript, Vite, Tailwind CSS v4, Vitest, ESLint, GitHub Actions (lint, typecheck, tests and build on every push), deployed on Vercel.

## Run locally

```bash
git clone https://github.com/DaveSimoes/scrubtrace.git
cd scrubtrace
npm install
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run build` | Production build |

## Roadmap

Planned, not built yet:

- Importers for OpenTelemetry GenAI traces and common LLM SDK logs
- Search and filter by step kind or tool name
- Keyboard shortcuts for play, pause and step navigation
- Shareable links to a moment in a run
- End-to-end tests with Playwright

Ideas and issues are welcome.

## License

MIT