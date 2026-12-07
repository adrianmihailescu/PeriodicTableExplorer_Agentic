# Substance model

## Current API record

`frontend/src/types/substance.ts` defines the UI contract, populated by the backend from PubChem:

| Field | Type | Meaning |
| --- | --- | --- |
| `cid` | number | PubChem Compound Identifier |
| `name` | string | PubChem compound title |
| `formula` | string | PubChem molecular formula |
| `iupacName` | string or `null` | PubChem IUPAC name when available |
| `inchiKey` | string or `null` | PubChem InChIKey when available |
| `sourceName` | `"PubChem"` | Record provenance |
| `sourceUrl` | string | Direct PubChem compound record |

Subscripts are rendered from formula digits in the UI. The API formula remains plain text so it can be searched and reused. This record intentionally does not imply a physical state, category, safety classification, or handling advice.

## Future data requirements

Before adding user-managed records, define provenance, units and conditions for properties, synonyms, data confidence, and a versioned validation strategy. Never infer hazard categories from the name or formula. Supplier-specific safety information belongs to the supplier SDS and must not be fabricated or treated as universal.
