# Architecture

## Runtime shape

```text
Browser (React + TypeScript + Vite)
  ├─ Overview and locally bundled starter substance references
  └─ Periodic table feature ── /api/* ── Express API
                                      ├─ PeriodicTableOfElements.org
                                      ├─ PubChem fallback fields
                                      └─ World Bank commodity history
```

The frontend is a client-rendered Vite application. The Express service owns retrieval, normalization, caching, and errors for element and market data. Vite proxies `/api` to the local backend during development.

## Data ownership

- Element facts and market records come through the backend services; the frontend consumes typed API responses.
- Starter substances are bundled JSON in `frontend/src/data/substances/`. They are examples, not a complete or authoritative chemical inventory.
- Browser UI state is transient. There is currently no user account, persistence service, or database.

## Feature boundaries

- `frontend/src/features/` contains page-level feature views.
- `frontend/src/components/` contains reusable periodic-table UI.
- `frontend/src/services/` contains API access.
- `backend/src/services/` contains external-source retrieval and normalization.
- `.github/agents/` contains role guidance; `docs/` captures contracts and planned direction.

Future remote persistence or external integrations require a separate design, including privacy, provenance, error handling, and deployment configuration.
