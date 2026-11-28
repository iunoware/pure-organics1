import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Smartphone,
  User,
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "../context/storecontext";

const API_BASE_URL =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      (typeof process !== "undefined" && process?.env?.REACT_APP_API_URL) ||
      "https://pure-organics1.onrender.com";

const sanitizeErrorMessage = (error, defaultMsg = "An error occurred") => {
  if (!error) return defaultMsg;
  if (Array.isArray(error)) return error.join(", ");
  if (typeof error === "object") {
    const extracted =
      error.response?.data?.message ||
      error.data?.message ||
      error.message ||
      defaultMsg;
    return Array.isArray(extracted) ? extracted.join(", ") : String(extracted);
  }
  const str = String(error).trim();
  if (str.length <= 1) return "Service temporarily unavailable. Please try again.";
  return str;
};

export default function PhoneAuthModal({ isOpen, onClose, onSuccess }) {
  const store = useStore() || {};
  const { sendCustomerOtp, verifyCustomerOtp, customerSession } = store;

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpValues, setOtpValues] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const otpInputsRef = useRef([]);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setFullName(customerSession?.full_name || "");
      setPhone(customerSession?.phone || "");
      setOtpValues(["", "", "", ""]);
      setErrorMsg("");
      setLoading(false);
      setResendCooldown(0);
    }
  }, [isOpen, customerSession]);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    if (cleanPhone.length !== 10) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      if (typeof sendCustomerOtp !== "function") {
        throw new Error("sendCustomerOtp handler is not defined in StoreContext");
      }

      const res = await sendCustomerOtp(cleanPhone);
      setLoading(false);

      if (res && (res.success || res.status === "success")) {
        setStep(2);
        setResendCooldown(30);
        setTimeout(() => {
          if (otpInputsRef.current[0]) {
            otpInputsRef.current[0].focus();
          }
        }, 120);
      } else {
        setErrorMsg(
          sanitizeErrorMessage(
            res?.message || res?.error,
            "Failed to send verification code. Please retry."
          )
        );
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(
        sanitizeErrorMessage(
          err,
          "Network error requesting verification code. Please check your connection."
        )
      );
    }
  };

  const handleOtpChange = (index, value) => {
    const char = value.slice(-1).replace(/\D/g, "");
    const updated = [...otpValues];
    updated[index] = char;
    setOtpValues(updated);

    if (char && index < 3) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    if (!pasteData) return;

    const updated = ["", "", "", ""];
    pasteData.split("").forEach((char, idx) => {
      updated[idx] = char;
    });
    setOtpValues(updated);

    const nextIndex = Math.min(pasteData.length, 3);
    otpInputsRef.current[nextIndex]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const enteredOtp = otpValues.join("");

    if (enteredOtp.length !== 4) {
      setErrorMsg("Please enter all 4 digits of your OTP.");
      return;
    }

    setLoading(true);
    try {
      if (typeof verifyCustomerOtp !== "function") {
        throw new Error("verifyCustomerOtp handler is not defined in StoreContext");
      }

      const res = await verifyCustomerOtp(cleanPhone, enteredOtp, fullName.trim());

      if (res && (res.success || res.status === "success")) {
        try {
          await fetch(`${API_BASE_URL}/api/customers/update-profile`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phone: cleanPhone,
              full_name: fullName.trim(),
            }),
          });
        } catch (syncErr) {
          console.warn("Profile sync notice:", syncErr);
        }

        setLoading(false);
        onClose();
        if (typeof onSuccess === "function") {
          onSuccess(res.customer || { phone: cleanPhone, full_name: fullName.trim() });
        }
      } else {
        setLoading(false);
        setErrorMsg(
          sanitizeErrorMessage(
            res?.message || res?.error,
            "Invalid or expired verification code."
          )
        );
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(
        sanitizeErrorMessage(
          err,
          "Failed to verify security code. Please try again."
        )
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 sm:p-6 bg-stone-900/50 backdrop-blur-xs font-sans">
      <div className="relative w-full max-w-md bg-white border border-stone-200/80 rounded-3xl shadow-2xl overflow-hidden text-stone-900 transition-all animate-in fade-in duration-200">
        
        {/* Top Green Brand Accent */}
        <div className="h-1.5 w-full bg-[#008000]" />

        <div className="p-6 sm:p-8 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#008000] uppercase bg-[#E7FFE4] px-2.5 py-0.5 rounded-full border border-[#CAFFC4]">
                <ShieldCheck size={13} />
                Valam Verified Account
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight pt-1">
                {step === 1 ? "Sign In or Register" : "Verify Security Code"}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 -mr-1 text-stone-400 hover:text-stone-800 rounded-xl hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <p className="text-xs text-stone-500 leading-relaxed font-medium">
            {step === 1
              ? "Password-free instant access. Enter your details to track orders, save addresses, and speed through checkout."
              : `We sent a 4-digit code via SMS to +91 ${phone.replace(/\D/g, "").slice(-10)}.`}
          </p>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-rose-600" />
              <span className="leading-tight">{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Full Name & Mobile */}
          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Selva Bharathi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 text-xs font-semibold placeholder:text-stone-400 focus:bg-white focus:border-[#008000] focus:outline-hidden transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-600 font-mono font-bold text-xs">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-14 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 text-xs font-mono font-bold placeholder:text-stone-400 focus:bg-white focus:border-[#008000] focus:outline-hidden transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 bg-[#008000] hover:bg-[#076D08] text-white font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-[#008000]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>

              <div className="pt-1 flex flex-col items-center justify-center gap-1 text-[11px] text-stone-400 font-medium text-center">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#008000]" />
                  <span>Zero spam • 100% password-free authentication</span>
                </div>
                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  🧪 Test Mode: Instant access with OTP 1234
                </span>
              </div>
            </form>
          ) : (
            /* STEP 2: 4-Digit OTP Boxes */
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              {/* Test Mode Quick Fill Helper */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-xs shadow-xs">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="text-sm">🧪</span>
                  <span>Test OTP: <strong className="font-mono text-emerald-800">1234</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpValues(["1", "2", "3", "4"]);
                    setTimeout(() => otpInputsRef.current[3]?.focus(), 50);
                  }}
                  className="px-2.5 py-1 bg-[#008000] hover:bg-[#076D08] text-white font-bold text-[11px] rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Auto-Fill 1234
                </button>
              </div>

              <div className="flex justify-center gap-3 py-1">
                {otpValues.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputsRef.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="w-13 h-14 text-center text-xl font-mono font-black bg-stone-50 border-2 border-stone-200 rounded-2xl focus:bg-white focus:border-[#008000] focus:outline-hidden transition-all"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="font-bold text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                >
                  ← Change Number
                </button>

                {resendCooldown > 0 ? (
                  <span className="text-stone-400 font-mono font-medium">
                    Resend in {resendCooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="font-bold text-[#008000] hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otpValues.join("").length !== 4}
                className="w-full py-3.5 bg-[#008000] hover:bg-[#076D08] text-white font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-[#008000]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Continue</span>
                    <CheckCircle2 size={16} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
