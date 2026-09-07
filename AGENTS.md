# FastPI Agent Guidance

FastPI is a TypeScript + Fastify starter for a pragmatic modular monolith. Work like a senior TypeScript engineer in an existing codebase: prefer clarity, runtime correctness, maintainability, and consistency with this repository over personal style.

## Project Shape

- Runtime: Node.js `>=24`, ESM package mode, bundled for Node with esbuild.
- Package manager: Yarn, with `yarn.lock` committed.
- App entrypoint: `src/app.ts` owns process lifecycle, global error handling, and graceful shutdown.
- Fastify transport lives under `src/platform/fastify`.
- Runtime app config lives in `src/config.ts` and should read env through helpers in `src/utilities/config.ts`.
- `src/domains/*` is for real business capabilities.
- `src/workflows/*` is the application layer for explicit cross-domain workflows once a flow coordinates multiple domains.
- `src/platform/*` owns framework and infrastructure adapters.
- `src/utilities/*` owns technical helpers with no business-domain ownership.

Read [docs/architecture.md](docs/architecture.md) when changing boundaries, composition, or transport structure, and the owning area's README when adding domains, workflows, or adapters. Fastify implementation guidance lives in [src/platform/fastify/AGENTS.md](src/platform/fastify/AGENTS.md).

## Commands

- Install: `yarn`
- Develop with hot reload: `yarn dev`
- Build with typecheck: `yarn build`
- Run all checks: `yarn check:all`
- Run built output: `yarn serve`
- Start from TypeScript source: `yarn start`
- Typecheck: `yarn typecheck`
- HTTP and lifecycle tests: `yarn test`
- Lint: `yarn lint`
- Lint with fixes: `yarn lint:fix`
- Format check: `yarn format:check`
- Format write: `yarn format`
- Docker build and interactive run: `yarn docker` (builds local image `fastpi`, starts container `fastpi`, and binds host port `42000`)

Run the smallest relevant check for the change. For broader edits, run `yarn check:all` when practical.

`check:all` covers typechecking, lint, formatting, and tests; `yarn test` runs HTTP and lifecycle tests with Node's test runner through TSX. CI runs these checks and builds the production bundle on Node 24. For runtime or module-resolution changes, also build and exercise the affected behavior. Use project scripts for typechecking so `tsconfig.json` applies. Reuse valid check results until changes or failures justify rerunning them.

## Scope And Completion

- Preserve unrelated working-tree edits and public contracts. Update the owning documentation when behavior or architecture changes.
- Continue through relevant verification and fixes introduced by the change until the requested endpoint is reached. Report what was checked and any remaining limits.
- Carry forward user decisions and authorization. Ask only for missing decisions that materially affect the outcome and cannot be discovered or reasonably inferred; continue independent work while waiting.
- Stage or commit only when authorized by the task. Review changed paths first and exclude unrelated edits. Local changes do not authorize pushing, deployment, or release.
- With no repository commit tooling or explicit format override, use `<type>[optional scope][optional !]: <gitmoji> <description>` (Conventional Commits).

## Tooling Source Of Truth

- Let `oxfmt` own mechanical formatting and import ordering.
- Let `oxlint` own lint rules.
- Do not hand-enforce formatter-owned details such as quote style, semicolons, trailing commas, or import sorting.
- Follow `tsconfig.json` for TypeScript semantics: strict mode, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `isolatedModules`, `module: "preserve"`, and `moduleResolution: "bundler"`.
- New runtime APIs must work on Node 24; newer `@types/node` and TypeScript library declarations do not prove runtime support. Keep `pm2.config.cjs` in CommonJS despite the application's ESM mode.

## Before Changing Code

Check, in order:

1. Is there already a local pattern, module, or README for this area?
2. Does `std-kit` already provide a suitable utility? Check its semantics and prefer it before adding a new helper.
3. Can the change be solved simply without adding a new abstraction?
4. Does the change preserve Node 24, ESM, bundling, and Fastify runtime assumptions?

