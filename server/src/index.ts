import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import remindersRoutes from "./routes/reminders";
import transactionsRoutes from "./routes/transactions";
import budgetsRoutes from "./routes/budgets";
import groceriesRoutes from "./routes/groceries";
import medicinesRoutes from "./routes/medicines";
import tripsRoutes from "./routes/trips";
import assistantRoutes from "./routes/assistant";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const frontendUrl = process.env.FRONTEND_URL;
app.use(
  cors({
    origin: frontendUrl
      ? [frontendUrl.replace(/\/$/, ""), "http://localhost:5173", "http://localhost:3000"]
      : "*",
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "LifeOS server is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/reminders", remindersRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/budgets", budgetsRoutes);
app.use("/api/groceries", groceriesRoutes);
app.use("/api/medicines", medicinesRoutes);
app.use("/api/trips", tripsRoutes);
app.use("/api/assistant", assistantRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});