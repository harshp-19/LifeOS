import { useEffect, useState } from "react";
import Spinner from "./Spinner";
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

  const loadMedicines = async () => {
    try {
      const data = await getMedicines(token);
      setMedicines(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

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
      <div className="bg-white rounded-xl shadow-md p-6 mt-6">
        <h2 className="text-xl font-bold mb-4">Medicine Tracker</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Medicine Tracker</h2>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      {medicines.length > 0 && (
        <p className="text-sm text-gray-600 mb-4">
          {missedCount === 0
            ? "All medicines taken today ✓"
            : `${missedCount} medicine${missedCount > 1 ? "s" : ""} pending today`}
        </p>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Medicine name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
          required
        />
        <input
          type="text"
          placeholder="Dosage (e.g. 500mg)"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          className="border rounded px-3 py-2 w-36"
          required
        />
        <input
          type="text"
          placeholder="Time (e.g. Morning)"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="border rounded px-3 py-2 w-36"
          required
        />
        <input
          type="number"
          placeholder="Days"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className="border rounded px-3 py-2 w-20"
          min="1"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      <div className="space-y-2">
        {medicines.length === 0 && (
          <p className="text-gray-400 text-sm">No medicines added yet.</p>
        )}
        {medicines.map((m) => (
          <div
            key={m.id}
            className={`flex justify-between items-center border rounded px-4 py-2 ${
              m.takenToday ? "bg-green-50" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={m.takenToday}
                onChange={() => handleToggle(m.id)}
                className="w-4 h-4"
              />
              <div>
                <p className="font-medium">{m.name}</p>
                <p className="text-xs text-gray-500">
                  {m.dosage} · {m.time} · {m.days} day{m.days > 1 ? "s" : ""} course
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(m.id)}
              className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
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