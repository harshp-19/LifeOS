import { useEffect, useState, useCallback } from "react";
import Spinner from "./Spinner";
import { MedicineIcon } from "./Icons";
import {
  getMedicines,
  createMedicine,
  toggleMedicine,
  deleteMedicine,
} from "../lib/api";

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  time: string;
  days: number;
  startDate: string;
  takenToday: boolean;
}

function Medicines() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [days, setDays] = useState("1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token") || "";

  const loadMedicines = useCallback(async () => {
    try {
      const data = await getMedicines(token);
      setMedicines(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  useEffect(() => {
    const handler = () => loadMedicines();
    window.addEventListener("lifeos:data-updated", handler);
    return () => window.removeEventListener("lifeos:data-updated", handler);
  }, [loadMedicines]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createMedicine(token, { name, dosage, time, days });
      setName("");
      setDosage("");
      setTime("");
      setDays("1");
      loadMedicines();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggle = async (id: string) => {
    await toggleMedicine(token, id);
    loadMedicines();
  };

  const handleDelete = async (id: string) => {
    await deleteMedicine(token, id);
    loadMedicines();
  };

  const missedCount = medicines.filter((m) => !m.takenToday).length;

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100 mb-4">Medicine Tracker</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs">
          <MedicineIcon className="w-4 h-4" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">Medicine Tracker</h2>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}

      {medicines.length > 0 && (
        <div className="mb-4">
          <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${
            missedCount === 0 
              ? "bg-[#EBF4F2] dark:bg-[#1F6F5C]/20 text-[#1F6F5C] dark:text-[#2D9179] border-[#1F6F5C]/30 dark:border-[#1F6F5C]/40"
              : "bg-[#FEF7ED] dark:bg-[#F4A340]/10 text-[#D98C2B] dark:text-[#F4A340] border-[#F4A340]/40 dark:border-[#F4A340]/20"
          }`}>
            {missedCount === 0
              ? "All medicines taken today ✓"
              : `${missedCount} medicine${missedCount > 1 ? "s" : ""} pending today`}
          </span>
        </div>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Medicine name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
          required
        />
        <input
          type="text"
          placeholder="Dosage (e.g. 500mg)"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-36"
          required
        />
        <input
          type="text"
          placeholder="Time (e.g. Morning)"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-36"
          required
        />
        <input
          type="number"
          placeholder="Days"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-20"
          min="1"
        />
        <button
          type="submit"
          className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
        >
          Add
        </button>
      </form>

      <div className="space-y-2.5">
        {medicines.length === 0 && (
          <p className="text-[#6B7A76] dark:text-gray-400 text-sm py-4 text-center border border-dashed dark:border-gray-700 rounded-xl">No medicines added yet.</p>
        )}
        {medicines.map((m) => (
          <div
            key={m.id}
            className={`flex justify-between items-center border rounded-xl px-4 py-3 transition-all ${
              m.takenToday 
                ? "bg-[#EBF4F2]/50 dark:bg-[#1F6F5C]/10 border-[#1F6F5C]/30 dark:border-[#1F6F5C]/40" 
                : "bg-white dark:bg-gray-800 border-gray-200/80 dark:border-gray-700 hover:border-[#1F6F5C]/30 dark:hover:border-[#2D9179]/60 shadow-2xs"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={m.takenToday}
                onChange={() => handleToggle(m.id)}
                className="w-4 h-4 rounded text-[#1F6F5C] focus:ring-[#1F6F5C] accent-[#1F6F5C]"
              />
              <div>
                <p className={`font-semibold text-sm text-[#14231F] dark:text-gray-100 ${m.takenToday ? "text-[#1F6F5C] dark:text-[#2D9179]" : ""}`}>
                  {m.name}
                </p>
                <p className="text-xs text-[#6B7A76] dark:text-gray-400 mt-0.5">
                  {m.dosage} · {m.time} · {m.days} day{m.days > 1 ? "s" : ""} course
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(m.id)}
              className="text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Medicines;