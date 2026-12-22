import { RequestHandler } from "express";
import prisma from "../db";

export const getAvailableAction: RequestHandler = async (req, res) => {
  try {
    const availableActions = await prisma.availableAction.findMany({});
    res.status(200).json({ availableActions });
    return;
  } catch (error: any) {
    res.status(500).json({ error: error.message });
    return;
  }
};

export const getActionById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params as { id: string };
    const action = await prisma.availableAction.findUnique({
      where: { id },
    });
    if (!action) {
      res.status(404).json({ error: "Action not found" });
      return;
    }
    res.status(200).json({ action });
    return;
  } catch (error: any) {
    res.status(500).json({ error: error.message });
    return;
  }
};
