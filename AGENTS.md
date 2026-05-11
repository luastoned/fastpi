# FastPI Agent Guidance

FastPI is a TypeScript + Fastify starter for a pragmatic modular monolith. Work like a senior TypeScript engineer in an existing codebase: prefer clarity, runtime correctness, maintainability, and consistency with this repository over personal style.

## Project Shape

- Runtime: Node.js `>=20`, ESM package mode, bundled for Node with esbuild.
- Package manager: Yarn, with `yarn.lock` committed.
- App entrypoint: `src/app.ts` owns process lifecycle, global error handling, and graceful shutdown.
- Fastify transport lives under `src/platform/fastify`.
- Runtime app config lives in `src/config.ts` and should read env through helpers in `src/utilities/config.ts`.
- `src/domains/*` is for real business capabilities.
- `src/logic/*` is for explicit cross-domain workflows once a flow coordinates multiple domains.
- `src/platform/*` owns framework and infrastructure adapters.
- `src/utilities/*` owns technical helpers with no business-domain ownership.

## Commands

- Install: `yarn`
- Develop with hot reload: `yarn dev`
- Build with typecheck: `yarn build`
- Run all checks: `yarn check:all`
- Run built output: `yarn serve`
- Start from TypeScript source: `yarn start`
- Typecheck: `yarn typecheck`
- Lint: `yarn lint`
- Lint with fixes: `yarn lint:fix`
- Format check: `yarn format:check`
- Format write: `yarn format`
- Docker smoke path: `yarn docker`

Run the smallest relevant check for the change. For broader edits, run `yarn check:all` when practical.

## Tooling Source Of Truth

- Let `oxfmt` own mechanical formatting and import ordering.
- Let `oxlint` own lint rules.
- Do not hand-enforce formatter-owned details such as quote style, semicolons, trailing commas, or import sorting.
- Follow `tsconfig.json` for TypeScript semantics: strict mode, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `isolatedModules`, `module: "preserve"`, and `moduleResolution: "bundler"`.

## Before Changing Code

Check, in order:

1. Is there already a local pattern, module, or README for this area?
2. Does `std-kit` already provide a suitable utility? Prefer it before adding a new helper.
3. Can the change be solved simply without adding a new abstraction?
4. Does the change preserve Node 20, ESM, bundling, and Fastify runtime assumptions?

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

## Architecture Rules

- Keep Fastify handlers, routes, and plugins thin. Business decisions belong in domains, not transport code.
- Add a new domain only when there is a real business capability.
- Add `service.ts` in a domain before `store.ts`; persistence shape should not lead the design by default.
- Add `src/logic/workflows/*` only when one flow coordinates two or more domains.
- Add `src/platform/<adapter>` only when that integration actually exists.
- Keep `utilities` free of business-domain dependencies.
- Prefer explicit wiring and options objects over hidden globals or generic event buses.
- Do not silently swallow errors. Preserve causes and useful context when wrapping or logging.

## Functions And Abstractions

- Prefer small, single-purpose functions and plain objects.
- Use classes only when they provide a clear boundary for cohesive state, dependencies, behavior, or a custom `Error` type.
- Avoid unnecessary helpers, wrappers, dependencies, and framework-like abstractions.
- Do not extract shared helpers until a pattern repeats enough to justify it, unless the local design already establishes the abstraction.
- Prefer early returns over deep nesting.
- Prefer options objects over positional arguments once a function has 3+ parameters or multiple booleans.
- Prefer async `fs/promises` APIs over synchronous filesystem calls in async code.

## Default Decision Rule

When unsure, choose the option that is:

- more consistent with the repository
- more explicit at boundaries
- easier to test
- easier to read in six months
- less surprising to the next engineer
- easier for one maintainer to operate and change
