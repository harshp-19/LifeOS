import { Router } from "express";
import Groq from "groq-sdk";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post("/chat", async (req: AuthRequest, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    const userId = req.userId as string;

    // Gather the user's real data to give the AI context
    const [reminders, transactions, groceries, medicines, trips] = await Promise.all([
      prisma.reminder.findMany({ where: { userId, isDone: false } }),
      prisma.transaction.findMany({ where: { userId }, take: 50, orderBy: { date: "desc" } }),
      prisma.groceryItem.findMany({ where: { userId, isPurchased: false } }),
      prisma.medicine.findMany({ where: { userId } }),
      prisma.trip.findMany({ where: { userId } }),
    ]);

    const context = `
You are LifeOS's AI assistant. Answer the user's question using ONLY the data below.
Be concise and helpful. Use ₹ for currency. Today's date is ${new Date().toDateString()}.

REMINDERS (not done):
${reminders.map(r => `- ${r.title} | category: ${r.category} | due: ${r.dueDate.toDateString()} | priority: ${r.priority}`).join("\n") || "None"}

RECENT TRANSACTIONS:
${transactions.map(t => `- ${t.type} | ₹${t.amount} | ${t.category} | ${t.date.toDateString()}${t.note ? " | " + t.note : ""}`).join("\n") || "None"}

GROCERY LIST (not purchased):
${groceries.map(g => `- ${g.name} (${g.quantity})`).join("\n") || "None"}

MEDICINES:
${medicines.map(m => `- ${m.name} | ${m.dosage} | ${m.time} | taken today: ${m.takenToday}`).join("\n") || "None"}

TRIPS:
${trips.map(t => `- ${t.destination} | ${t.startDate.toDateString()} to ${t.endDate.toDateString()} | budget: ₹${t.budget}`).join("\n") || "None"}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: context },
        { role: "user", content: message },
      ],
      temperature: 0.5,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong with the AI assistant" });
  }
});

export default router;