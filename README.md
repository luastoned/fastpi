<h1 align="center">
  <br>
  ⚡ FastPI
  <br>
</h1>

<h4 align="center">A pragmatic Fastify + TypeScript starter for modular Node.js services</h4>

<p align="center">
  <a href="./LICENSE" target="_blank">
    <img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License">
  </a>
  <a href="https://github.com/luastoned/fastpi" target="_blank">
    <img src="https://img.shields.io/badge/runtime-Node.js%2024+-success.svg?style=flat-square" alt="Node.js 24+">
  </a>
  <a href="https://fastify.dev/" target="_blank">
    <img src="https://img.shields.io/badge/framework-Fastify-blueviolet.svg?style=flat-square" alt="Fastify">
  </a>
  <a href="https://www.typescriptlang.org/" target="_blank">
    <img src="https://img.shields.io/badge/TypeScript-strict-3178c6.svg?style=flat-square" alt="TypeScript strict">
  </a>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-stack">Stack</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-scripts">Scripts</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-license">License</a>
</p>

<br>

## ✨ Features

- 🚀 **Fastify-first** — Keeps the HTTP layer concrete, typed, and easy to replace or extend.
- 🧱 **Modular monolith baseline** — Starts with explicit `domains`, `workflows`, `platform`, and `utilities` boundaries without forcing premature structure.
- 🦾 **Strict TypeScript** — Uses strict compiler options, path aliases, ESM, and modern Node.js assumptions.
- 🔧 **Modern tooling** — Ships with Oxfmt, Oxlint, TypeScript checks, esbuild bundling, and Docker helpers.
- 🌱 **Starter-friendly** — Lightweight scaffolding leaves the first real feature free to define the first real domain.

## 📦 Stack

| Tool                                                  | Purpose                              |
| ----------------------------------------------------- | ------------------------------------ |
| [Fastify](https://fastify.dev/)                       | HTTP server and plugin runtime       |
| [TypeScript](https://www.typescriptlang.org/)         | Strict application and config typing |
| [esbuild](https://esbuild.github.io/)                 | Production Node.js bundle            |
| [Oxfmt](https://github.com/oxc-project/oxc)           | Formatting and import organization   |
| [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) | Fast static linting                  |
| [Pino](https://getpino.io/)                           | Structured logging                   |

## 🚀 Quick Start

Create a new project from the starter:

```bash
npx degit luastoned/fastpi app-name
cd app-name
git init
yarn
yarn dev
```

The development server listens at <http://localhost:42000> by default.

Use Node.js 24 (`nvm use` reads `.nvmrc`) and Yarn Classic 1.22.22. Node 26 type definitions are retained; runtime APIs must still work on Node 24. CI installs from the frozen lockfile, runs `yarn check:all`, and builds the production bundle on Node 24.

## 🧰 Scripts

| Command             | Purpose                                      |
| ------------------- | -------------------------------------------- |
| `yarn dev`          | Start the server with hot reload             |
| `yarn build`        | Typecheck and bundle `src/app.ts` to `dist/` |
| `yarn serve`        | Run the bundled output with Node.js          |
| `yarn start`        | Run the TypeScript source directly with TSX  |
| `yarn check:all`    | Run typecheck, lint, format check, and tests |
| `yarn test`         | Run HTTP and lifecycle tests                 |
| `yarn typecheck`    | Run TypeScript without emitting files        |
| `yarn lint`         | Run Oxlint                                   |
| `yarn lint:fix`     | Run Oxlint with fixes                        |
| `yarn format`       | Format with Oxfmt                            |
| `yarn format:check` | Check formatting with Oxfmt                  |
| `yarn docker`       | Build and run the Docker image locally       |

## 🏗️ Architecture

FastPI follows a pragmatic modular-monolith structure:

| Path              | Ownership                                    |
| ----------------- | -------------------------------------------- |
| `src/app.ts`      | Process lifecycle, startup, shutdown, errors |
| `src/config.ts`   | Application-facing runtime config            |
| `src/domains/*`   | Business capabilities and business rules     |
| `src/workflows/*` | Cross-domain application workflows           |
| `src/platform/*`  | Fastify transport and future infrastructure  |
| `src/utilities/*` | Technical helpers with no business ownership |

The current starter keeps only `src/platform/fastify` concrete. Everything else is intentionally lightweight so the first real feature can define the first real domain boundary cleanly. Dependencies point inward: domains own business rules and required ports, while platform modules implement adapters and transport concerns.

See [docs/architecture.md](./docs/architecture.md) for growth guardrails and dependency direction.

## 🐳 Docker

Build and run the app locally:

```bash
yarn docker
```

The container exposes FastPI on port `42000`.

The runtime image runs as the non-root `node` user in production mode. Both stages install from the frozen lockfile; local environment files are excluded from the build context. Supply environment overrides at runtime.

## 📄 License

[MIT](./LICENSE) License © 2024-PRESENT [LuaStoned](https://github.com/luastoned)
