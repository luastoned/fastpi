# Domains

`src/domains/*` is reserved for business capabilities.

Domains own business rules and the contracts they require from the outside world. They must not import Fastify, database clients, or concrete modules from `src/platform/*`.

Starter rule:

- do not place example business logic here just to fill the structure
- create the first real domain only when the project has its first real business capability
- do not pre-create special sub-buckets under `domains/` before real usage demands them

Start with the capability's behavior. Add files as responsibilities become substantial; these are options, not a required file matrix:

- `index.ts` only when a deliberate public surface is useful; direct module imports are otherwise sufficient
- `service.ts` for behavior owned by this business capability
- `types.ts` for local domain contracts
- `errors.ts` when the domain has explicit business failures
- `ports.ts` when the domain requires persistence or another external capability

A port should describe the narrow capability the domain consumes, not mirror a provider SDK or database schema. Concrete implementations belong under `src/platform/<adapter>` and are supplied through explicit options. Add ports only when a real external boundary exists.

Domain types belong here; persistence models should depend on or map to them. Construct concrete stores at composition and supply them to services. Split a growing capability by actual responsibility rather than creating the same layers for every feature.

Keep domain-specific helpers inside the domain. Move code to `src/utilities/*` only when it is genuinely technical, domain-neutral, and reused for that reason.
