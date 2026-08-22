import { Link } from "react-router-dom";
import {
  ReminderIcon,
  ExpenseIcon,
  GroceryIcon,
  MedicineIcon,
  TripIcon,
  AssistantIcon,
} from "../components/Icons";

const features = [
  {
    Icon: ReminderIcon,
    title: "Reminders",
    desc: "Never miss a bill, birthday, or deadline again.",
    accent: "bg-[#EBF4F2] text-[#1F6F5C]",
  },
  {
    Icon: ExpenseIcon,
    title: "Expense Tracker",
    desc: "Track income, expenses, and budgets with visual charts.",
    accent: "bg-[#FEF7ED] text-[#D98C2B]",
  },
  {
    Icon: GroceryIcon,
    title: "Grocery Planner",
    desc: "Plan your shopping list and estimate costs.",
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    Icon: MedicineIcon,
    title: "Medicine Tracker",
    desc: "Stay on top of dosages and daily schedules.",
    accent: "bg-rose-50 text-rose-600",
  },
  {
    Icon: TripIcon,
    title: "Travel Planner",
    desc: "Organize trips and packing checklists in one place.",
    accent: "bg-cyan-50 text-cyan-600",
  },
  {
    Icon: AssistantIcon,
    title: "AI Assistant",
    desc: "Ask questions about your life, get real answers.",
    accent: "bg-indigo-50 text-indigo-600",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#14231F] font-sans">
      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-5 max-w-6xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold font-display text-[#1F6F5C]">
          <span className="bg-[#1F6F5C] text-[#F4A340] w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-lg shadow-md">
            L
          </span>
          LifeOS
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-[#14231F] hover:text-[#1F6F5C] font-semibold text-sm transition-colors"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 bg-[#1F6F5C] hover:bg-[#164F41] text-white rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto text-center px-6 pt-16 pb-20">
        <span className="inline-block px-3.5 py-1 bg-[#EBF4F2] text-[#1F6F5C] text-xs font-semibold tracking-wider uppercase rounded-full mb-6 border border-[#1F6F5C]/20 shadow-2xs">
          Your All-In-One Personal Operating System
        </span>
        <h1 className="text-4xl sm:text-6xl font-bold font-display text-[#14231F] mb-6 leading-tight">
          One dashboard for your <span className="text-[#1F6F5C]">entire life.</span>
        </h1>
        <p className="text-lg sm:text-xl text-[#6B7A76] mb-10 max-w-2xl mx-auto leading-relaxed">
          Reminders, expenses, groceries, medicines, and travel — all seamlessly unified,
          with an AI assistant tuned to your personal data.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-[#1F6F5C] hover:bg-[#164F41] text-white rounded-xl font-semibold text-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Start for free
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-white border border-gray-200 hover:border-[#1F6F5C] text-[#14231F] rounded-xl font-semibold text-lg transition-all shadow-xs cursor-pointer"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Features grid */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-2xl sm:text-3xl font-bold font-display text-center text-[#14231F] mb-12">
          Everything you need to run your life smoothly
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white rounded-2xl p-6 shadow-xs border border-gray-200/80 hover:border-[#1F6F5C]/40 hover:shadow-md transition-all group cursor-default"
            >
              <div
                className={`w-12 h-12 rounded-xl ${f.accent} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-2xs`}
              >
                <f.Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold font-display text-xl mb-2 text-[#14231F]">{f.title}</h3>
              <p className="text-[#6B7A76] text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200/80 bg-white py-8 text-center text-sm text-[#6B7A76]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-display font-bold text-[#1F6F5C]">
            <span className="bg-[#1F6F5C] text-[#F4A340] w-6 h-6 rounded flex items-center justify-center text-xs">L</span>
            LifeOS
          </div>
          <div>LifeOS &copy; {new Date().getFullYear()} · Personal Operations Platform</div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;