import { RequestHandler } from "express";
import prisma from "../db";

export const getAvailableTrigger: RequestHandler = async (req, res) => {
  try {
    const availableTriggers = await prisma.availableTrigger.findMany({});
    res.status(200).json({ availableTriggers });
    return;
  } catch (error: any) {
    res.status(500).json({ error: error.message });
    return;
  }
};

export const getTriggerById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params as { id: string };
    const trigger = await prisma.availableTrigger.findUnique({
      where: { id },
    });

    if (!trigger) {
      res.status(404).json({ error: "Trigger not found" });
      return;
    }

    res.status(200).json({ trigger });
    return;
  } catch (error: any) {
    res.status(500).json({ error: error.message });
    return;
  }
};
