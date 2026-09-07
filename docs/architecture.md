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
- `src/workflows/*`
  - the application layer for explicit cross-domain workflows and use cases
  - keep this empty until one flow coordinates multiple domains
- `src/platform/*`
  - framework and infrastructure ownership
  - `src/platform/fastify/*` is the only concrete platform area in the starter
- `src/utilities/*`
  - technical helpers with no business ownership

## Dependency direction

Dependencies point from outer delivery and infrastructure code toward application and business code:

- `app.ts` is the composition root and may wire `platform/*`, `workflows/*`, and `domains/*` together.
- `platform/fastify` may call public surfaces from `workflows/*` or `domains/*` and may use `config.ts` and `utilities/*`.
- `workflows/*` may coordinate multiple domains and depend on interfaces owned by the code that consumes them. It must not import concrete platform adapters.
- `domains/*` must not depend on Fastify or concrete platform adapters. A domain that needs persistence, mail, storage, or another external capability owns a small interface (port) for that need.
- `platform/*` adapters may implement ports owned by `domains/*` or `workflows/*`.
- `utilities/*` must not depend on business domains, application workflows, or platform modules. Domains should use utilities only when they are genuinely domain-neutral.

This is dependency inversion, not a requirement to introduce a framework or a port for every function. Add a port only at a real external boundary.

## Composition

Prefer explicit construction and typed options at the composition boundary:

- construct concrete adapters near `app.ts`, `buildServer()`, or a dedicated bootstrap module once wiring becomes substantial
- pass domain services and workflows into Fastify route plugins through typed options
- reserve Fastify decoration for dependencies that genuinely share Fastify encapsulation or lifecycle, such as a database connection or authentication facility
- avoid using the Fastify instance as a general-purpose service locator

For a simple single-domain operation, a route may call that domain's public service directly. Introduce a `workflows/*` workflow only when coordination, transaction ownership, or sequencing crosses domain boundaries.

## HTTP routes

The starter's single `src/platform/fastify/routes.ts` is appropriate while it contains only system routes. When real capabilities arrive:

- replace `routes.ts` with a `routes/` directory when splitting becomes useful; register `routes/system.ts`, `routes/users.ts`, or `routes/billing.ts` explicitly from server composition
- keep health, readiness, and home endpoints together as system routes
- keep request schemas, authentication hooks, transport validation, and HTTP result mapping in the Fastify layer
- call a domain service or application workflow for behavior
- do not group routes primarily by HTTP verb or create version/controller/service layers before they are needed

Keep handlers in their route module while that remains readable. When a capability grows, keep its extracted handlers, schemas, and mappings together under a directory such as `routes/users/`. Do not create a global controller directory or require one controller per route. Fastify request and reply types stay in this transport boundary.

Capability route modules are Fastify plugins, but their home is `routes/`. Reserve `plugins/` for shared Fastify facilities such as reply helpers and infrastructure lifecycle integration. Keep this directory flat until enough real implementations justify grouping it by role.

Infrastructure plugins initialize adapters, expose a narrow consumer-owned contract, and close Fastify-owned resources through lifecycle hooks. Decorate the server only when shared Fastify scope or lifecycle warrants it. Provider SDK types, queries, and persistence schemas stay inside their adapter; construct domain services explicitly at composition and pass them to route plugins through typed options.

## Server foundation

`buildServer()` constructs an independent Fastify instance without listening or installing process handlers. It wires core reply and timing plugins, shared error handling from `errors.ts`, and system routes. `startServer()` owns listening and cleanup after startup failure; `stopServer()` closes the server and its owned resources.

The application retains the startup promise so shutdown waits for startup to settle before closing the server. The shutdown timeout bounds that wait, and startup failure retains a failing exit status even when shutdown has already begun. `src/app.test.ts` exercises both outcomes with controlled startup in a child process.

Shutdown keeps its deadline active while cleanup is pending. After cleanup it allows Node to exit naturally and drain pending output; the deadline remains unreferenced so it can still force a failing exit if other handles keep the process alive. Cleanup failure sets exit code 1. Shutdown tests cover pending cleanup, leftover handles, output draining, and repeated requests.

Register capability plugins on the instance before calling `ready()`, `inject()`, or `listen()`. Pass services through typed plugin options. The shared error and not-found handlers apply from the root scope, so capability plugins inherit the same JSON error contract. Keep resource cleanup in the owning plugin's `onClose` hook.

`yarn test` runs the colocated Fastify contract tests without opening a network listener. They cover system endpoints, response helpers, error masking, validation, request and timing headers, and isolated server cleanup. Tests are typechecked with the source but are not imported into the production bundle. `/ready` currently reports only starter readiness; add dependency checks when actual integrations exist.

## Growth rules

- Add a new domain only when there is a real business capability.
- Start a domain with its behavior. Add files for services, types, errors, or ports only when those responsibilities justify separation; persistence shape should not lead the design.
- Put required external contracts in a domain-local `ports.ts` (or a specifically named port file) and concrete implementations under `platform/*`.
- Add `workflows/*` only when one flow coordinates two or more domains.
- Add `platform/<adapter>` only when that integration actually exists.
- Keep controllers and routes thin. Business decisions belong in domains, not in Fastify handlers.
- Keep `utilities/*` small and technical. A helper used by one domain usually belongs in that domain.

## Starter defaults

- Do not create non-Fastify platform folders until their integrations exist.
- Keep `domains/` stubbed and documentation-led until the first feature.
- Keep `workflows/` reserved for cross-domain orchestration. Use domain operations rather than reaching into their stores; scheduler-specific integration belongs under its platform adapter. Do not pre-create migrations, controller directories, or plugin categories.
- Prefer explicit wiring and options objects over hidden globals, service locators, or generic event buses.
