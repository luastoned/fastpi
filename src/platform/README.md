# Platform

`src/platform/*` owns framework and infrastructure concerns.

Current starter state:

- `src/platform/fastify/*` is concrete
- future adapters such as database, queue, mail, cache, or storage should live here once they exist

Rules:

- platform modules should not absorb domain rules
- domain services should not own framework wiring
- add new adapter folders only when an integration is real, not speculative
