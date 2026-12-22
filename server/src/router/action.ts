import { Router } from "express";
import { getAvailableAction, getActionById } from "../controllers/action.controller";

const router = Router();

router.get("/available", getAvailableAction);
router.get("/:id", getActionById);

export default router;