Keep changes small, predictable, and easy to review.

## TypeScript Rules

- Do not introduce `any` or `as any` in application code.
- Prefer `unknown` for untrusted values, then narrow safely.
- Type external boundaries, including env parsing, request/reply shapes, API payloads, and provider responses.
- Prefer explicit return types for exported functions and cross-module APIs.
- Allow obvious local non-exported helpers to rely on inference.
- Use `import type` for type-only imports.
- Use `node:` specifiers for Node.js built-ins.
- Use the existing `~/*` alias for source imports when appropriate.
- Follow the repository's local import convention; do not add or remove file extensions unless the toolchain requires it.
- Prefer literal unions, discriminated unions, and `as const` objects over `enum`.
- Prefer `satisfies` for typed constants and config objects.
- Avoid non-null assertions unless there is an immediately preceding runtime guarantee.
- Use runtime validation at trust boundaries when static types cannot prove the shape.
- Prefer `readonly` boundary types unless consumers need mutation. When suppression is unavoidable, use `@ts-expect-error` with a reason instead of `@ts-ignore`.
- Prefer named exports. Keep domain public surfaces intentional; avoid re-export barrels that obscure ownership or introduce cycles.

## Architecture Rules

- Keep Fastify handlers, routes, and plugins thin. Business decisions belong in domains, not transport code.
- Add a new domain only when there is a real business capability.
- Start a domain with its behavior; add service, type, error, and port files as their responsibilities justify separation. Persistence shape should not lead the design.
- Domains and workflows must not import Fastify or concrete platform adapters. Define small consumer-owned ports at real external boundaries and implement them under `platform/*`.
- Add `src/workflows/*` only when one flow coordinates two or more domains.
- Add `src/platform/<adapter>` only when that integration actually exists.
- Keep `utilities` free of domain, workflow, and platform dependencies.
- Split Fastify routes by business capability as domains arrive, not by HTTP verb or speculative layers.
- Prefer explicit wiring and typed plugin options over hidden globals, service locators, or generic event buses.
- Do not silently swallow errors. Preserve causes and useful context when wrapping or logging.
- Keep ownership and cleanup of long-lived resources explicit. Use timeouts and cancellation for new long-running I/O where supported by its lifecycle.

## Functions And Abstractions

- Prefer small, single-purpose functions and plain objects.
- Use classes only when they provide a clear boundary for cohesive state, dependencies, behavior, or a custom `Error` type.
- Avoid unnecessary helpers, wrappers, dependencies, and framework-like abstractions.
- Extract shared helpers when stable duplication, ownership, or a public contract justifies them; repetition counts alone should not dictate the abstraction.
- Prefer early returns over deep nesting.
- Prefer options objects over positional arguments once a function has 3+ parameters or multiple booleans.
- Prefer async `fs/promises` APIs over synchronous filesystem calls in async code.

## Container And Process Configuration

- `Dockerfile` uses Node 24 slim in both stages, with package engines, `.nvmrc`, and the esbuild target aligned on Node 24. Node 26 type definitions are intentional; they do not change runtime support.
- The bundle keeps packages external. The runtime image must retain production dependencies alongside `dist/`; development tooling belongs in the build stage.
- Keep credentials out of build context, image layers, and logs; inspect `.dockerignore` when changing copied inputs. Supply secrets at runtime and document new environment variables near their consumer.
- Preserve the Compose port and environment contract. `pm2.config.cjs` currently starts the development watcher; do not assume it launches the production bundle.
- For Dockerfile changes, build with `yarn docker:build` when practical; for Compose changes, validate with `docker compose config`. Report unavailable tooling or skipped runtime validation.

## Default Decision Rule

When unsure, choose the option that is:

- more consistent with the repository
- more explicit at boundaries
- easier to test
- easier to read in six months
- less surprising to the next engineer
- easier for one maintainer to operate and change
