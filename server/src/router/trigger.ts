import { Router } from "express";
import { getAvailableTrigger, getTriggerById } from "../controllers/trigger.controller";

const router = Router();

router.get("/available", getAvailableTrigger);
router.get("/:id", getTriggerById);

export default router;
