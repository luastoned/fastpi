# FastPI

FastPI is a TypeScript + Fastify starter that is meant to grow as a modular monolith. The starter keeps Fastify concrete, while leaving `domains`, `logic`, and non-HTTP `platform` areas as scaffolding for future work.

## What's inside?

- [TypeScript](https://www.typescriptlang.org/)
- [Fastify](https://fastify.dev/)
- A modular starter layout with:
  - `src/app.ts`
  - `src/config.ts`
  - `src/domains/*`
  - `src/logic/*`
  - `src/platform/*`
  - `src/utilities/*`

## Getting started

1. Create the project.

```bash
npx degit luastoned/fastpi app-name
```

2. Access the project directory.

```bash
cd app-name
```

3. Initialize a git repository.

```bash
git init
```

4. Install dependencies.

```bash
yarn
```

5. Serve with hot reload at http://localhost:42000.

```bash
yarn dev
```

## Architecture

FastPI follows a pragmatic modular-monolith structure:

- `domains/` owns business capabilities and business rules.
- `logic/` is reserved for explicit cross-domain workflows once they appear.
- `platform/` owns Fastify transport and future infrastructure adapters.
- `utilities/` owns technical helpers that do not belong to a business domain.

The current starter keeps only `platform/fastify` concrete. Everything else is intentionally lightweight so the first real feature can define the first real domain boundary cleanly.

See [docs/architecture.md](./docs/architecture.md) for growth guardrails.
