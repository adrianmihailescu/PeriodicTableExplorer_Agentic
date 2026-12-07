import { useEffect, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "../data/periodicTable";
import ElectronShellDiagram from "./ElectronShellDiagram";
import LoadingSpinner from "./LoadingSpinner";
import MarketEvolutionPanel from "./MarketEvolutionPanel";
import { getElementResearch, getElementSubstances } from "../services/elementApi";
import type { ElementResearch, ElementTileStyle } from "../types";
import type { Substance, SubstanceSort, SubstanceSearchPage } from "../types/substance";
import type { ElementModalProps, PropertyProps } from "./types/ElementModal.types";

export default function ElementModal({ element, onClose }: ElementModalProps) {
  const [research, setResearch] = useState<ElementResearch | null>(null);
  const [researchError, setResearchError] = useState("");
  const [activeTab, setActiveTab] = useState<"details" | "market-evolution" | "related-substances">("details");
  const [substancePageData, setSubstancePageData] = useState<SubstanceSearchPage | null>(null);
  const [selectedSubstance, setSelectedSubstance] = useState<Substance | null>(null);
  const [substancesError, setSubstancesError] = useState("");
  const [isLoadingSubstances, setIsLoadingSubstances] = useState(false);
  const [substancesRetry, setSubstancesRetry] = useState(0);
  const [substanceQuery, setSubstanceQuery] = useState("");
  const [substanceSort, setSubstanceSort] = useState<SubstanceSort>("cid-asc");

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    const tabs = Array.from(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []);
    const currentIndex = tabs.indexOf(event.currentTarget);
    const nextIndex = event.key === "ArrowRight" || event.key === "ArrowDown"
      ? (currentIndex + 1) % tabs.length
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? (currentIndex - 1 + tabs.length) % tabs.length
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : currentIndex;

    if (nextIndex !== currentIndex) {
      event.preventDefault();
      tabs[nextIndex].focus();
      const tabId = tabs[nextIndex].id;
      setActiveTab(tabId === "details-tab" ? "details" : tabId === "related-substances-tab" ? "related-substances" : "market-evolution");
    }
  }

  useEffect(() => {
    if (!element) return undefined;
    const controller = new AbortController();
    setResearch(null);
    setResearchError("");
    setActiveTab("details");
    setSubstanceQuery("");
    setSubstanceSort("cid-asc");
    setSelectedSubstance(null);
    getElementResearch(element.atomicNumber, controller.signal)
      .then(setResearch)
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResearchError(error instanceof Error ? error.message : "Could not load element insights.");
        }
      });
    return () => controller.abort();
  }, [element]);

  useEffect(() => {
    if (!element || activeTab !== "related-substances") return undefined;
    const controller = new AbortController();
    setSubstancePageData(null);
    setSubstancesError("");
    setIsLoadingSubstances(true);
    const timeoutId = window.setTimeout(() => {
      getElementSubstances(element.atomicNumber, {
        sort: substanceSort,
        query: substanceQuery,
      }, controller.signal)
        .then(setSubstancePageData)
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setSubstancesError(error instanceof Error ? error.message : "Could not load related compounds.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoadingSubstances(false);
          }
        });
    }, substanceQuery.trim() ? 350 : 0);
    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [activeTab, element, substanceQuery, substancesRetry, substanceSort]);

  useEffect(() => {
    if (!element)
      return undefined;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape")
        onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [element, onClose]);

  if (!element)
    return null;

  const encodedName = encodeURIComponent(element.name);
  const periodicTableUrl = `https://api.periodictableofelements.org/elements/${element.atomicNumber}/`;
  const pubChemUrl = `https://pubchem.ncbi.nlm.nih.gov/#query=${encodedName}`;
  const nistUrl = `https://webbook.nist.gov/cgi/cbook.cgi?Name=${encodedName}`;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        className="element-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-element-name"
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close element details">×</button>
        <div className="modal-heading">
          <div className="modal-element-icon" style={{ "--tile-color": CATEGORY_COLORS[element.category] } as ElementTileStyle}>
            <span className="tile-number">{element.atomicNumber}</span>
            <span className="tile-symbol">{element.symbol}</span>
          </div>
          <div>
            <span className="eyebrow">{CATEGORY_LABELS[element.category]}</span>
            <h2 id="modal-element-name">{element.name}</h2>
            <p className="modal-subtitle">Element {element.atomicNumber}</p>
          </div>
        </div>
        <div className="modal-tabs" role="tablist" aria-label={`${element.name} information`}>
          <button
            id="details-tab"
            className="modal-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === "details"}
            aria-controls="details-panel"
            onClick={() => setActiveTab("details")}
            onKeyDown={handleTabKeyDown}
          >
            Details
          </button>
          <button
            id="market-evolution-tab"
            className="modal-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === "market-evolution"}
            aria-controls="market-evolution-panel"
            onClick={() => setActiveTab("market-evolution")}
            onKeyDown={handleTabKeyDown}
          >
            Market evolution
          </button>
          <button
            id="related-substances-tab"
            className="modal-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === "related-substances"}
            aria-controls="related-substances-panel"
            onClick={() => setActiveTab("related-substances")}
            onKeyDown={handleTabKeyDown}
          >
            Related substances
          </button>
        </div>
        <div id="details-panel" className="modal-tab-panel" role="tabpanel" aria-labelledby="details-tab" hidden={activeTab !== "details"}>
          <p className="element-summary">{element.summary}</p>
          <div className="property-grid">
            <Property label="Atomic mass" value={`${element.atomicMass} u`} />
            <Property label="Phase at room temp." value={element.phase} />
            <Property label="Group" value={element.group ? String(element.group) : "—"} />
            <Property label="Period" value={element.period > 7 ? `${element.period === 8 ? "Lanthanide" : "Actinide"} series` : String(element.period)} />
            <Property label="Electron configuration" value={element.electronConfiguration} />
            <Property label="Discovered by" value={element.discoveredBy} />
          </div>
          <ElectronShellDiagram element={element} />
          <div className="research-panel" aria-busy={!research && !researchError}>
            <h3>Element insight</h3>
            {research ? (
              <div className="insight-copy">
                <p>{research.chemistry}</p>
                <p>{research.factCheck}</p>
              </div>
            ) : researchError ? (
              <p className="inline-error">{researchError}</p>
            ) : (
              <LoadingSpinner label="Loading element insights..." />
            )}
          </div>
        </div>
        <div id="market-evolution-panel" className="modal-tab-panel" role="tabpanel" aria-labelledby="market-evolution-tab" hidden={activeTab !== "market-evolution"}>
          <MarketEvolutionPanel
            atomicNumber={element.atomicNumber}
            elementName={element.name}
            active={activeTab === "market-evolution"}
          />
        </div>
        <div id="related-substances-panel" className="modal-tab-panel" role="tabpanel" aria-labelledby="related-substances-tab" hidden={activeTab !== "related-substances"}>
          <section className="element-substances" aria-label={`PubChem compounds containing ${element.name}`} aria-busy={isLoadingSubstances}>
            <p className="element-substances-intro">
              Showing up to 12 PubChem compounds containing {element.name}. Search by name to find a compound such as water; compounds shown are not predictions of reaction products.
            </p>
            <label className="element-substances-search">
              <span aria-hidden="true">⌕</span>
              <span className="visually-hidden">Search PubChem compounds by name</span>
              <input
                type="search"
                value={substanceQuery}
                onChange={(event) => setSubstanceQuery(event.target.value)}
                placeholder="Search PubChem by compound name"
              />
            </label>
            <label className="element-substances-sort">
              <span>Sort results by</span>
              <select
                value={substanceSort}
                onChange={(event) => setSubstanceSort(event.target.value as SubstanceSort)}
              >
                <option value="cid-asc">PubChem CID (ascending)</option>
                <option value="cid-desc">PubChem CID (descending)</option>
                <option value="name">Name</option>
                <option value="formula">Formula</option>
              </select>
            </label>
            {selectedSubstance ? (
              <SelectedSubstanceDetails
                key={selectedSubstance.cid}
                substance={selectedSubstance}
                onBack={() => setSelectedSubstance(null)}
              />
            ) : isLoadingSubstances ? (
              <LoadingSpinner label={`Searching PubChem compounds containing ${element.name}...`} />
            ) : substancesError ? (
              <div className="market-error" role="alert">
                <p>{substancesError}</p>
                <button type="button" onClick={() => setSubstancesRetry((retry) => retry + 1)}>Retry</button>
              </div>
            ) : substancePageData?.items.length ? (
              <ul className="element-substances-list">
                {substancePageData.items.map((substance) => (
                  <li key={substance.cid} className="element-substance-item">
                    <div>
                      <button
                        className="element-substance-name"
                        type="button"
                        onClick={() => setSelectedSubstance(substance)}
                        aria-label={`View ${substance.name} structure and details`}
                      >
                        {substance.name}
                      </button>
                      <span>{substance.formula}</span>
                    </div>
                    <a href={substance.sourceUrl} target="_blank" rel="noreferrer" aria-label={`View ${substance.name} on PubChem`}>
                      PubChem ↗
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-copy">
                {substanceQuery
                  ? `No PubChem matches for "${substanceQuery}" containing ${element.name}.`
                  : `PubChem returned no compound matches for ${element.name}.`}
              </p>
            )}
            {substancePageData?.truncated && (
              <p className="element-substances-limit">
                This is a short sample from PubChem. Search by compound name to look up other matches.
              </p>
            )}
            <a className="market-source-link" href={pubChemUrl} target="_blank" rel="noreferrer">
              Search PubChem for {element.name}
            </a>
          </section>
        </div>
        <div className="modal-footer">
          <span>Reference data · Values may vary between isotopes</span>
          <nav className="source-links" aria-label="External element sources">
            <a href={periodicTableUrl} target="_blank" rel="noreferrer">PeriodicTableOfElements.org</a>
            <a href={pubChemUrl} target="_blank" rel="noreferrer">PubChem</a>
            <a href={nistUrl} target="_blank" rel="noreferrer">NIST WebBook lookup</a>
          </nav>
        </div>
      </section>
    </div>
  );
}

function SelectedSubstanceDetails({ substance, onBack }: { substance: Substance; onBack: () => void }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);
  const [imageExpanded, setImageExpanded] = useState(false);
  const imageUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${substance.cid}/PNG?image_size=600x600`;

  return (
    <section className="selected-substance" aria-label={`${substance.name} details`}>
      <button className="selected-substance-back" type="button" onClick={onBack}>
        ← Back to related substances
      </button>
      <div className="selected-substance-content">
        <div className={`selected-substance-image${imageExpanded ? " is-expanded" : ""}`}>
          {imageUnavailable ? (
            <p>PubChem does not currently provide a structure image for this compound.</p>
          ) : (
            <>
              <img
                src={croppedImageUrl ?? imageUrl}
                alt={`${substance.name} 2D chemical structure`}
                width="600"
                height="600"
                crossOrigin="anonymous"
                onLoad={(event) => {
                  if (croppedImageUrl)
                    return;
                  const darkTheme = event.currentTarget.closest(".chem-app")?.getAttribute("data-theme") === "dark";
                  const preparedImage = preparePubChemStructureImage(event.currentTarget, darkTheme);
                  if (preparedImage)
                    setCroppedImageUrl(preparedImage);
                }}
                onError={() => setImageUnavailable(true)}
              />
              <button
                className="selected-substance-zoom"
                type="button"
                aria-label={imageExpanded ? "Show smaller structure image" : "Enlarge structure image"}
                aria-pressed={imageExpanded}
                onClick={() => setImageExpanded((expanded) => !expanded)}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
                  <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m15.5 15.5 5 5M10.5 7v7M7 10.5h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </>
          )}
        </div>
        <div className="selected-substance-info">
          <h3>{substance.name}</h3>
          <p className="selected-substance-formula">{substance.formula}</p>
          {substance.iupacName && (
            <p><strong>IUPAC name:</strong> {substance.iupacName}</p>
          )}
          {substance.inchiKey && (
            <p className="selected-substance-inchi"><strong>InChIKey:</strong> {substance.inchiKey}</p>
          )}
          <p className="selected-substance-image-note">2D structure depiction from PubChem; not a photograph.</p>
          <a href={substance.sourceUrl} target="_blank" rel="noreferrer">
            Open PubChem record ↗
          </a>
        </div>
      </div>
    </section>
  );
}

function preparePubChemStructureImage(image: HTMLImageElement, darkTheme: boolean): string | null {
  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = image.naturalWidth;
  sourceCanvas.height = image.naturalHeight;
  const sourceContext = sourceCanvas.getContext("2d");
  if (!sourceContext)
    return null;

  sourceContext.drawImage(image, 0, 0);

  try {
    const imageData = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const pixels = imageData.data;
    const background = [pixels[0] ?? 245, pixels[1] ?? 245, pixels[2] ?? 245];
    let minX = sourceCanvas.width;
    let minY = sourceCanvas.height;
    let maxX = -1;
    let maxY = -1;

    // PubChem centers structures on a pale canvas; remove that canvas and trim its empty margins.
    for (let y = 0; y < sourceCanvas.height; y += 1) {
      for (let x = 0; x < sourceCanvas.width; x += 1) {
        const index = (y * sourceCanvas.width + x) * 4;
        const red = pixels[index] ?? 0;
        const green = pixels[index + 1] ?? 0;
        const blue = pixels[index + 2] ?? 0;
        const difference = Math.max(
          Math.abs(red - background[0]),
          Math.abs(green - background[1]),
          Math.abs(blue - background[2]),
        );

        if (difference <= 10) {
          pixels[index + 3] = 0;
          continue;
        }
        if (difference < 28) {
          pixels[index + 3] = Math.round((pixels[index + 3] ?? 255) * ((difference - 10) / 18));
        }

        if (darkTheme && Math.max(red, green, blue) < 160 && Math.max(red, green, blue) - Math.min(red, green, blue) < 28) {
          pixels[index] = 215;
          pixels[index + 1] = 226;
          pixels[index + 2] = 238;
        }

        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }

    if (maxX < minX || maxY < minY) return null;
    sourceContext.putImageData(imageData, 0, 0);

    const padding = Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * 0.12);
    const left = Math.max(0, minX - padding);
    const top = Math.max(0, minY - padding);
    const right = Math.min(sourceCanvas.width, maxX + padding + 1);
    const bottom = Math.min(sourceCanvas.height, maxY + padding + 1);
    const croppedCanvas = document.createElement("canvas");
    croppedCanvas.width = right - left;
    croppedCanvas.height = bottom - top;
    const croppedContext = croppedCanvas.getContext("2d");
    if (!croppedContext)
      return null;

    croppedContext.putImageData(sourceContext.getImageData(left, top, croppedCanvas.width, croppedCanvas.height), 0, 0);
    return croppedCanvas.toDataURL("image/png");
  } catch (error) {
    console.warn("Could not crop the PubChem structure image; displaying the original image.", error);
    return null;
  }
}

function Property({ label, value }: PropertyProps) {
  return (
    <div className="property">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
