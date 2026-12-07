import type { Request, Response } from "express";
import { listSubstances } from "../services/substanceDataSource.js";

const MAX_QUERY_LENGTH = 80;

export async function getSubstances(req: Request, res: Response): Promise<void> {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length > MAX_QUERY_LENGTH) {
    res.status(400).json({ error: `Substance search must be ${MAX_QUERY_LENGTH} characters or fewer.` });
    return;
  }

  try {
    res.json(await listSubstances(query));
  } catch (error) {
    console.error("Could not retrieve public substance data from PubChem.", error);
    const reason = error instanceof Error ? error.message : "Unknown data-source error.";
    res.status(502).json({ error: `Could not retrieve public substance data from PubChem. ${reason}` });
  }
}
