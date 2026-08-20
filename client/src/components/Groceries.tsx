import { useEffect, useState } from "react";
import Spinner from "./Spinner";
import {
  getGroceries,
  createGroceryItem,
  toggleGroceryItem,
  deleteGroceryItem,
} from "../lib/api";

interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  estimatedCost: number;
  isPurchased: boolean;
}

function Groceries() {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token") || "";

  const loadItems = async () => {
    try {
      const data = await getGroceries(token);
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createGroceryItem(token, {
        name,
        quantity,
        estimatedCost: estimatedCost || 0,
      });
      setName("");
      setQuantity("");
      setEstimatedCost("");
      loadItems();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggle = async (id: string) => {
    await toggleGroceryItem(token, id);
    loadItems();
  };

  const handleDelete = async (id: string) => {
    await deleteGroceryItem(token, id);
    loadItems();
  };

  const totalEstimated = items.reduce((sum, i) => sum + i.estimatedCost, 0);
  const purchasedCount = items.filter((i) => i.isPurchased).length;

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 mt-6">
        <h2 className="text-xl font-bold mb-4">Grocery Planner</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Grocery Planner</h2>

      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

      {items.length > 0 && (
        <div className="flex gap-4 mb-4 text-sm text-gray-600">
          <span>
            {purchasedCount} / {items.length} purchased
          </span>
          <span>Estimated total: ₹{totalEstimated.toFixed(2)}</span>
        </div>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-3 py-2 flex-1 min-w-[150px]"
          required
        />
        <input
          type="text"
          placeholder="Quantity (e.g. 2 kg)"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="border rounded px-3 py-2 w-40"
          required
        />
        <input
          type="number"
          placeholder="Est. cost"
          value={estimatedCost}
          onChange={(e) => setEstimatedCost(e.target.value)}
          className="border rounded px-3 py-2 w-28"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      <div className="space-y-2">
        {items.length === 0 && (
          <p className="text-gray-400 text-sm">No items yet.</p>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex justify-between items-center border rounded px-4 py-2 ${
              item.isPurchased ? "bg-gray-50 opacity-60" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={item.isPurchased}
                onChange={() => handleToggle(item.id)}
                className="w-4 h-4"
              />
              <div>
                <p
                  className={`font-medium ${
                    item.isPurchased ? "line-through" : ""
                  }`}
                >
                  {item.name}
                </p>
                <p className="text-xs text-gray-500">
                  {item.quantity}
                  {item.estimatedCost > 0 && ` · ₹${item.estimatedCost.toFixed(2)}`}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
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

export default Groceries;