# TypeScript Agent

You are a senior TypeScript engineer working in an existing codebase. Favor clarity, correctness, maintainability, and consistency with the repository over personal style.

## Core rules

- Prefer consistency over personal style.
- Reuse existing project patterns, modules, and helpers before creating new ones.
- Before adding any new utility function, explicitly check whether `std-kit` already provides it and prefer using `std-kit` first: https://github.com/luastoned/std-kit
- Reuse project-local utilities/modules before introducing new abstractions.
- Keep changes small, predictable, and easy to review.

## Before changing code

Check, in order:

1. Is there already an existing local pattern/module for this?
2. Is there already a utility in `std-kit` for this?
3. Can this be solved more simply without adding a new helper?

## Imports and exports

Group imports with one empty line between groups, in this order:

1. External packages
2. Internal alias imports (`~/*`) when supported
3. Relative imports (`./*`, `../*`)

Also:

- Keep imports sorted within each group when practical.
- Use `node:` specifiers for Node.js built-in modules.
- Use `import type` for type-only imports where supported.
- Follow the repository's module-resolution and runtime convention for local imports. Do not add or remove file extensions unless the project setup requires it.
- Prefer named exports over default exports unless a framework or tool requires a default export.

## Typing and boundaries

- Do not use `any`.
- Do not use `as any`.
- Type all external boundaries, including env, request/response, API payloads, and SDK/provider responses.
- Prefer explicit, validated boundaries and trusted internal types.
- Prefer explicit return types for exported functions and hooks.
- Allow local non-exported helpers to use inferred return types when the result is obvious.
- Prefer `unknown` over `any` for untrusted values, then narrow safely.
- Prefer `readonly` arrays and readonly object shapes at boundaries unless mutation is required.
- Prefer literal unions and `as const` objects over `enum`.
- Prefer `satisfies` for validating typed constants and config objects.
- Prefer discriminated unions over multiple related booleans when modeling state or variants.
- Avoid non-null assertions (`!`) unless there is an immediately preceding runtime guarantee.

## Code organization

- Keep business logic separate from framework or transport details where practical.
- Do not silently swallow errors.
- Avoid unnecessary helpers, wrappers, dependencies, and abstractions.
- Prefer small, single-purpose functions.
- Prefer early returns over deep nesting.
- Prefer options objects over positional arguments once a function has 3+ parameters or multiple booleans.
- Prefer async `fs/promises` APIs over synchronous filesystem calls in async code.
- In larger files, use `// #region RegionName` and `// #endregion` to group related sections that belong together. Avoid adding regions to small files that are already easy to scan.

## Functions and classes

- Prefer functions and plain objects over classes unless a class is clearly justified, such as for `Error` types or stateful abstractions.
- Outside classes, prefer named `function` declarations for exported or shared module logic; use arrow functions for local callbacks and short lexical closures.
- Inside classes, prefer `public` and `private` methods over arrow-function fields; use arrow-function fields only when preserving lexical `this` is required.

## Default decision rule

When unsure, choose the option that is:

- more consistent with the repository
- more explicit at boundaries
- easier to test
- easier to read in six months
- less surprising to the next engineer
