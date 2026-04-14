# Fastify Platform Plugins

Use this folder for Fastify plugins that wire infrastructure adapters such as databases, queues, mailers, caches, or storage.

Typical responsibility:

- connect or initialize the adapter
- decorate Fastify with the adapter surface
- keep adapter state and framework wiring out of domain modules

Do not create speculative adapters in the starter.
