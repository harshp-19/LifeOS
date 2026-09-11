import { useEffect, useState, useCallback } from "react";
import Spinner from "./Spinner";
import { GroceryIcon } from "./Icons";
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

  const loadItems = useCallback(async () => {
    try {
      const data = await getGroceries(token);
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    const handler = () => loadItems();
    window.addEventListener("lifeos:data-updated", handler);
    return () => window.removeEventListener("lifeos:data-updated", handler);
  }, [loadItems]);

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
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100 mb-4">Grocery Planner</h2>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-200/80 dark:border-gray-700 p-6 mt-6">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs">
          <GroceryIcon className="w-4 h-4" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#14231F] dark:text-gray-100">Grocery Planner</h2>
      </div>

      {error && <p className="text-red-500 text-sm mb-3 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}

      {items.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-4 text-xs font-semibold text-[#6B7A76] dark:text-gray-300 bg-[#F5F7F6] dark:bg-gray-700 px-4 py-2.5 rounded-xl border border-gray-200/60 dark:border-gray-600">
          <span className="text-[#1F6F5C] dark:text-[#2D9179]">
            {purchasedCount} / {items.length} purchased
          </span>
          <span>·</span>
          <span className="text-[#D98C2B] dark:text-[#F4A340]">Estimated total: ₹{totalEstimated.toFixed(2)}</span>
        </div>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-6">
        <input
          type="text"
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent flex-1 min-w-[150px]"
          required
        />
        <input
          type="text"
          placeholder="Quantity (e.g. 2 kg)"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-40"
          required
        />
        <input
          type="number"
          placeholder="Est. cost"
          value={estimatedCost}
          onChange={(e) => setEstimatedCost(e.target.value)}
          className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-[#14231F] dark:text-gray-100 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent w-28"
        />
        <button
          type="submit"
          className="bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold px-5 py-2 rounded-xl text-sm transition-all shadow-xs cursor-pointer"
        >
          Add
        </button>
      </form>

      <div className="space-y-2.5">
        {items.length === 0 && (
          <p className="text-[#6B7A76] dark:text-gray-400 text-sm py-4 text-center border border-dashed dark:border-gray-700 rounded-xl">No items yet.</p>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex justify-between items-center border rounded-xl px-4 py-3 transition-all ${
              item.isPurchased ? "bg-gray-50/80 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 opacity-60" : "bg-white dark:bg-gray-800 border-gray-200/80 dark:border-gray-700 hover:border-[#1F6F5C]/30 dark:hover:border-[#2D9179]/60 shadow-2xs"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={item.isPurchased}
                onChange={() => handleToggle(item.id)}
                className="w-4 h-4 rounded text-[#1F6F5C] focus:ring-[#1F6F5C] accent-[#1F6F5C]"
              />
              <div>
                <p
                  className={`font-semibold text-sm text-[#14231F] dark:text-gray-100 ${
                    item.isPurchased ? "line-through text-[#6B7A76] dark:text-gray-500" : ""
                  }`}
                >
                  {item.name}
                </p>
                <p className="text-xs text-[#6B7A76] dark:text-gray-400 mt-0.5">
                  {item.quantity}
                  {item.estimatedCost > 0 && ` · ₹${item.estimatedCost.toFixed(2)}`}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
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

export default Groceries;