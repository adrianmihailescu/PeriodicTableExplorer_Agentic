export interface Substance {
  cid: number;
  name: string;
  formula: string;
  iupacName: string | null;
  inchiKey: string | null;
  sourceName: "PubChem";
  sourceUrl: string;
}

export type SubstanceSort = "cid-asc" | "cid-desc" | "name" | "formula";

export interface SubstanceSearchPage {
  items: Substance[];
  total: number;
  sort: SubstanceSort;
  truncated: boolean;
}
