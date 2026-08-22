import { Router } from "express";
import Groq from "groq-sdk";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const tools: Groq.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "add_reminder",
      description: "Add a new reminder for the user.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Title of the reminder" },
          category: { type: "string", description: "Category (e.g. bill, birthday, medicine, meeting, travel, assignment, custom)" },
          priority: { type: "string", enum: ["low", "medium", "high"], description: "Priority level: low, medium, high" },
          dueDate: { type: "string", description: "Due date in ISO format or YYYY-MM-DD" },
          description: { type: "string", description: "Optional detailed description" },
          isRecurring: { type: "boolean", description: "Whether the reminder is recurring" },
          recurrence: { type: "string", description: "Recurrence frequency: daily, weekly, monthly, yearly" },
        },
        required: ["title", "category", "dueDate"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_transaction",
      description: "Record a new financial transaction (income or expense).",
      parameters: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["income", "expense"], description: "Type of transaction" },
          amount: { type: "number", description: "Transaction amount" },
          category: { type: "string", description: "Category (e.g. food, rent, transport, salary, freelance, etc.)" },
          note: { type: "string", description: "Optional note or comment" },
        },
        required: ["type", "amount", "category"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_grocery_item",
      description: "Add an item to the user's grocery list.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the grocery item" },
          quantity: { type: "string", description: "Quantity (e.g. '2 kg', '1 dozen', '3 packs')" },
          estimatedCost: { type: "number", description: "Optional estimated cost" },
        },
        required: ["name", "quantity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_medicine",
      description: "Add a new medicine schedule for the user.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the medicine" },
          dosage: { type: "string", description: "Dosage (e.g. '500mg', '1 tablet')" },
          time: { type: "string", description: "Time to take (e.g. '08:00', 'Morning', 'After lunch')" },
          days: { type: "integer", description: "Number of days course lasts" },
        },
        required: ["name", "dosage", "time"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "add_trip",
      description: "Add a new trip for the user.",
      parameters: {
        type: "object",
        properties: {
          destination: { type: "string", description: "Trip destination" },
          startDate: { type: "string", description: "Start date in ISO format or YYYY-MM-DD" },
          endDate: { type: "string", description: "End date in ISO format or YYYY-MM-DD" },
          budget: { type: "number", description: "Optional trip budget" },
          notes: { type: "string", description: "Optional notes (tickets, hotel info, etc.)" },
        },
        required: ["destination", "startDate", "endDate"],
      },
    },
  },
];

router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId as string;
    const messages = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });
    res.json({ messages });
  } catch (err) {
    console.error("Fetch chat history error:", err);
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
});

router.delete("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId as string;
    await prisma.chatMessage.deleteMany({
      where: { userId },
    });
    res.json({ message: "Chat cleared" });
  } catch (err) {
    console.error("Clear chat history error:", err);
    res.status(500).json({ error: "Failed to clear chat history" });
  }
});

