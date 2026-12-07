# Project overview

ChemLab Explorer extends the existing Periodic Table Explorer into an educational chemistry workspace. It reuses the established Express element API and React/TypeScript/Vite frontend rather than duplicating the periodic-table dataset.

## Current release

- Overview dashboard and responsive section navigation.
- Interactive periodic table with search, family filters, element details, research summaries, and available market-history data.
- PubChem-backed substance discovery with compound identifiers, formulas, IUPAC names, InChIKeys, and direct source links.
- Other planned areas are identified as roadmap items in the UI.

Substance and element data require network access. This project does not currently have a backend database or an external AI assistant.

## Intended direction

Incrementally add validated substance management and then molecule, reaction, experiment, and learning experiences. See [ROADMAP.md](./ROADMAP.md). Each stage should have a defined data source, an explicit scope, accessible UI, and validation appropriate to the chemistry involved.

## Audience and limitations

The application is a learning aid, not a laboratory information management system, clinical tool, safety assessment, or replacement for professional instruction and current safety data sheets.
