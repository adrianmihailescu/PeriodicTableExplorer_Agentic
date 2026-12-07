import { Router } from "express";
import { getSubstances } from "../controllers/substancesController.js";

const router = Router();

router.get("/", getSubstances);

export default router;
