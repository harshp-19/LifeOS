import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

// CREATE
router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name, dosage, time, days } = req.body;

    if (!name || !dosage || !time) {
      return res.status(400).json({ error: "name, dosage, and time are required" });
    }

    const medicine = await prisma.medicine.create({
      data: {
        name,
        dosage,
        time,
        days: days ? parseInt(days) : 1,
        userId: req.userId as string,
      },
    });

    res.status(201).json({ medicine });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// LIST
router.get("/", async (req: AuthRequest, res) => {
  try {
    const medicines = await prisma.medicine.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ medicines });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// TOGGLE TAKEN TODAY
router.patch("/:id/toggle", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.medicine.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Medicine not found" });
    }

    const updated = await prisma.medicine.update({
      where: { id },
      data: { takenToday: !existing.takenToday },
    });

    res.json({ medicine: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.medicine.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Medicine not found" });
    }

    await prisma.medicine.delete({ where: { id } });
    res.json({ message: "Medicine deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;