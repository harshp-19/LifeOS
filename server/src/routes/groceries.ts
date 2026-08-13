import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

// CREATE
router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name, quantity, estimatedCost } = req.body;

    if (!name || !quantity) {
      return res.status(400).json({ error: "name and quantity are required" });
    }

    const item = await prisma.groceryItem.create({
      data: {
        name,
        quantity,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : 0,
        userId: req.userId as string,
      },
    });

    res.status(201).json({ item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// LIST
router.get("/", async (req: AuthRequest, res) => {
  try {
    const items = await prisma.groceryItem.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// TOGGLE PURCHASED
router.patch("/:id/toggle", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.groceryItem.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Item not found" });
    }

    const updated = await prisma.groceryItem.update({
      where: { id },
      data: { isPurchased: !existing.isPurchased },
    });

    res.json({ item: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.groceryItem.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Item not found" });
    }

    await prisma.groceryItem.delete({ where: { id } });
    res.json({ message: "Item deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;