import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Spinner from "./Spinner";
import {
  getTransactions,
  createTransaction,
  deleteTransaction,
  getSummary,
  getBudgets,
  setBudget,
  deleteBudget,
} from "../lib/api";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;
}

interface Summary {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  categoryBreakdown: { category: string; total: number }[];
}

interface Budget {
  id: string;
  category: string;
  limit: number;
}

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];

function Expenses() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetCategory, setBudgetCategory] = useState("food");
  const [budgetLimit, setBudgetLimit] = useState("");

  const token = localStorage.getItem("token") || "";

  const loadData = async () => {
    try {
      const [txns, sum, budgetList] = await Promise.all([
        getTransactions(token),
        getSummary(token),
        getBudgets(token),
      ]);
      setTransactions(txns);
      setSummary(sum);
      setBudgets(budgetList);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createTransaction(token, {
        type,
        amount: parseFloat(amount),
        category,
        note,
      });
      setAmount("");
      setNote("");
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction(token, id);
    loadData();
  };

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await setBudget(token, budgetCategory, parseFloat(budgetLimit));
      setBudgetLimit("");
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteBudget = async (id: string) => {
    await deleteBudget(token, id);
    loadData();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 mt-6">
        <h2 className="text-xl font-bold mb-4">Expense Tracker</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Expense Tracker</h2>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 rounded p-4 text-center">
            <p className="text-sm text-gray-500">Income</p>
            <p className="text-xl font-bold text-green-600">
              ₹{summary.totalIncome.toFixed(2)}
            </p>
          </div>
          <div className="bg-red-50 rounded p-4 text-center">
            <p className="text-sm text-gray-500">Expenses</p>
            <p className="text-xl font-bold text-red-600">
              ₹{summary.totalExpense.toFixed(2)}
            </p>
          </div>
          <div className="bg-blue-50 rounded p-4 text-center">
            <p className="text-sm text-gray-500">Savings</p>
            <p
              className={`text-xl font-bold ${
                summary.savings >= 0 ? "text-blue-600" : "text-red-600"
              }`}
            >
              ₹{summary.savings.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Pie chart */}
      {summary && summary.categoryBreakdown.length > 0 && (
        <div className="mb-6" style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={summary.categoryBreakdown}
                dataKey="total"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={(entry: any) => `${entry.category}: ₹${entry.total}`}
              >
                {summary.categoryBreakdown.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Budgets */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Budget Limits</h3>
        <form onSubmit={handleSetBudget} className="flex gap-2 mb-3">
          <select
            value={budgetCategory}
            onChange={(e) => setBudgetCategory(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="food">Food</option>
            <option value="rent">Rent</option>
            <option value="transport">Transport</option>
            <option value="entertainment">Entertainment</option>
            <option value="utilities">Utilities</option>
            <option value="other">Other</option>
          </select>
          <input
            type="number"
            placeholder="Monthly limit"
            value={budgetLimit}
            onChange={(e) => setBudgetLimit(e.target.value)}
            className="border rounded px-3 py-2 w-36"
            required
          />
          <button
            type="submit"
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            Set Budget
          </button>
        </form>

        <div className="space-y-2">
          {budgets.map((b) => {
            const spent =
              summary?.categoryBreakdown.find((c) => c.category === b.category)
                ?.total || 0;
            const percent = Math.min((spent / b.limit) * 100, 100);
            const isOver = spent > b.limit;

            return (
              <div key={b.id} className="border rounded px-4 py-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">{b.category}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm ${
                        isOver ? "text-red-600 font-semibold" : "text-gray-500"
                      }`}
                    >
                      ₹{spent.toFixed(2)} / ₹{b.limit.toFixed(2)}
                      {isOver && " ⚠ Over budget"}
                    </span>
                    <button
                      onClick={() => handleDeleteBudget(b.id)}
                      className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      isOver ? "bg-red-500" : "bg-green-500"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="border rounded px-3 py-2 w-28"
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="food">Food</option>
          <option value="rent">Rent</option>
          <option value="transport">Transport</option>
          <option value="entertainment">Entertainment</option>
          <option value="utilities">Utilities</option>
          <option value="salary">Salary</option>
          <option value="freelance">Freelance</option>
          <option value="other">Other</option>
        </select>
        <input
          type="text"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      {/* Transaction list */}
      <div className="space-y-2">
        {transactions.length === 0 && (
          <p className="text-gray-400 text-sm">No transactions yet.</p>
        )}
        {transactions.map((t) => (
          <div
            key={t.id}
            className="flex justify-between items-center border rounded px-4 py-2"
          >
            <div>
              <p className="font-medium">
                {t.category} {t.note && `· ${t.note}`}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(t.date).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`font-semibold ${
                  t.type === "income" ? "text-green-600" : "text-red-600"
                }`}
              >
                {t.type === "income" ? "+" : "-"}₹{t.amount.toFixed(2)}
              </span>
              <button
                onClick={() => handleDelete(t.id)}
                className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Expenses;