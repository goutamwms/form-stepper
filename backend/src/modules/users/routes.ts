import { Router } from "express";
import { getProfile, downloadPdf } from "./controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/profile", getProfile);
router.get("/profile/download", downloadPdf);

export default router;
