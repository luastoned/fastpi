# Workflows

`src/workflows/*` owns explicit cross-domain orchestration; core business rules and single-capability operations remain in `src/domains/*`.

Keep this boundary empty until a real workflow exists that:

- coordinates multiple domains
- does not belong cleanly inside one domain service
- owns sequencing, transaction boundaries, or failure handling across those domains
- benefits from an explicit orchestration entrypoint

Workflows may depend on domain public surfaces and on small interfaces owned by the workflow when it consumes an external capability. They must not import Fastify or concrete platform adapters. Supply implementations at the composition root.

Starter default:

- do not add migrations, event buses, or workflow runners yet
- introduce the first workflow only when the app has more than one meaningful domain
- let a Fastify route call a domain service directly when an operation belongs to one domain

Use domain operations to coordinate their state changes rather than accessing another domain's persistence directly. Scheduler registration and provider-specific job handling belong under the owning platform adapter, not in the workflow.
