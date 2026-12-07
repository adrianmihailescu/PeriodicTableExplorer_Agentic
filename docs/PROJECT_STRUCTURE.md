# Project structure

```text
.github/
  copilot-instructions.md
  agents/                  Agent role specifications
backend/
  src/                     Express API, services, agents, and tests
frontend/
  src/
    App.tsx                Workspace navigation and feature selection
    features/
      dashboard/           Overview
      periodic-table/      Existing live element explorer
      substances/          Starter substance catalogue
    components/            Reusable periodic-table components
    data/
      periodicTable.ts     Element categories and colors
    services/              Element API client
      substanceApi.ts      Backend client for PubChem-backed lookups
    types/                 Shared frontend contracts
docs/                      Project guides and data contracts
```

The workspace is intentionally smaller than the long-term product outline. Molecules, reactions, experiments, learning, and an assistant are roadmap areas and do not yet have feature implementations.
