import { useNavigate } from "react-router-dom";
import Assistant from "../components/Assistant";
import Reminders from "../components/Reminders";
import Expenses from "../components/Expenses";
import Groceries from "../components/Groceries";
import Medicines from "../components/Medicines";
import Trips from "../components/Trips";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">Welcome, {user.name || "User"}</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm"
        >
          Logout
        </button>
      </div>

      <Assistant />
      <Reminders />
      <Expenses />
      <Groceries />
      <Medicines />
      <Trips />
    </div>
  );
}

export default Dashboard;