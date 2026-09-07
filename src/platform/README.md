# Platform

`src/platform/*` owns framework and infrastructure concerns.

Current starter state:

- `src/platform/fastify/*` is concrete
- future adapters such as database, queue, mail, cache, or storage should live here once they exist

Rules:

- platform modules should not absorb domain rules
- domain services should not own framework wiring
- concrete adapters may implement ports owned by domains or application workflows; domains and workflows must not import the concrete adapters
- keep provider SDK types and persistence schemas inside the adapter boundary
- wire adapters to their consumers explicitly near the application composition root
- add new adapter folders only when an integration is real, not speculative

Within `src/platform/fastify`, keep HTTP schemas, transport validation, authentication hooks, request/reply mapping, and server lifecycle concerns close to Fastify. Split routes by business capability as real domains arrive, while keeping system endpoints such as health and readiness together.
