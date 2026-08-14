import { Link } from "react-router-dom";

const features = [
  { icon: "⏰", title: "Reminders", desc: "Never miss a bill, birthday, or deadline again." },
  { icon: "💰", title: "Expense Tracker", desc: "Track income, expenses, and budgets with visual charts." },
  { icon: "🛒", title: "Grocery Planner", desc: "Plan your shopping list and estimate costs." },
  { icon: "💊", title: "Medicine Tracker", desc: "Stay on top of dosages and daily schedules." },
  { icon: "✈️", title: "Travel Planner", desc: "Organize trips and packing checklists in one place." },
  { icon: "🤖", title: "AI Assistant", desc: "Ask questions about your life, get real answers." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Nav */}
      <nav className="flex justify-between items-center px-4 sm:px-6 py-4 max-w-6xl mx-auto">
        <span className="text-xl font-bold text-blue-600">LifeOS</span>
        <div className="flex gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-blue-600 font-medium hover:underline"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto text-center px-6 pt-16 pb-20">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          One dashboard for your entire life.
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Reminders, expenses, groceries, medicines, and travel — all in one place,
          with an AI assistant that actually knows your data.
        </p>
        <Link
          to="/register"
          className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg font-medium text-lg hover:bg-blue-700"
        >
          Start for free
        </Link>
      </div>

      {/* Features grid */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-lg mb-1">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-400 pb-8">
        LifeOS — built as a full-stack learning project.
      </footer>
    </div>
  );
}

export default Landing;