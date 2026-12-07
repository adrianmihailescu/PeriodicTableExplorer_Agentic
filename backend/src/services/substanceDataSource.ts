import type { Substance } from "../types.js";

const PUBCHEM_BASE_URL = "https://pubchem.ncbi.nlm.nih.gov/rest";
const PUBCHEM_COMPOUND_URL = `${PUBCHEM_BASE_URL}/pug/compound`;
const PUBCHEM_AUTOCOMPLETE_URL = `${PUBCHEM_BASE_URL}/autocomplete/compound`;
const FEATURED_CIDS = [962, 5234, 280, 516892, 5988, 977];
const RESULT_LIMIT = 5;

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`PubChem returned an invalid ${field}.`);
  }
  return value.trim();
}

function requiredPositiveInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new Error(`PubChem returned an invalid ${field}.`);
  }
  return value;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function normalizePubChemSubstances(data: unknown): Substance[] {
  if (!isRecord(data) || !isRecord(data.PropertyTable) || !Array.isArray(data.PropertyTable.Properties)) {
    throw new Error("PubChem returned an invalid compound-property response.");
  }

  const seenCids = new Set<number>();
  return data.PropertyTable.Properties.map((item): Substance => {
    if (!isRecord(item)) {
      throw new Error("PubChem returned an invalid compound record.");
    }

    const cid = requiredPositiveInteger(item.CID, "compound identifier");
    if (seenCids.has(cid)) {
      throw new Error(`PubChem returned duplicate compound identifier ${cid}.`);
    }
    seenCids.add(cid);

    return {
      cid,
      name: requiredString(item.Title, "compound title"),
      formula: requiredString(item.MolecularFormula, "molecular formula"),
      iupacName: optionalString(item.IUPACName),
      inchiKey: optionalString(item.InChIKey),
      sourceName: "PubChem",
      sourceUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
    };
  });
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`PubChem request failed with status ${response.status}.`);
  }
  return response.json() as Promise<unknown>;
}

async function fetchProperties(identifierType: "cid" | "name", identifiers: string[]): Promise<Substance[]> {
  const identifiersPath = identifiers.map(encodeURIComponent).join(",");
  const url = `${PUBCHEM_COMPOUND_URL}/${identifierType}/${identifiersPath}/property/Title,MolecularFormula,IUPACName,InChIKey/JSON`;
  return normalizePubChemSubstances(await fetchJson(url));
}

function parseAutocompleteTerms(data: unknown): string[] {
  if (!isRecord(data) || !isRecord(data.dictionary_terms) || !Array.isArray(data.dictionary_terms.compound)) {
    throw new Error("PubChem returned an invalid autocomplete response.");
  }

  const terms = data.dictionary_terms.compound;
  if (!terms.every((term): term is string => typeof term === "string")) {
    throw new Error("PubChem returned invalid autocomplete terms.");
  }
  return [...new Set(terms.map((term) => term.trim()).filter(Boolean))].slice(0, RESULT_LIMIT);
}

async function fetchSubstanceByName(name: string): Promise<Substance[]> {
  try {
    return await fetchProperties("name", [name]);
  } catch (error) {
    if (error instanceof Error && error.message.includes("status 404")) {
      return [];
    }
    throw error;
  }
}

const CACHE_DURATION_MS = 15 * 60 * 1000;
const cache = new Map<string, { substances: Substance[]; expiresAt: number }>();
const inFlight = new Map<string, Promise<Substance[]>>();

async function cached(key: string, load: () => Promise<Substance[]>): Promise<Substance[]> {
  const cachedResult = cache.get(key);
  if (cachedResult && cachedResult.expiresAt > Date.now()) {
    return cachedResult.substances;
  }

  const currentRequest = inFlight.get(key);
  if (currentRequest) {
    return currentRequest;
  }

  const request = load()
    .then((substances) => {
      for (const [cacheKey, entry] of cache) {
        if (entry.expiresAt <= Date.now()) {
          cache.delete(cacheKey);
        }
      }
      if (cache.size >= 100) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey) cache.delete(oldestKey);
      }
      cache.set(key, { substances, expiresAt: Date.now() + CACHE_DURATION_MS });
      return substances;
    })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
}

export function listSubstances(search = ""): Promise<Substance[]> {
  const query = search.trim();
  if (!query) {
    return cached("featured", () => fetchProperties("cid", FEATURED_CIDS.map(String)));
  }

  const normalizedQuery = query.toLocaleLowerCase();
  return cached(`search:${normalizedQuery}`, async () => {
    const autocompleteUrl = `${PUBCHEM_AUTOCOMPLETE_URL}/${encodeURIComponent(query)}/json?limit=${RESULT_LIMIT}`;
    const terms = parseAutocompleteTerms(await fetchJson(autocompleteUrl));
    const results: Substance[] = [];

    for (const [index, term] of terms.entries()) {
      if (index > 0) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      results.push(...await fetchSubstanceByName(term));
      if (results.length >= RESULT_LIMIT) {
        break;
      }
    }

    return results.slice(0, RESULT_LIMIT);
  });
}
