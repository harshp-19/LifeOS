import { useNavigate, Link } from "react-router-dom";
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
    <div className="min-h-screen bg-[#F5F7F6] text-[#14231F]">
      {/* App Shell Header */}
      <header className="bg-white border-b border-gray-200/80 shadow-xs sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold font-display text-[#1F6F5C]">
              <span className="bg-[#1F6F5C] text-[#F4A340] w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-base shadow-xs">
                L
              </span>
              LifeOS
            </Link>
            <span className="hidden sm:inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EBF4F2] text-[#1F6F5C] border border-[#1F6F5C]/20">
              Dashboard
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="flex items-center gap-2.5 bg-[#F5F7F6] px-3 py-1.5 rounded-full border border-gray-200/60 text-sm">
              <span className="w-7 h-7 rounded-full bg-[#1F6F5C] text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                {(user.name || "U")[0]}
              </span>
              <span className="font-medium text-[#14231F] text-sm">
                {user.name || "User"}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-[#14231F] hover:bg-[#1F6F5C] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <Assistant />
        <Reminders />
        <Expenses />
        <Groceries />
        <Medicines />
        <Trips />
      </main>
    </div>
  );
}

export default Dashboard;