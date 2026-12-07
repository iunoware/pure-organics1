import React, { useState } from "react";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "../../context/storecontext";
import AdminDashboard from "./Admindashboard";
import { resolveImageUrl } from "../../utils/resolveImage";

export default function AdminLogin() {
  const { currentAdmin, loginAdmin, logoutAdmin, cmsData, settings } = useStore();
  const rawLogo = cmsData?.navbar?.logo || settings?.logoUrl || "";
  const logo = rawLogo ? resolveImageUrl(rawLogo) : "";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, navigate straight to Dashboard
  if (currentAdmin) {
    return (
      <AdminDashboard
        onLogout={() => {
          logoutAdmin();
        }}
      />
    );
  }

  const handleLogin = async (e) => {
    if (e) e.preventDefault();

    if (!username.trim() || !password) {
      setErrorMsg("Please enter both username and password.");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const result = await loginAdmin(username.trim(), password);

      if (result && result.success) {
        setLoading(false);
        return;
      }

      setErrorMsg(
        result?.message ||
          "Invalid credentials. Please verify your username and password.",
      );
      setLoading(false);
    } catch (err) {
      console.error("Admin login error:", err);
      setErrorMsg("Unable to reach the authentication service.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#F4F8F4] via-[#ECF5EC] to-[#F4F8F4] text-[#070D09] flex items-center justify-center p-4 sm:p-6 font-sans select-none">
      {/* Soft Ambient Sage & Pistachio Glow Orbs */}
      <div className="absolute -top-36 -left-36 w-96 h-96 bg-emerald-200/45 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-36 -right-36 w-96 h-96 bg-emerald-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-emerald-300/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Frosted Glass Card */}
      <div className="relative z-10 w-full max-w-[440px] bg-white/85 backdrop-blur-xl border border-white/90 shadow-[0_25px_60px_-15px_rgba(20,60,30,0.08)] rounded-[2.5rem] p-8 sm:p-10 space-y-6 transition-all before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white before:to-transparent">
        {/* Big Brand Logo Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 sm:p-4 rounded-3xl bg-white/80 border border-white/90 shadow-2xs backdrop-blur-md mx-auto transition-transform hover:scale-[1.02] duration-300">
            {logo ? (
              <img
                src={logo}
                alt="Valam"
                className="h-16 sm:h-20 w-auto max-w-[240px] object-contain mix-blend-multiply transition-transform hover:scale-105 duration-300 drop-shadow-xs"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#409715] to-emerald-950 flex items-center justify-center text-white shadow-md">
                <ShieldCheck className="w-7 h-7 text-emerald-300" />
              </div>
            )}
          </div>
          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs text-stone-500 font-medium">
              Store Operations & Governance Portal
            </p>
          </div>
        </div>

        {/* Error Alert Display */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="leading-snug">{errorMsg}</span>
          </div>
        )}

        {/* Clean Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-950/80 pl-1">
              Username
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="Enter username"
                className="w-full pl-11 pr-4 py-3.5 bg-stone-50/70 border border-stone-200/90 rounded-2xl text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[var(--color-primary,#409715)] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all shadow-inner"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-950/80 pl-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3.5 bg-stone-50/70 border border-stone-200/90 rounded-2xl text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[var(--color-primary,#409715)] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-800 p-1 transition-colors cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Deep Forest Green Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-2 bg-[var(--color-primary-dark,#1D4708)] hover:bg-[var(--color-primary,#409715)] text-white font-bold text-xs uppercase tracking-wider rounded-2xl shadow-md transition-all active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin text-white" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Security Badge Footer */}
        <div className="pt-2 text-center">
          <p className="text-[11px] text-stone-400 flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck size={14} className="text-emerald-700" />
            <span>256-Bit SSL Encrypted Admin Portal</span>
          </p>
        </div>
      </div>
    </div>
  );
}
