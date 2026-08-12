import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

// All reminder routes require login
router.use(requireAuth);

// CREATE
router.post("/", async (req: AuthRequest, res) => {
  try {
    const { title, description, category, priority, dueDate, isRecurring, recurrence } = req.body;

    if (!title || !category || !dueDate) {
      return res.status(400).json({ error: "title, category, and dueDate are required" });
    }

    const reminder = await prisma.reminder.create({
      data: {
        title,
        description,
        category,
        priority: priority || "medium",
        dueDate: new Date(dueDate),
        isRecurring: !!isRecurring,
        recurrence: isRecurring ? recurrence : null,
        userId: req.userId as string,
      },
    });

    res.status(201).json({ reminder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// LIST (all reminders for logged-in user)
router.get("/", async (req: AuthRequest, res) => {
  try {
    const reminders = await prisma.reminder.findMany({
      where: { userId: req.userId },
      orderBy: { dueDate: "asc" },
    });
    res.json({ reminders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// UPDATE (edit any field)
router.put("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.reminder.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Reminder not found" });
    }

    const { title, description, category, priority, dueDate, isRecurring, recurrence } = req.body;

    const updated = await prisma.reminder.update({
      where: { id },
      data: {
        title,
        description,
        category,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        isRecurring,
        recurrence,
      },
    });

    res.json({ reminder: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// MARK DONE (handles recurrence)
router.patch("/:id/done", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.reminder.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Reminder not found" });
    }

    // If not recurring, just mark done
    if (!existing.isRecurring) {
      const updated = await prisma.reminder.update({
        where: { id },
        data: { isDone: true },
      });
      return res.json({ reminder: updated });
    }

    // If recurring, calculate next due date and reset isDone
    const next = new Date(existing.dueDate);
    switch (existing.recurrence) {
      case "daily":
        next.setDate(next.getDate() + 1);
        break;
      case "weekly":
        next.setDate(next.getDate() + 7);
        break;
      case "monthly":
        next.setMonth(next.getMonth() + 1);
        break;
      case "yearly":
        next.setFullYear(next.getFullYear() + 1);
        break;
      default:
        next.setDate(next.getDate() + 1); // fallback
    }

    const updated = await prisma.reminder.update({
      where: { id },
      data: { dueDate: next, isDone: false },
    });

    res.json({ reminder: updated, message: "Recurring reminder rescheduled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// DELETE
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;

    const existing = await prisma.reminder.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.userId) {
      return res.status(404).json({ error: "Reminder not found" });
    }

    await prisma.reminder.delete({ where: { id } });
    res.json({ message: "Reminder deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;