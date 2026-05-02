import { Router } from "express";
import {
  getSettings,
  updateStorageConfig,
  updateStepConfig,
  getStorageConfig,
  getStepConfig,
} from "./controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/", getSettings);
router.put("/storage", updateStorageConfig);
router.put("/steps", updateStepConfig);
router.get("/storage-config", getStorageConfig);
router.get("/step-config", getStepConfig);

export default router;
