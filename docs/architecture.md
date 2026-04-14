# Architecture

FastPI is a starter for a modular monolith. The goal is to keep responsibility boundaries explicit from the first commit without forcing concrete business or infrastructure implementations too early.

## Core layout

- `src/app.ts`
  - process lifecycle only
  - starts and stops the application
  - owns global error handling and graceful shutdown wiring
- `src/config.ts`
  - application-facing runtime config
  - reads from env through `src/utilities/config.ts`
- `src/domains/*`
  - business capabilities only
  - keep this stubbed until the first real feature exists
- `src/logic/*`
  - reserved for cross-domain orchestration
  - keep this empty until one flow coordinates multiple domains
- `src/platform/*`
  - framework and infrastructure ownership
  - `src/platform/fastify/*` is the only concrete platform area in the starter
- `src/utilities/*`
  - technical helpers with no business ownership

## Dependency direction

- `app.ts` depends on `platform/*` and `utilities/*`.
- `platform/fastify` may depend on `domains/*`, `config.ts`, and `utilities/*`.
- `domains/*` may depend on `utilities/*` and on explicit platform adapters when necessary.
- `logic/*` may orchestrate multiple domains and platform adapters explicitly.
- `utilities/*` must not depend on business domains.

## Growth rules

- Add a new domain only when there is a real business capability.
- Add `service.ts` in a domain before adding `store.ts`; persistence shape should not lead the design by default.
- Add `logic/workflows/*` only when one flow coordinates two or more domains.
- Add `platform/<adapter>` only when that integration actually exists.
- Keep controllers and routes thin. Business decisions belong in domains, not in Fastify handlers.

## Starter defaults

- Keep non-Fastify platform folders as placeholders.
- Keep `domains/` stubbed and documentation-led until the first feature.
- Prefer explicit wiring and constructor options over hidden globals or generic event buses.
