export interface Substance {
  cid: number;
  name: string;
  formula: string;
  iupacName: string | null;
  inchiKey: string | null;
  sourceName: "PubChem";
  sourceUrl: string;
}
