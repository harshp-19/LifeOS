import { Router } from "express";
import Groq from "groq-sdk";
import prisma from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const PLATFORM_URLS: Record<string, string | null> = {
  bookmyshow: "https://in.bookmyshow.com/explore/movies",
  makemytrip: "https://www.makemytrip.com/",
  irctc: "https://www.irctc.co.in/",
  zomato: "https://www.zomato.com/",
  blinkit: "https://blinkit.com/",
  amazon: "https://www.amazon.in/",
  flipkart: "https://www.flipkart.com/",
  swiggy: "https://www.swiggy.com/",
  ola: "https://www.olacabs.com/",
  uber: "https://www.uber.com/in/en/",
  other: null,
};

function buildPlatformUrl(platform: string, query?: string): string {
  const cleanQuery = query ? query.trim() : "";
  const baseUrl = PLATFORM_URLS[platform];

  if (!baseUrl || platform === "other") {
    return cleanQuery
      ? `https://www.google.com/search?q=${encodeURIComponent(cleanQuery)}`
      : "https://www.google.com";
  }

  if (!cleanQuery) {
    return baseUrl;
  }

  const q = encodeURIComponent(cleanQuery);
  switch (platform) {
    case "amazon":
      return `https://www.amazon.in/s?k=${q}`;
    case "flipkart":
      return `https://www.flipkart.com/search?q=${q}`;
    case "blinkit":
      return `https://blinkit.com/s/?q=${q}`;
    case "zomato":
      return `https://www.zomato.com/search?q=${q}`;
    case "swiggy":
      return `https://www.swiggy.com/search?q=${q}`;
    case "bookmyshow":
      return `https://in.bookmyshow.com/explore/movies`;
    default:
      return baseUrl;
  }
}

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
          date: { type: "string", description: "Transaction date in YYYY-MM-DD format, defaults to today if not provided" },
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
  {
    type: "function",
    function: {
      name: "suggest_link",
      description: "Suggest an external website link when the user wants to book, buy, or check something that requires live/real-time information not available in this app (movies, flights, trains, hotels, restaurants, online shopping, food delivery, etc.).",
      parameters: {
        type: "object",
        properties: {
          platform: { type: "string", description: "The platform name, one of: bookmyshow, makemytrip, irctc, zomato, blinkit, amazon, flipkart, swiggy, ola, uber, other" },
          query: { type: "string", description: "A short search term or context for what the user wants (e.g. movie name, product name, destination, restaurant type). Can be empty if not applicable." },
          reason: { type: "string", description: "One short sentence explaining why you're suggesting this link (e.g. 'to check live showtimes')" },
        },
        required: ["platform", "reason"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "mark_reminder_done",
      description: "Mark a reminder as done, identified by matching its title (case-insensitive partial match) among the user's current reminders.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Title of the reminder to mark as done" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_reminder",
      description: "Delete a reminder identified by matching its title (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Title of the reminder to delete" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "mark_grocery_purchased",
      description: "Mark a grocery item as purchased, identified by matching its name (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the grocery item to mark as purchased" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_grocery_item",
      description: "Delete a grocery item identified by matching its name (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the grocery item to delete" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "mark_medicine_taken",
      description: "Mark a medicine as taken today, identified by matching its name (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the medicine to mark as taken today" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_medicine",
      description: "Delete a medicine identified by matching its name (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the medicine to delete" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_transaction",
      description: "Delete a transaction identified by matching its category or note (case-insensitive partial match) AND its amount, to avoid deleting the wrong one when multiple similar transactions exist.",
      parameters: {
        type: "object",
        properties: {
          note_or_category: { type: "string", description: "Note or category of the transaction to delete" },
          amount: { type: "number", description: "Exact amount of the transaction to delete" },
        },
        required: ["note_or_category", "amount"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_trip",
      description: "Delete a trip identified by matching its destination (case-insensitive partial match).",
      parameters: {
        type: "object",
        properties: {
          destination: { type: "string", description: "Destination of the trip to delete" },
        },
        required: ["destination"],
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
You can also mark reminders as done, mark groceries as purchased, mark medicines as taken, and delete reminders, groceries, medicines, transactions, or trips when the user asks — always confirm what was actually found and changed based on the real tool result, never assume success.
When the user asks about something requiring live/real-time information you don't have access to (movie showtimes, flight/train prices, restaurant availability, product prices, ride booking, etc.), use the suggest_link tool to point them to the right platform instead of just saying you don't have the information.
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

    let completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.5,
      max_tokens: 500,
    });

    const responseMessage = completion.choices[0]?.message;
    let suggestedLink: { url: string; platform: string } | undefined;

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
            case "suggest_link": {
              const { platform, query, reason } = toolArgs;
              if (!platform || !reason) {
                throw new Error("platform and reason are required for suggest_link");
              }
              const url = buildPlatformUrl(platform, query);
              result = { success: true, platform, url, reason };
              suggestedLink = { url, platform };
              break;
            }
            case "mark_reminder_done": {
              const { title } = toolArgs;
              if (!title) throw new Error("title is required");
              const found = await prisma.reminder.findFirst({ where: { userId, title: { contains: title, mode: "insensitive" }, isDone: false } });
              if (!found) {
                result = { success: false, error: `No matching reminder found called '${title}'.` };
              } else {
                const updated = await prisma.reminder.update({ where: { id: found.id }, data: { isDone: true } });
                result = { success: true, reminder: { title: updated.title } };
              }
              break;
            }
            case "delete_reminder": {
              const { title } = toolArgs;
              if (!title) throw new Error("title is required");
              const found = await prisma.reminder.findFirst({ where: { userId, title: { contains: title, mode: "insensitive" } } });
              if (!found) {
                result = { success: false, error: `No matching reminder found called '${title}'.` };
              } else {
                const deleted = await prisma.reminder.delete({ where: { id: found.id } });
                result = { success: true, reminder: { title: deleted.title } };
              }
              break;
            }
            case "mark_grocery_purchased": {
              const { name } = toolArgs;
              if (!name) throw new Error("name is required");
              const found = await prisma.groceryItem.findFirst({ where: { userId, name: { contains: name, mode: "insensitive" }, isPurchased: false } });
              if (!found) {
                result = { success: false, error: `No matching grocery item found called '${name}'.` };
              } else {
                const updated = await prisma.groceryItem.update({ where: { id: found.id }, data: { isPurchased: true } });
                result = { success: true, item: { name: updated.name } };
              }
              break;
            }
            case "delete_grocery_item": {
              const { name } = toolArgs;
              if (!name) throw new Error("name is required");
              const found = await prisma.groceryItem.findFirst({ where: { userId, name: { contains: name, mode: "insensitive" } } });
              if (!found) {
                result = { success: false, error: `No matching grocery item found called '${name}'.` };
              } else {
                const deleted = await prisma.groceryItem.delete({ where: { id: found.id } });
                result = { success: true, item: { name: deleted.name } };
              }
              break;
            }
            case "mark_medicine_taken": {
              const { name } = toolArgs;
              if (!name) throw new Error("name is required");
              const found = await prisma.medicine.findFirst({ where: { userId, name: { contains: name, mode: "insensitive" } } });
              if (!found) {
                result = { success: false, error: `No matching medicine found called '${name}'.` };
              } else {
                const updated = await prisma.medicine.update({ where: { id: found.id }, data: { takenToday: true } });
                result = { success: true, medicine: { name: updated.name } };
              }
              break;
            }
            case "delete_medicine": {
              const { name } = toolArgs;
              if (!name) throw new Error("name is required");
              const found = await prisma.medicine.findFirst({ where: { userId, name: { contains: name, mode: "insensitive" } } });
              if (!found) {
                result = { success: false, error: `No matching medicine found called '${name}'.` };
              } else {
                const deleted = await prisma.medicine.delete({ where: { id: found.id } });
                result = { success: true, medicine: { name: deleted.name } };
              }
              break;
            }
            case "delete_transaction": {
              const { note_or_category, amount } = toolArgs;
              if (!note_or_category || amount === undefined || amount === null) throw new Error("note_or_category and amount are required");
              const parsedAmount = typeof amount === "number" ? amount : parseFloat(amount);
              const found = await prisma.transaction.findFirst({
                where: {
                  userId,
                  amount: parsedAmount,
                  OR: [
                    { category: { contains: note_or_category, mode: "insensitive" } },
                    { note: { contains: note_or_category, mode: "insensitive" } }
                  ]
                }
              });
              if (!found) {
                result = { success: false, error: `No matching transaction found called '${note_or_category}' with amount ${parsedAmount}.` };
              } else {
                const deleted = await prisma.transaction.delete({ where: { id: found.id } });
                result = { success: true, transaction: { category: deleted.category, amount: deleted.amount } };
              }
              break;
            }
            case "delete_trip": {
              const { destination } = toolArgs;
              if (!destination) throw new Error("destination is required");
              const found = await prisma.trip.findFirst({ where: { userId, destination: { contains: destination, mode: "insensitive" } } });
              if (!found) {
                result = { success: false, error: `No matching trip found called '${destination}'.` };
              } else {
                const deleted = await prisma.trip.delete({ where: { id: found.id } });
                result = { success: true, trip: { destination: deleted.destination } };
              }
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

      const secondCompletion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages,
        tools,
        tool_choice: "none",
        temperature: 0.5,
        max_tokens: 500,
      });
      completion = secondCompletion;
    }

    const reply = completion?.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";

    // Save user message and assistant reply to DB
    await prisma.chatMessage.createMany({
      data: [
        { role: "user", content: message, userId },
        { role: "assistant", content: reply, userId },
      ],
    });

    if (suggestedLink) {
      res.json({ reply, link: suggestedLink });
    } else {
      res.json({ reply });
    }
  } catch (err) {
    console.error("AI Assistant Error:", err);
    res.status(500).json({ error: "Something went wrong with the AI assistant" });
  }
});
router.post("/parse-receipt", async (req: AuthRequest, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const systemPrompt = `You are a receipt extraction assistant. Extract transaction details from the pasted text and respond ONLY with valid JSON in this exact shape (no markdown, no explanation):
{ "merchant": string, "amount": number, "type": "income" | "expense", "category": string, "note": string, "date": string (YYYY-MM-DD, use today's date if not found), "confidence": "high" | "medium" | "low" }
Category should be inferred sensibly from context (food, transport, shopping, entertainment, travel, utilities, salary, freelance, other).
If the pasted text doesn't look like a purchase/payment confirmation at all, respond with { "error": "This doesn't look like a receipt or payment confirmation." } instead.
Today's date is ${new Date().toISOString().split('T')[0]}.`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ],
      temperature: 0.1,
      max_tokens: 500,
    });

    let content = completion.choices[0]?.message?.content || "";
    // Strip markdown code fences if present
    content = content.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
    
    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      return res.status(422).json({ error: "Failed to parse receipt data." });
    }

    if (parsed.error) {
      return res.status(422).json({ error: parsed.error });
    }

    return res.json({ parsed });
  } catch (err) {
    console.error("Parse receipt error:", err);
    res.status(500).json({ error: "Something went wrong while parsing the receipt." });
  }
});

export default router;