# ChemLab Explorer instructions

## Project direction

This repository is an educational chemistry explorer built with React, TypeScript, Vite, and an Express API. The existing periodic-table experience and its API are the source of truth for element data. The dashboard and starter substances catalogue are the current chemistry-lab foundation; other navigation areas are roadmap items until implemented.

## Engineering practices

- Keep frontend changes in `frontend/src` and API changes in `backend/src`.
- Preserve strict TypeScript and existing service boundaries. Do not duplicate element facts in the UI.
- Treat bundled sample data as explicitly labeled educational reference data. Distinguish it from live API data and user-generated content.
- Preserve accessible names, keyboard support, visible error states, and responsive layouts.
- Keep chemical facts traceable to reputable sources. Record the source and uncertainty when adding sourced measurements.
- Never present an educational summary as a substitute for supplier safety data sheets, professional training, or a risk assessment.
- Do not add a backend database, external AI service, or new dependency without a concrete requirement.

## Validation

Run `npm run build` for frontend and backend type/build validation and `npm run test` for backend service tests. Add focused tests when introducing data validation or behavior.

## Scope and safety

Follow the relevant role file in `.github/agents/`. Do not implement procedures or guidance that could enable unsafe real-world chemical handling. Keep experiments conceptual and low-risk, and surface safety limitations where users encounter chemistry content.
