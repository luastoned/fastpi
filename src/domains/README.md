# Domains

`src/domains/*` is reserved for business capabilities.

Starter rule:

- do not place example business logic here just to fill the structure
- create the first real domain only when the project has its first real business capability
- do not pre-create special sub-buckets under `domains/` before real usage demands them

Recommended shape for a real domain:

- `index.ts` for the public surface
- `service.ts` for business/application behavior
- `types.ts` for local domain contracts
- `errors.ts` when the domain has explicit business failures
- `store.ts` only when persistence logic becomes non-trivial
