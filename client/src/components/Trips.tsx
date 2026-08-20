import { useEffect, useState } from "react";
import Spinner from "./Spinner";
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

  const loadTrips = async () => {
    try {
      const data = await getTrips(token);
      setTrips(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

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
      <div className="bg-white rounded-xl shadow-md p-6 mt-6">
        <h2 className="text-xl font-bold mb-4">Travel Planner</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Travel Planner</h2>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      {/* Add trip form */}
      <form onSubmit={handleAddTrip} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
          required
        />
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="number"
          placeholder="Budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="border rounded px-3 py-2 w-28"
        />
        <input
          type="text"
          placeholder="Notes (tickets, hotel, etc.)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Trip
        </button>
      </form>

      {/* Trips list */}
      <div className="space-y-4">
        {trips.length === 0 && (
          <p className="text-gray-400 text-sm">No trips planned yet.</p>
        )}
        {trips.map((trip) => {
          const packedCount = trip.packingItems.filter((i) => i.isPacked).length;
          return (
            <div key={trip.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{trip.destination}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(trip.startDate).toLocaleDateString()} →{" "}
                    {new Date(trip.endDate).toLocaleDateString()}
                    {trip.budget > 0 && ` · Budget: ₹${trip.budget.toFixed(2)}`}
                  </p>
                  {trip.notes && (
                    <p className="text-sm text-gray-600 mt-1">{trip.notes}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteTrip(trip.id)}
                  className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
                >
                  Delete Trip
                </button>
              </div>

              {/* Packing checklist */}
              <div className="mt-3 border-t pt-3">
                <p className="text-sm font-medium mb-2">
                  Packing checklist ({packedCount}/{trip.packingItems.length})
                </p>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Add item"
                    value={newItemText[trip.id] || ""}
                    onChange={(e) =>
                      setNewItemText({ ...newItemText, [trip.id]: e.target.value })
                    }
                    className="border rounded px-2 py-1 text-sm flex-1"
                  />
                  <button
                    onClick={() => handleAddItem(trip.id)}
                    className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1">
                  {trip.packingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.isPacked}
                          onChange={() => handleToggleItem(item.id)}
                        />
                        <span className={item.isPacked ? "line-through text-gray-400" : ""}>
                          {item.name}
                        </span>
                      </label>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-xs text-red-600 hover:underline"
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