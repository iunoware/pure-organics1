import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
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
import { resolveImageUrl } from "../../utils/resolveImage";
import adminLoginBg from "../../assets/image/admin login.png";
import valamSeafoodLogo from "../../assets/image/valam seafood logo.jpeg";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { currentAdmin, loginAdmin, cmsData, settings } = useStore();

  const rawOrganicLogo = cmsData?.navbar?.logo || settings?.logoUrl || "";
  const organicLogo = rawOrganicLogo ? resolveImageUrl(rawOrganicLogo) : "";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, navigate straight to the user's portal dashboard
  if (currentAdmin) {
    const targetPath =
      currentAdmin.portal === "seafood" ? "/admin/seafood" : "/admin/organics";
    return <Navigate to={targetPath} replace />;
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
        const targetPath =
          result.portal === "seafood" ? "/admin/seafood" : "/admin/organics";
        navigate(targetPath, { replace: true });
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
    <div className="min-h-screen relative overflow-hidden text-[#070D09] flex items-center justify-center p-4 sm:p-6 font-sans select-none">
      {/* Merged Coconut Palms & Ocean Seafood Background Image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.02]"
        style={{ backgroundImage: `url(${adminLoginBg})` }}
      />

      {/* Subtle Scrim so the Frosted Card Stays Crisp Over Both Halves */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-slate-950/25 backdrop-blur-[2px] pointer-events-none"
      />

      {/* Main Frosted Glass Card */}
      <div className="relative z-10 w-full max-w-[440px] bg-white/88 backdrop-blur-xl border border-white/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35)] rounded-[2.5rem] p-8 sm:p-10 space-y-6 transition-all before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white before:to-transparent">
        {/* Dual Brand Logo Header: Valam Organic + Valam Seafood */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            {/* Valam Organic Logo */}
            <div className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-2xl bg-white/90 border border-emerald-900/10 shadow-xs transition-transform hover:scale-[1.03] duration-300">
              {organicLogo ? (
                <img
                  src={organicLogo}
                  alt="Valam Organic"
                  className="h-12 sm:h-14 w-auto max-w-[135px] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex items-center gap-1.5 px-1">
                  <ShieldCheck className="w-5 h-5 text-[#1D4708]" />
                  <span className="text-xs font-extrabold text-[#1D4708]">
                    Valam Organic
                  </span>
                </div>
              )}
            </div>

            <span className="text-xs font-bold text-stone-400 select-none">
              &amp;
            </span>

            {/* Valam Seafood Logo */}
            <div className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-2xl bg-white/90 border border-sky-900/10 shadow-xs transition-transform hover:scale-[1.03] duration-300">
              <img
                src={valamSeafoodLogo}
                alt="Valam Seafood"
                className="h-12 sm:h-14 w-auto max-w-[135px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>

          <div className="space-y-0.5">
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs text-stone-600 font-medium">
              Valam Organic &amp; Valam Seafood Operations Portal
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
                className="w-full pl-11 pr-4 py-3.5 bg-stone-50/80 border border-stone-200/90 rounded-2xl text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[var(--color-primary,#409715)] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all shadow-inner"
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
                className="w-full pl-11 pr-11 py-3.5 bg-stone-50/80 border border-stone-200/90 rounded-2xl text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[var(--color-primary,#409715)] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all shadow-inner"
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
          <p className="text-[11px] text-stone-500 flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck size={14} className="text-emerald-700" />
            <span>256-Bit SSL Encrypted Admin Portal</span>
          </p>
        </div>
      </div>
    </div>
  );
}
