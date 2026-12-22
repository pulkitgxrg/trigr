import { Router } from "express";
import { authMiddleware } from "../middleware";
import { signupHandler, loginHandler, getUserInfo } from "../controllers/user.controller";

const router = Router();

router.post("/signup", signupHandler);
router.post("/login", loginHandler);
router.get("/", authMiddleware, getUserInfo);

export default router;