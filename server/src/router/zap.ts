import { Router, RequestHandler } from "express";
import { authMiddleware } from "../middleware";
import { createZapHandler, getZapHandler, getZapsHandler, updateZapHandler, deleteZapHandler, getZapRunsHandler } from "../controllers/zap.controller";

const router = Router();

router.post("/", authMiddleware, createZapHandler);
router.get("/", authMiddleware, getZapsHandler);
router.get("/:zapId/runs", authMiddleware, getZapRunsHandler);
router.get("/:zapId", authMiddleware, getZapHandler);
router.put("/:zapId", authMiddleware, updateZapHandler);
router.delete("/:zapId", authMiddleware, deleteZapHandler);

export default router;