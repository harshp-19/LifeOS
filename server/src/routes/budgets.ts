import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

// CREATE or UPDATE (upsert by category)
router.post("/", async (req: AuthRequest, res) => {
  try {
    const { category, limit } = req.body;

    if (!category || limit === undefined) {
      return res.status(400).json({ error: "category and limit are required" });
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_category: {
          userId: req.userId as string,
          category,
        },
      },
      update: { limit: parseFloat(limit) },
      create: {
        category,
        limit: parseFloat(limit),
        userId: req.userId as string,
      },
    });

    res.status(201).json({ budget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// LIST
router.get("/", async (req: AuthRequest, res) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.userId },
    });
    res.json({ budgets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.budget.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Budget not found" });
    }

    await prisma.budget.delete({ where: { id } });
    res.json({ message: "Budget deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;