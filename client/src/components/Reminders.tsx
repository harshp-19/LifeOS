import { useEffect, useState, useCallback } from "react";
import Spinner from "./Spinner";
import { ReminderIcon } from "./Icons";
import {
  getReminders,
  createReminder,
  markReminderDone,
  deleteReminder,
} from "../lib/api";

interface Reminder {
  id: string;
  title: string;
  category: string;
  priority: string;
  dueDate: string;
  isDone: boolean;
  isRecurring: boolean;
  recurrence: string | null;
}

function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("custom");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState("monthly");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token") || "";

  const loadReminders = useCallback(async () => {
    try {
      const data = await getReminders(token);
      setReminders(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  useEffect(() => {
    const handler = () => loadReminders();
    window.addEventListener("lifeos:data-updated", handler);
    return () => window.removeEventListener("lifeos:data-updated", handler);
  }, [loadReminders]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createReminder(token, {
        title,
        category,
        priority,
        dueDate,
        isRecurring,
        recurrence: isRecurring ? recurrence : null,
      });
      setTitle("");
      setDueDate("");
      setIsRecurring(false);
      loadReminders();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDone = async (id: string) => {
    await markReminderDone(token, id);
    loadReminders();
  };

  const handleDelete = async (id: string) => {
    await deleteReminder(token, id);
    loadReminders();
  };

  const priorityBadgeStyle: Record<string, string> = {
    high: "text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 px-2 py-0.5 rounded-md font-semibold text-xs",
    medium: "text-[#D98C2B] dark:text-[#F4A340] bg-[#FEF7ED] dark:bg-[#F4A340]/10 border border-[#F4A340]/40 dark:border-[#F4A340]/20 px-2 py-0.5 rounded-md font-semibold text-xs",
    low: "text-[#1F6F5C] dark:text-[#2D9179] bg-[#EBF4F2] dark:bg-[#1F6F5C]/20 border border-[#1F6F5C]/30 dark:border-[#1F6F5C]/40 px-2 py-0.5 rounded-md font-semibold text-xs",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-[#EBF4F2] dark:bg-gray-700 text-[#1F6F5C] dark:text-[#2D9179] flex items-center justify-center shadow-2xs">
          <ReminderIcon className="w-4 h-4" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">Reminders</h2>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 mb-6">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
        >
          <option value="bill">Bill</option>
          <option value="birthday">Birthday</option>
          <option value="medicine">Medicine</option>
          <option value="meeting">Meeting</option>
          <option value="travel">Travel</option>
          <option value="assignment">Assignment</option>
          <option value="custom">Custom</option>
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
          required
        />
        <label className="flex items-center gap-1.5 text-sm text-[#14231F] dark:text-gray-200 font-medium px-2 py-1">
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            className="w-4 h-4 rounded text-[#1F6F5C] focus:ring-[#1F6F5C] accent-[#1F6F5C]"
          />
          Recurring
        </label>
        {isRecurring && (
          <select
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value)}
            className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        )}
        <button
          type="submit"
          className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
        >
          Add
        </button>
      </form>

      {/* List */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-2.5">
          {reminders.length === 0 && (
            <p className="text-[#6B7A76] dark:text-gray-400 text-sm py-4 text-center border border-dashed dark:border-gray-700 rounded-xl">No reminders yet.</p>
          )}
          {reminders.map((r) => (
            <div
              key={r.id}
              className={`flex justify-between items-center border border-gray-200/80 dark:border-gray-700 rounded-xl px-4 py-3 transition-all ${
                r.isDone ? "bg-gray-50 dark:bg-gray-900/50 opacity-60" : "bg-white dark:bg-gray-800 hover:border-[#1F6F5C]/30 dark:hover:border-[#2D9179]/60 shadow-2xs"
              }`}
            >
              <div>
                <p className={`font-semibold text-sm text-[#14231F] dark:text-gray-100 ${r.isDone ? "line-through text-[#6B7A76] dark:text-gray-500" : ""}`}>
                  {r.title}
                </p>
                <div className="flex items-center gap-2 mt-1 text-xs text-[#6B7A76] dark:text-gray-400">
                  <span className="capitalize">{r.category}</span>
                  <span>·</span>
                  <span className={priorityBadgeStyle[r.priority] || priorityBadgeStyle.medium}>
                    {r.priority}
                  </span>
                  <span>·</span>
                  <span>due {new Date(r.dueDate).toLocaleDateString()}</span>
                  {r.isRecurring && <span>· repeats {r.recurrence}</span>}
                </div>
              </div>
              <div className="flex gap-2">
                {!r.isDone && (
                  <button
                    onClick={() => handleDone(r.id)}
                    className="text-xs bg-[#EBF4F2] dark:bg-gray-700 text-[#1F6F5C] dark:text-[#2D9179] hover:bg-[#1F6F5C] dark:hover:bg-[#2D9179] hover:text-white dark:hover:text-white px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                  >
                    Done
                  </button>
                )}
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Reminders;