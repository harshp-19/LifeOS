import { useEffect, useState, useCallback } from "react";
import Spinner from "./Spinner";
import { TripIcon } from "./Icons";
import {
  getTrips,
  createTrip,
  deleteTrip,
  addPackingItem,
  togglePackingItem,
  deletePackingItem,
} from "../lib/api";

interface PackingItem {
  id: string;
  name: string;
  isPacked: boolean;
}

interface Trip {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  notes: string | null;
  packingItems: PackingItem[];
}

function Trips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [newItemText, setNewItemText] = useState<Record<string, string>>({});

  const token = localStorage.getItem("token") || "";

  const loadTrips = useCallback(async () => {
    try {
      const data = await getTrips(token);
      setTrips(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  useEffect(() => {
    const handler = () => loadTrips();
    window.addEventListener("lifeos:data-updated", handler);
    return () => window.removeEventListener("lifeos:data-updated", handler);
  }, [loadTrips]);

  const handleAddTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createTrip(token, { destination, startDate, endDate, budget, notes });
      setDestination("");
      setStartDate("");
      setEndDate("");
      setBudget("");
      setNotes("");
      loadTrips();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    await deleteTrip(token, id);
    loadTrips();
  };

  const handleAddItem = async (tripId: string) => {
    const name = newItemText[tripId];
    if (!name) return;
    await addPackingItem(token, tripId, name);
    setNewItemText({ ...newItemText, [tripId]: "" });
    loadTrips();
  };

  const handleToggleItem = async (itemId: string) => {
    await togglePackingItem(token, itemId);
    loadTrips();
  };

  const handleDeleteItem = async (itemId: string) => {
    await deletePackingItem(token, itemId);
    loadTrips();
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100 mb-4">Travel Planner</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shadow-2xs">
          <TripIcon className="w-4 h-4" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">Travel Planner</h2>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}

      {/* Add trip form */}
      <form onSubmit={handleAddTrip} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
          required
        />
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
          required
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent"
          required
        />
        <input
          type="number"
          placeholder="Budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-28"
        />
        <input
          type="text"
          placeholder="Notes (tickets, hotel, etc.)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
        />
        <button
          type="submit"
          className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
        >
          Add Trip
        </button>
      </form>

      {/* Trips list */}
      <div className="space-y-4">
        {trips.length === 0 && (
          <p className="text-[#6B7A76] dark:text-gray-400 text-sm py-4 text-center border border-dashed dark:border-gray-700 rounded-xl">No trips planned yet.</p>
        )}
        {trips.map((trip) => {
          const packedCount = trip.packingItems.filter((i) => i.isPacked).length;
          return (
            <div key={trip.id} className="border border-gray-200/80 dark:border-gray-700 rounded-2xl p-5 bg-white dark:bg-gray-800 shadow-2xs hover:border-[#1F6F5C]/30 dark:hover:border-[#2D9179]/60 transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold font-display text-lg text-[#14231F] dark:text-gray-100">{trip.destination}</h3>
                  <p className="text-xs text-[#6B7A76] dark:text-gray-400 mt-0.5">
                    {new Date(trip.startDate).toLocaleDateString()} →{" "}
                    {new Date(trip.endDate).toLocaleDateString()}
                    {trip.budget > 0 && ` · Budget: ₹${trip.budget.toFixed(2)}`}
                  </p>
                  {trip.notes && (
                    <p className="text-sm text-[#14231F] dark:text-gray-200 mt-2 bg-[#F5F7F6] dark:bg-gray-700 px-3 py-1.5 rounded-lg inline-block border border-gray-200/60 dark:border-gray-600">{trip.notes}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteTrip(trip.id)}
                  className="text-xs bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                >
                  Delete Trip
                </button>
              </div>

              {/* Packing checklist */}
              <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1F6F5C] dark:text-[#2D9179] mb-2">
                  Packing checklist ({packedCount}/{trip.packingItems.length})
                </p>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Add item"
                    value={newItemText[trip.id] || ""}
                    onChange={(e) =>
                      setNewItemText({ ...newItemText, [trip.id]: e.target.value })
                    }
                    className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3 py-1.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-[#1F6F5C]"
                  />
                  <button
                    onClick={() => handleAddItem(trip.id)}
                    className="text-xs bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-4 py-1.5 rounded-xl transition-all cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {trip.packingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm py-1 border-b border-gray-50 dark:border-gray-700 last:border-0"
                    >
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isPacked}
                          onChange={() => handleToggleItem(item.id)}
                          className="w-4 h-4 rounded text-[#1F6F5C] focus:ring-[#1F6F5C] accent-[#1F6F5C]"
                        />
                        <span className={item.isPacked ? "line-through text-[#6B7A76] dark:text-gray-500" : "text-[#14231F] dark:text-gray-100 font-medium"}>
                          {item.name}
                        </span>
                      </label>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Trips;