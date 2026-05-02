import { Router } from "express";
import { getUsers, toggleUserStatus, deleteUser, getUserDetail } from "./controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/users", getUsers);
router.get("/users/:userId", getUserDetail);
router.patch("/users/:userId/status", toggleUserStatus);
router.delete("/users/:userId", deleteUser);

export default router;
