# TraceLM

Open-source, self-hosted LLM observability for teams running AI features in production.

TraceLM wraps Anthropic and OpenAI API calls with a single line of middleware, logging tokens, cost, latency, and errors to Postgres asynchronously — so it never adds latency to your LLM calls. A dashboard visualizes spend, latency, and error trends sliced by feature (`tag`) and model.

## Quick start

```bash
cp .env.example .env
docker-compose up
```

## Architecture

```
LLM Call → observedLLMCall() → Redis (BullMQ) → Worker → Postgres
                                                     ↓
                                              Dashboard (Fastify + React)
```

- **SDK** (`packages/sdk`) — `observedLLMCall()` wraps any Anthropic/OpenAI call, extracts metadata, computes cost, and enqueues a log event. Fire-and-forget with `.catch(() => {})` — never blocks the caller.
- **Worker** (`packages/worker`) — BullMQ consumer that batches inserts (50 events or 500ms), runs hourly rollups with `percentile_cont`, and sweeps old data per retention config.
- **Dashboard** (`packages/dashboard`) — React app with Fastify read API showing spend trends, latency percentiles (P50/P95/P99), and error rates.
- **Shared** (`packages/shared`) — TypeScript types used across all packages.

## Packages

| Package | Description |
|---------|-------------|
| `@tracelm/shared` | Shared types (`LogEvent`, `Provider`, `ExtractorResult`) |
| `@tracelm/sdk` | Middleware wrapper (`observedLLMCall`) with pricing table and provider extractors |
| `@tracelm/worker` | Queue consumer, batch inserter, hourly rollups, retention sweeps |
| `@tracelm/dashboard` | React + Fastify dashboard (in progress) |

## Usage

```typescript
import { observedLLMCall } from '@tracelm/sdk';

const result = await observedLLMCall({
  provider: 'anthropic',
  tag: 'draft-reply',            // your feature/endpoint name
  call: () => client.messages.create({ ... }),
  requestId: 'req_abc123',       // optional: correlate with app logs
  enqueue: (event) => queue.add('log-event', event),
});
```

## Design principles

1. **Logging never adds latency** — fire-and-forget enqueue with swallowed catch. If Redis is down, the app keeps working.
2. **15-minute self-hosted setup** — one `docker-compose up` brings up the full stack.
3. **No prompt/response body stored** — only metadata (tokens, cost, latency, model, tag, success/error).
4. **Localhost-only by default** — dashboard binds to `127.0.0.1`; exposing it requires an explicit opt-in.

## Limitations (v1)

- Streaming responses are not supported — `observedLLMCall` throws a clear error if passed a streaming call.
- Only Anthropic and OpenAI providers are supported.
- No multi-tenant auth, alerting, or prompt logging.
- Single worker instance (no horizontal scaling).

## Development

```bash
pnpm install
pnpm -r build
pnpm -r test
```

Monorepo uses pnpm workspaces. Each package has its own test suite via vitest.

## License

MIT
