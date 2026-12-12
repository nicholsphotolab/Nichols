# Architecture

Owner: Engineering
Status: active
Last verified: 2026-12-11

A prerendered static React site with no backend.

| Document | Purpose |
| --- | --- |
| [Current state](architecture/current-state.md) | Runtime topology and risks |
| [Domain map](architecture/domain-map.md) | Domains and edges |
| [Layering rules](architecture/layering-rules.md) | Dependency rules and invariants |
| [Cross-cutting concerns](architecture/cross-cutting-concerns.md) | Config, storage, shared helpers |
| [Data and control flow](architecture/data-and-control-flow.md) | State ownership |
| [Testing architecture](architecture/testing-architecture.md) | Tests and CI |
| [Threat model](architecture/threat-model.md) | Trust boundaries |
| [Performance budget](architecture/performance-budget.md) | Asset weight |
| [Decisions](architecture/decisions/README.md) | Decision records |
| [Behavior contracts](architecture/contracts/index.md) | Standing promises |

Update when routes, build steps, storage or module boundaries change. (The build also resizes the orbit photos with `sharp`, and `render()` returns a `solidNav` flag that `scripts/build.mjs` writes onto `<html>`.) See also [repository index](repo-index.md).
