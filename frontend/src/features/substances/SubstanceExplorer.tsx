import { useEffect, useState } from "react";
import { getSubstances } from "../../services/substanceApi";
import type { Substance } from "../../types/substance";

export default function SubstanceExplorer() {
  const [query, setQuery] = useState("");
  const [substances, setSubstances] = useState<Substance[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");
    const timeoutId = window.setTimeout(() => {
      getSubstances(query, controller.signal)
        .then(setSubstances)
        .catch((requestError: unknown) => {
          if (!controller.signal.aborted) {
            setSubstances([]);
            setError(requestError instanceof Error ? requestError.message : "Could not load public substance data.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        });
    }, query.trim() ? 350 : 0);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, retry]);

  return (
    <section className="page-content" aria-labelledby="substances-title">
      <div className="page-heading">
        <div>
          <span className="section-kicker">CHEMISTRY LIBRARY</span>
          <h1 id="substances-title">Substances</h1>
          <p>Search public compound records from PubChem, or browse a small featured set.</p>
        </div>
        <span className="catalog-count">{substances.length} results · PubChem</span>
      </div>

      <div className="catalog-toolbar">
        <label className="catalog-search">
          <span className="visually-hidden">Search substances</span>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a compound name"
          />
        </label>
      </div>

      {error ? (
        <div className="catalog-error" role="alert">
          <strong>Could not load PubChem records.</strong>
          <span>{error}</span>
          <button type="button" onClick={() => setRetry((current) => current + 1)}>Retry</button>
        </div>
      ) : isLoading ? (
        <div className="catalog-empty" role="status">
          <span className="catalog-spinner" aria-hidden="true" />
          <span>Searching PubChem…</span>
        </div>
      ) : substances.length ? (
        <div className="substance-grid">
          {substances.map((substance) => (
            <article className="substance-card" key={substance.cid}>
              <div className="substance-card-top">
                <span className="substance-category">PubChem CID {substance.cid}</span>
                <a className="substance-source-link" href={substance.sourceUrl} target="_blank" rel="noreferrer">
                  View source ↗
                </a>
              </div>
              <h2>{substance.name}</h2>
              <p className="substance-formula" aria-label={`Formula ${substance.formula}`}>
                {formatFormula(substance.formula)}
              </p>
              <dl className="substance-properties">
                <div><dt>IUPAC name</dt><dd>{substance.iupacName ?? "Not provided by PubChem"}</dd></div>
                <div><dt>InChIKey</dt><dd>{substance.inchiKey ?? "Not provided by PubChem"}</dd></div>
              </dl>
              <div className="substance-provenance">
                <span>Source: {substance.sourceName}</span>
                <span>Record {substance.cid}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="catalog-empty" role="status">
          <strong>{query ? "No matching compounds found" : "No featured compounds available"}</strong>
          <span>{query ? "Try another compound name." : "PubChem returned no featured records."}</span>
        </div>
      )}
      <p className="catalog-disclaimer">
        Compound identity fields are retrieved from PubChem. This catalogue does not provide supplier-specific hazard classifications or handling advice; consult the current supplier safety data sheet for a material.
      </p>
    </section>
  );
}

function formatFormula(formula: string) {
  return formula.split(/(\d+)/).map((part, index) => (
    /^\d+$/.test(part) ? <sub key={`${part}-${index}`}>{part}</sub> : part
  ));
}
