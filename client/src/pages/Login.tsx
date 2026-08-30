import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../lib/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await loginUser(email, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F5F7F6] dark:bg-gray-900">
      {/* Left side: Hero branding panel */}
      <div className="md:w-1/2 bg-[#1F6F5C] text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-16 -left-16 w-64 h-64 bg-[#164F41] rounded-full filter blur-2xl opacity-60 pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-[#F4A340] rounded-full filter blur-3xl opacity-20 pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold font-display tracking-wide text-white">
            <span className="bg-[#F4A340] text-[#14231F] w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-lg shadow-md">
              L
            </span>
            LifeOS
          </Link>
        </div>

        <div className="relative z-10 my-auto py-12">
          <span className="inline-block px-3 py-1 bg-[#164F41] text-[#F4A340] text-xs font-semibold tracking-wider uppercase rounded-full mb-4 border border-[#F4A340]/30">
            Personal Operations Center
          </span>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-tight mb-4 text-white">
            Welcome back to your central hub.
          </h1>
          <p className="text-[#EBF4F2] text-base md:text-lg max-w-md">
            Manage your reminders, expenses, groceries, medications, and trips — backed by an AI assistant tuned to your life.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#EBF4F2]/70 border-t border-white/10 pt-4">
          LifeOS &copy; {new Date().getFullYear()} · Seamless personal management
        </div>
      </div>

      {/* Right side: Form card */}
      <div className="md:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 md:p-10 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
          <h2 className="text-2xl md:text-3xl font-bold font-display text-[#14231F] dark:text-gray-100 mb-2">
            Sign In
          </h2>
          <p className="text-sm text-[#6B7A76] dark:text-gray-400 mb-6">
            Enter your credentials to access your dashboard.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#14231F] dark:text-gray-200 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-[#14231F] dark:text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14231F] dark:text-gray-200 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-[#14231F] dark:text-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F5C] focus:border-transparent transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#1F6F5C] hover:bg-[#164F41] text-white font-semibold py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-sm mt-2 cursor-pointer"
            >
              Sign In to LifeOS
            </button>
          </form>

          <p className="text-sm text-center text-[#6B7A76] dark:text-gray-400 mt-6">
            Don't have an account yet?{" "}
            <Link to="/register" className="text-[#1F6F5C] dark:text-[#2D9179] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;