router.post("/chat", async (req: AuthRequest, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    const userId = req.userId as string;

    // Gather the user's real data to give the AI context
    const [reminders, transactions, groceries, medicines, trips, recentHistory] = await Promise.all([
      prisma.reminder.findMany({ where: { userId, isDone: false } }),
      prisma.transaction.findMany({ where: { userId }, take: 50, orderBy: { date: "desc" } }),
      prisma.groceryItem.findMany({ where: { userId, isPurchased: false } }),
      prisma.medicine.findMany({ where: { userId } }),
      prisma.trip.findMany({ where: { userId } }),
      prisma.chatMessage.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const historyMessages = recentHistory.reverse().map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));

    const context = `
You are LifeOS's AI assistant. Answer the user's question using ONLY the data below.
Be concise, friendly, and helpful. Use ₹ for currency. Today's date is ${new Date().toDateString()}.
Answer ONLY the user's current question. Do not repeat, summarize, or recap earlier answers in this conversation unless the user explicitly asks you to.
You can create reminders, expenses/income transactions, grocery items, medicines, and trips directly when asked by invoking your available tools.
Format response cleanly using plain text, numbered steps, or bullet points. Avoid raw markdown symbols like ### or ---.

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

    const messages: any[] = [
      { role: "system", content: context },
      ...historyMessages,
      { role: "user", content: message },
    ];

    const modelsToTry = [
      process.env.GROQ_MODEL,
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "qwen/qwen3.6-27b",
    ].filter(Boolean) as string[];

    let completion: any = null;
    let lastError: any = null;

    for (const model of modelsToTry) {
      try {
        completion = await groq.chat.completions.create({
          model,
          messages,
          tools,
          tool_choice: "auto",
          temperature: 0.5,
          max_tokens: 500,
        });
        if (completion?.choices[0]?.message) break;
      } catch (e) {
        lastError = e;
      }
    }

    if (!completion) {
      throw lastError || new Error("No available Groq model responded");
    }

    const responseMessage = completion.choices[0]?.message;
    console.log("DEBUG - tool_calls:", JSON.stringify(responseMessage?.tool_calls));

    if (responseMessage?.tool_calls && responseMessage.tool_calls.length > 0) {
      messages.push(responseMessage);

      for (const toolCall of responseMessage.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs: any = {};
        try {
          toolArgs = JSON.parse(toolCall.function.arguments || "{}");
        } catch (e) {
          toolArgs = {};
        }

        let result: any;
        try {
          switch (toolName) {
            case "add_reminder": {
              const { title, description, category, priority, dueDate, isRecurring, recurrence } = toolArgs;
              if (!title || !category || !dueDate) {
                throw new Error("title, category, and dueDate are required for add_reminder");
              }
              const reminder = await prisma.reminder.create({
                data: {
                  title,
                  description: description || null,
                  category,
                  priority: priority || "medium",
                  dueDate: new Date(dueDate),
                  isRecurring: !!isRecurring,
                  recurrence: isRecurring ? recurrence : null,
                  userId,
                },
              });
              result = { success: true, reminder };
              break;
            }
            case "add_transaction": {
              const { type, amount, category, note, date } = toolArgs;
              if (!type || amount === undefined || amount === null || !category) {
                throw new Error("type, amount, and category are required for add_transaction");
              }
              if (type !== "income" && type !== "expense") {
                throw new Error("type must be 'income' or 'expense'");
              }
              const transaction = await prisma.transaction.create({
                data: {
                  type,
                  amount: typeof amount === "number" ? amount : parseFloat(amount),
                  category,
                  note: note || null,
                  date: date ? new Date(date) : new Date(),
                  userId,
                },
              });
              result = { success: true, transaction };
              break;
            }
            case "add_grocery_item": {
              const { name, quantity, estimatedCost } = toolArgs;
              if (!name || !quantity) {
                throw new Error("name and quantity are required for add_grocery_item");
              }
              const item = await prisma.groceryItem.create({
                data: {
                  name,
                  quantity,
                  estimatedCost: estimatedCost ? (typeof estimatedCost === "number" ? estimatedCost : parseFloat(estimatedCost)) : 0,
                  userId,
                },
              });
              result = { success: true, item };
              break;
            }
            case "add_medicine": {
              const { name, dosage, time, days } = toolArgs;
              if (!name || !dosage || !time) {
                throw new Error("name, dosage, and time are required for add_medicine");
              }
              const medicine = await prisma.medicine.create({
                data: {
                  name,
                  dosage,
                  time,
                  days: days ? (typeof days === "number" ? days : parseInt(days)) : 1,
                  userId,
                },
              });
              result = { success: true, medicine };
              break;
            }
            case "add_trip": {
              const { destination, startDate, endDate, budget, notes } = toolArgs;
              if (!destination || !startDate || !endDate) {
                throw new Error("destination, startDate, and endDate are required for add_trip");
              }
              const trip = await prisma.trip.create({
                data: {
                  destination,
                  startDate: new Date(startDate),
                  endDate: new Date(endDate),
                  budget: budget ? (typeof budget === "number" ? budget : parseFloat(budget)) : 0,
                  notes: notes || null,
                  userId,
                },
              });
              result = { success: true, trip };
              break;
            }
            default:
              throw new Error(`Unknown tool: ${toolName}`);
          }
        } catch (err: any) {
          console.error(`Tool execution error [${toolName}]:`, err);
          result = { success: false, error: err.message || "Failed to execute tool" };
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      let secondCompletion: any = null;
      for (const model of modelsToTry) {
        try {
          secondCompletion = await groq.chat.completions.create({
            model,
            messages,
            temperature: 0.5,
            max_tokens: 500,
          });
          if (secondCompletion?.choices[0]?.message?.content) {
            completion = secondCompletion;
            break;
          }
        } catch (e) {
          lastError = e;
        }
      }
    }

    const reply = completion?.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";

    // Save user message and assistant reply to DB
    await prisma.chatMessage.createMany({
      data: [
        { role: "user", content: message, userId },
        { role: "assistant", content: reply, userId },
      ],
    });

    res.json({ reply });
  } catch (err) {
    console.error("AI Assistant Error:", err);
    res.status(500).json({ error: "Something went wrong with the AI assistant" });
  }
});

export default router;