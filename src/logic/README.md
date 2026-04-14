# Logic

`src/logic/*` is reserved for explicit cross-domain orchestration.

Keep this boundary empty until a real workflow exists that:

- coordinates multiple domains
- does not belong cleanly inside one domain service
- benefits from an explicit orchestration entrypoint

Starter default:

- do not add migrations, event buses, or workflow runners yet
- introduce the first workflow only when the app has more than one meaningful domain
