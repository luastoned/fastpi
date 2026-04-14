# Fastify Domain Plugins

Create one plugin per real domain when the starter gains business modules.

Typical responsibility:

- construct the domain service
- inject platform dependencies
- decorate the Fastify instance with the domain boundary

Do not add placeholder domain plugins before a real domain exists.
