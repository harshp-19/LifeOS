import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

// CREATE TRIP
router.post("/", async (req: AuthRequest, res) => {
  try {
    const { destination, startDate, endDate, budget, notes } = req.body;

    if (!destination || !startDate || !endDate) {
      return res.status(400).json({ error: "destination, startDate, and endDate are required" });
    }

    const trip = await prisma.trip.create({
      data: {
        destination,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        budget: budget ? parseFloat(budget) : 0,
        notes,
        userId: req.userId as string,
      },
    });

    res.status(201).json({ trip });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// LIST TRIPS (with packing items included)
router.get("/", async (req: AuthRequest, res) => {
  try {
    const trips = await prisma.trip.findMany({
      where: { userId: req.userId },
      include: { packingItems: true },
      orderBy: { startDate: "asc" },
    });
    res.json({ trips });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE TRIP (packing items auto-delete via cascade)
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.trip.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Trip not found" });
    }

    await prisma.trip.delete({ where: { id } });
    res.json({ message: "Trip deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// ADD PACKING ITEM to a trip
router.post("/:tripId/packing", async (req: AuthRequest, res) => {
  try {
    const tripId = req.params.tripId as string;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: "name is required" });
    }

    const trip = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip || trip.userId !== req.userId) {
      return res.status(404).json({ error: "Trip not found" });
    }

    const item = await prisma.packingItem.create({
      data: { name, tripId },
    });

    res.status(201).json({ item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// TOGGLE PACKING ITEM
router.patch("/packing/:itemId/toggle", async (req: AuthRequest, res) => {
  try {
    const itemId = req.params.itemId as string;

    const item = await prisma.packingItem.findUnique({
      where: { id: itemId },
      include: { trip: true },
    });

    if (!item || item.trip.userId !== req.userId) {
      return res.status(404).json({ error: "Item not found" });
    }

    const updated = await prisma.packingItem.update({
      where: { id: itemId },
      data: { isPacked: !item.isPacked },
    });

    res.json({ item: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE PACKING ITEM
router.delete("/packing/:itemId", async (req: AuthRequest, res) => {
  try {
    const itemId = req.params.itemId as string;

    const item = await prisma.packingItem.findUnique({
      where: { id: itemId },
      include: { trip: true },
    });

    if (!item || item.trip.userId !== req.userId) {
      return res.status(404).json({ error: "Item not found" });
    }

    await prisma.packingItem.delete({ where: { id: itemId } });
    res.json({ message: "Item deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;