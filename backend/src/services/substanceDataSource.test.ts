import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizePubChemSubstances,
  parsePubChemCids,
} from "./substanceDataSource.js";

test("normalizes PubChem compound properties and links each record to its source", () => {
  const substances = normalizePubChemSubstances({
    PropertyTable: {
      Properties: [{
        CID: 962,
        Title: "Water",
        MolecularFormula: "H2O",
        IUPACName: "oxidane",
        InChIKey: "XLYOFNOQVPJJNP-UHFFFAOYSA-N",
      }],
    },
  });

  assert.deepEqual(substances, [{
    cid: 962,
    name: "Water",
    formula: "H2O",
    iupacName: "oxidane",
    inchiKey: "XLYOFNOQVPJJNP-UHFFFAOYSA-N",
    sourceName: "PubChem",
    sourceUrl: "https://pubchem.ncbi.nlm.nih.gov/compound/962",
  }]);
});

test("keeps unavailable optional PubChem identifiers explicit", () => {
  const [substance] = normalizePubChemSubstances({
    PropertyTable: {
      Properties: [{
        CID: 123,
        Title: "Example compound",
        MolecularFormula: "C2H6O",
      }],
    },
  });

  assert.equal(substance?.iupacName, null);
  assert.equal(substance?.inchiKey, null);
});

test("rejects malformed PubChem property responses", () => {
  assert.throws(() => normalizePubChemSubstances({}), /invalid compound-property response/);
  assert.throws(() => normalizePubChemSubstances({
    PropertyTable: { Properties: [{ CID: 0, Title: "Water", MolecularFormula: "H2O" }] },
  }), /invalid compound identifier/);
});

test("parses and deduplicates PubChem compound identifiers", () => {
  assert.deepEqual(
    parsePubChemCids({ IdentifierList: { CID: [180, 379, 180] } }),
    [180, 379],
  );
  assert.throws(() => parsePubChemCids({ IdentifierList: { CID: ["180"] } }), /invalid compound identifiers/);
});
