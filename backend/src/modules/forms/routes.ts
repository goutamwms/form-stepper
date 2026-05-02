import { Router } from "express";
import { getProgress, saveStep, getStepData, checkAccess } from "./controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/progress", getProgress);
router.get("/access", checkAccess);
router.get("/step/:stepName", getStepData);
router.post("/step", saveStep);

export default router;
