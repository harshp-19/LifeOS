import { useEffect, useState } from "react";
import Spinner from "./Spinner";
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

  const loadReminders = async () => {
    try {
      const data = await getReminders(token);
      setReminders(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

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

  const priorityColor: Record<string, string> = {
    high: "text-red-600",
    medium: "text-yellow-600",
    low: "text-green-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Reminders</h2>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded px-3 py-2"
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
          className="border rounded px-3 py-2"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
          />
          Recurring
        </label>
        {isRecurring && (
          <select
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        )}
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      {/* List */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-2">
          {reminders.length === 0 && (
            <p className="text-gray-400 text-sm">No reminders yet.</p>
          )}
          {reminders.map((r) => (
            <div
              key={r.id}
              className={`flex justify-between items-center border rounded px-4 py-2 ${
                r.isDone ? "bg-gray-50 opacity-60" : ""
              }`}
            >
              <div>
                <p className={`font-medium ${r.isDone ? "line-through" : ""}`}>
                  {r.title}
                </p>
                <p className="text-xs text-gray-500">
                  {r.category} ·{" "}
                  <span className={priorityColor[r.priority]}>
                    {r.priority}
                  </span>{" "}
                  · due {new Date(r.dueDate).toLocaleDateString()}
                  {r.isRecurring && ` · repeats ${r.recurrence}`}
                </p>
              </div>
              <div className="flex gap-2">
                {!r.isDone && (
                  <button
                    onClick={() => handleDone(r.id)}
                    className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200"
                  >
                    Done
                  </button>
                )}
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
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