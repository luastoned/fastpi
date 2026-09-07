# Fastify Implementation Guidance

- Keep `buildServer()` usable without opening a listener. `startServer()` owns listening and cleanup after startup failure; process signals and exit handling belong to `src/app.ts` and its shutdown utility.
- Preserve the shared response contract in `plugins/responseEnvelope.ts`: use `reply.ok`, `reply.success`, and `reply.error` for JSON results, keeping the HTTP status and envelope status aligned.
- Keep unexpected server error details out of responses. Preserve request IDs in error details and response headers, structured error logging, and credential redaction in `src/utilities/logger.ts`.
- Register core reply decorators before routes that use them. Keep Fastify module augmentation alongside the plugin that supplies its runtime behavior; declaration merging is intentional here.
- Keep HTTP validation, schemas, authentication hooks, and result mapping in this layer. Follow [the architecture guide](../../../docs/architecture.md) when splitting capability routes; keep extracted handlers and schemas beside those routes. Pass services through typed options and close Fastify-owned resources through lifecycle hooks.
- For route or plugin behavior changes, prefer focused checks through `buildServer().inject()` and close the instance afterward. Exercise affected success and failure responses; static checks alone do not verify registration, serialization, or HTTP behavior.
