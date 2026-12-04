import { RequestHandler } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "./config";

export const authMiddleware: RequestHandler = (req, res, next) => {
    const publicRoutes = ['/api/user/signup', '/api/user/login', '/api/trigger/available', '/api/actions/available'];
    if (publicRoutes.includes(req.path)) {
        return next();
    }

    const header = req.headers.authorization;
    const bearer = header?.startsWith("Bearer ") ? header.slice(7).trim() : undefined;
    const token = bearer || req.cookies?.token || req.cookies?.Authorization;
    if (!token) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET || "MySecret") as JwtPayload;

        // @ts-ignore
        req.id = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }
};