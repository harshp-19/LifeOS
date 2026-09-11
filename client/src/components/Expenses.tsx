import { useEffect, useState, useCallback } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Spinner from "./Spinner";
import { ExpenseIcon } from "./Icons";
import {
  getTransactions,
  createTransaction,
  deleteTransaction,
  getSummary,
  getBudgets,
  setBudget,
  deleteBudget,
  parseReceipt,
} from "../lib/api";
import { useTheme } from "../contexts/ThemeContext";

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

const CATEGORY_COLORS: Record<string, string> = {
  food: "#10B981",          // Emerald Green
  rent: "#8B5CF6",          // Indigo Purple
  transport: "#06B6D4",     // Vibrant Cyan
  entertainment: "#F97316", // Coral Orange
  utilities: "#EC4899",     // Warm Pink
  salary: "#1F6F5C",        // Deep Teal
  freelance: "#3B82F6",     // Electric Blue
  other: "#F59E0B",         // Gold Amber
};

const PALETTE = ["#10B981", "#8B5CF6", "#06B6D4", "#F97316", "#EC4899", "#1F6F5C", "#3B82F6", "#F59E0B"];

const getCategoryColor = (cat: string, index: number = 0) => {
  const key = (cat || "").toLowerCase().trim();
  return CATEGORY_COLORS[key] || PALETTE[index % PALETTE.length];
};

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
  
  const [receiptText, setReceiptText] = useState("");
  const [parsingReceipt, setParsingReceipt] = useState(false);
  const [parsedReceipt, setParsedReceipt] = useState<any>(null);

  const token = localStorage.getItem("token") || "";
  const { theme } = useTheme();

  const loadData = useCallback(async () => {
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
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handler = () => loadData();
    window.addEventListener("lifeos:data-updated", handler);
    return () => window.removeEventListener("lifeos:data-updated", handler);
  }, [loadData]);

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

  const handleParseReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptText.trim()) return;
    setError("");
    setParsingReceipt(true);
    setParsedReceipt(null);
    try {
      const parsed = await parseReceipt(token, receiptText);
      setParsedReceipt(parsed);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setParsingReceipt(false);
    }
  };

  const handleConfirmReceipt = async () => {
    if (!parsedReceipt) return;
    setError("");
    try {
      await createTransaction(token, {
        type: parsedReceipt.type,
        amount: parseFloat(parsedReceipt.amount),
        category: parsedReceipt.category,
        note: `${parsedReceipt.merchant}${parsedReceipt.note ? " - " + parsedReceipt.note : ""}`,
        date: parsedReceipt.date,
      });
      setReceiptText("");
      setParsedReceipt(null);
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDiscardReceipt = () => {
    setParsedReceipt(null);
    setReceiptText("");
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100 mb-4">Expense Tracker</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-[#FEF7ED] dark:bg-[#FEF7ED]/10 text-[#D98C2B] dark:text-[#F4A340] flex items-center justify-center shadow-2xs">
          <ExpenseIcon className="w-4 h-4" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">Expense Tracker</h2>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-100 dark:border-red-900/50">{error}</p>}

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#EBF4F2] dark:bg-[#1F6F5C]/20 border border-[#1F6F5C]/20 dark:border-[#1F6F5C]/30 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-[#1F6F5C] dark:text-[#2D9179] uppercase tracking-wider">Income</p>
            <p className="text-2xl font-bold font-display text-[#1F6F5C] dark:text-[#2D9179] mt-1">
              ₹{summary.totalIncome.toFixed(2)}
            </p>
          </div>
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/40 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider">Expenses</p>
            <p className="text-2xl font-bold font-display text-rose-700 dark:text-rose-400 mt-1">
              ₹{summary.totalExpense.toFixed(2)}
            </p>
          </div>
          <div className="bg-[#FEF7ED] dark:bg-[#F4A340]/10 border border-[#F4A340]/30 dark:border-[#F4A340]/20 rounded-xl p-4 text-center">
            <p className="text-xs font-semibold text-[#D98C2B] dark:text-[#F4A340] uppercase tracking-wider">Savings</p>
            <p
              className={`text-2xl font-bold font-display mt-1 ${
                summary.savings >= 0 ? "text-[#1F6F5C] dark:text-[#2D9179]" : "text-rose-700 dark:text-rose-400"
              }`}
            >
              ₹{summary.savings.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Pie chart & Breakdown Table */}
      {summary && summary.categoryBreakdown.length > 0 && (
        <div className="mb-6 bg-[#F5F7F6]/60 dark:bg-gray-900/50 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-700">
          <h3 className="font-bold font-display text-sm text-[#14231F] dark:text-gray-100 mb-4">Category Distribution</h3>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div style={{ width: "100%", maxWidth: 280, height: 220 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={summary.categoryBreakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {summary.categoryBreakdown.map((entry, index) => (
                      <Cell key={index} fill={getCategoryColor(entry.category, index)} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`₹${Number(value).toFixed(2)}`, "Total"]}
                    contentStyle={{ 
                      borderRadius: "12px", 
                      backgroundColor: theme === "dark" ? "#1F2937" : "#fff", 
                      color: theme === "dark" ? "#F3F4F6" : "#000", 
                      border: theme === "dark" ? "1px solid #374151" : "1px solid #E5E7EB",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)" 
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Perfectly Aligned Breakdown Table */}
            <div className="w-full flex-1">
              <div className="divide-y divide-gray-100 dark:divide-gray-700 border border-gray-200/80 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 overflow-hidden shadow-2xs">
                {summary.categoryBreakdown.map((item, idx) => {
                  const catColor = getCategoryColor(item.category, idx);
                  const pct = summary.totalExpense > 0 ? ((item.total / summary.totalExpense) * 100).toFixed(1) : "0";
                  return (
                    <div key={item.category} className="flex justify-between items-center px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: catColor }} />
                        <span className="font-semibold text-[#14231F] dark:text-gray-100 capitalize">{item.category}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[#6B7A76] dark:text-gray-400 font-medium">{pct}%</span>
                        <span className="font-bold text-[#14231F] dark:text-gray-100 min-w-[70px] text-right">₹{item.total.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Paste to log expense */}
      <div className="mb-6 border-t border-gray-100 dark:border-gray-700 pt-6">
        <h3 className="font-bold font-display text-[#14231F] dark:text-gray-100 mb-1">Paste a receipt or confirmation</h3>
        <p className="text-xs text-[#6B7A76] dark:text-gray-400 mb-3">Paste an order confirmation, email, or SMS and we'll log it for you.</p>
        
        <form onSubmit={handleParseReceipt} className="flex flex-col gap-3 mb-4">
          <textarea
            value={receiptText}
            onChange={(e) => setReceiptText(e.target.value)}
            placeholder="Paste your receipt text here..."
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent min-h-[100px] resize-y"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={parsingReceipt || !receiptText.trim()}
              className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {parsingReceipt ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Parsing...
                </>
              ) : (
                "Parse"
              )}
            </button>
          </div>
        </form>

        {parsedReceipt && (
          <div className="border border-[#F4A340]/40 dark:border-gray-600 bg-[#FEF7ED] dark:bg-gray-800 rounded-xl p-4 mb-4">
            <h4 className="font-bold text-[#14231F] dark:text-gray-100 text-sm mb-3">Confirm Details</h4>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm mb-4">
              <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Merchant:</span> <span className="font-bold text-[#14231F] dark:text-gray-100">{parsedReceipt.merchant}</span></div>
              <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Amount:</span> <span className="font-bold text-[#14231F] dark:text-gray-100">₹{parsedReceipt.amount}</span></div>
              <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Type:</span> <span className="font-bold text-[#14231F] dark:text-gray-100 capitalize">{parsedReceipt.type}</span></div>
              <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Category:</span> <span className="font-bold text-[#14231F] dark:text-gray-100 capitalize">{parsedReceipt.category}</span></div>
              <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Date:</span> <span className="font-bold text-[#14231F] dark:text-gray-100">{parsedReceipt.date}</span></div>
              {parsedReceipt.note && <div><span className="text-[#6B7A76] dark:text-gray-400 font-medium">Note:</span> <span className="font-bold text-[#14231F] dark:text-gray-100">{parsedReceipt.note}</span></div>}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleConfirmReceipt}
                className="bg-[#F4A340] hover:bg-[#E09230] text-[#14231F] font-bold px-4 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer flex-1"
              >
                Confirm & Add
              </button>
              <button
                onClick={handleDiscardReceipt}
                className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 text-[#6B7A76] dark:text-gray-200 font-bold px-4 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer flex-1"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Budgets */}
      <div className="mb-6 border-t border-gray-100 dark:border-gray-700 pt-6">
        <h3 className="font-bold font-display text-[#14231F] dark:text-gray-100 mb-3">Budget Limits</h3>
        <form onSubmit={handleSetBudget} className="flex flex-wrap gap-2 mb-4">
          <select
            value={budgetCategory}
            onChange={(e) => setBudgetCategory(e.target.value)}
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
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
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-36"
            required
          />
          <button
            type="submit"
            className="bg-[#F4A340] hover:bg-[#E09230] text-[#14231F] font-bold px-4 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
          >
            Set Budget
          </button>
        </form>

        <div className="space-y-2.5">
          {budgets.map((b, idx) => {
            const spent =
              summary?.categoryBreakdown.find((c) => c.category === b.category)
                ?.total || 0;
            const percent = Math.min((spent / b.limit) * 100, 100);
            const isOver = spent > b.limit;
            const catColor = getCategoryColor(b.category, idx);

            return (
              <div key={b.id} className="border border-gray-200/80 dark:border-gray-700 rounded-xl px-4 py-3 bg-white dark:bg-gray-800">
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: catColor }} />
                    <span className="text-sm font-semibold capitalize text-[#14231F] dark:text-gray-100">{b.category}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-semibold ${
                        isOver ? "text-rose-600 dark:text-rose-400" : "text-[#6B7A76] dark:text-gray-400"
                      }`}
                    >
                      ₹{spent.toFixed(2)} / ₹{b.limit.toFixed(2)}
                      {isOver && " ⚠ Over budget"}
                    </span>
                    <button
                      onClick={() => handleDeleteBudget(b.id)}
                      className="text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 px-2.5 py-1 rounded-lg font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: isOver ? "#E11D48" : catColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add form */}
      <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
        <h3 className="font-bold font-display text-[#14231F] dark:text-gray-100 mb-3">Add Transaction</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-28"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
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
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
          />
          <button
            type="submit"
            className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      {/* Transaction list */}
      <div className="space-y-2.5">
        {transactions.length === 0 && (
          <p className="text-[#6B7A76] dark:text-gray-400 text-sm py-4 text-center border border-dashed dark:border-gray-700 rounded-xl">No transactions yet.</p>
        )}
        {transactions.map((t, idx) => {
          const catColor = getCategoryColor(t.category, idx);
          return (
            <div
              key={t.id}
              className="flex justify-between items-center border border-gray-200/80 dark:border-gray-700 rounded-xl px-4 py-3 bg-white dark:bg-gray-800 hover:border-[#1F6F5C]/30 dark:hover:border-[#2D9179]/60 transition-all shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: catColor }} />
                  <p className="font-semibold text-sm text-[#14231F] dark:text-gray-100 capitalize">
                    {t.category} {t.note && <span className="font-normal text-[#6B7A76] dark:text-gray-400">· {t.note}</span>}
                  </p>
                </div>
                <p className="text-xs text-[#6B7A76] dark:text-gray-400 mt-0.5 ml-4">
                  {new Date(t.date).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`font-bold text-sm ${
                    t.type === "income" ? "text-[#1F6F5C] dark:text-[#2D9179]" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {t.type === "income" ? "+" : "-"}₹{t.amount.toFixed(2)}
                </span>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Expenses;