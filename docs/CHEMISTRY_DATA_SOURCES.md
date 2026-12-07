# Chemistry data sources

## Element data

The backend fetches and normalizes the PeriodicTableOfElements.org bulk element export, with an in-memory cache. PubChem PUG REST provides fallback values for selected missing fields. See the root [README](../README.md) for field-level mappings, fallback behavior, and market-data notes.

The NIST Chemistry WebBook is linked for reference but is not scraped. Element API failures are surfaced to the UI rather than silently replaced by stale bundled element facts.

## Market history

Commodity price coverage and monthly history come from the World Bank Commodity Price Data (Pink Sheet). These series represent commodity benchmarks; they do not imply that every element has a directly traded pure-element price.

## Substance search

Substance search and the featured catalogue retrieve compound records from the [PubChem PUG REST API](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) and PubChem's [autocomplete service](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest#section=Autocomplete). The backend requests PubChem CID, title, molecular formula, IUPAC name, and InChIKey. Each result includes a link to its PubChem compound record.

The featured set is selected by PubChem compound identifier. Name searches use PubChem autocomplete suggestions and resolve those names through the compound-property endpoint. The app caches successful responses in backend memory for 15 minutes; this is a small educational lookup experience, not a bulk chemical inventory. Missing optional fields are displayed as unavailable rather than inferred. PubChem outages are surfaced as errors.

The element detail dialog loads a short list of up to 12 PubChem fast-substructure matches for the selected element symbol. Searching by name uses an exact PubChem match when available; otherwise it falls back to a small set of PubChem autocomplete suggestions. Results are filtered to formulas containing the selected element. This allows a search for “water” under hydrogen to find PubChem CID 962 even when water is not in the initial short list. Sorting applies to the returned short list; it is not a complete or globally sorted inventory. Results link to PubChem.

These matches are not a prediction or evidence that compounds form under any particular conditions.

PubChem compound identity data does not provide supplier-specific hazard classifications or handling advice in this app. Do not treat a PubChem record or this catalogue as a substitute for the supplier's current safety data sheet.

## Source handling requirements

- Record source name, stable source link, retrieval date when applicable, units, and license/attribution requirements.
- Distinguish sourced values, normalized values, and generated explanatory text.
- Preserve uncertainty and isotope dependence instead of implying unsupported precision.
- Surface source outages; do not make a failed request look like a valid empty result.
