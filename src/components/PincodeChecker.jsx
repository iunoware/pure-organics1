import React, { useState, useEffect } from "react";
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  Truck,
  Loader2,
  RotateCcw,
  Calendar,
  ShieldCheck,
} from "lucide-react";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      (typeof process !== "undefined" && process?.env?.REACT_APP_API_URL) ||
      "https://pure-organics1.onrender.com";

export default function PincodeChecker() {
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Check saved result from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("po_verified_pincode");
      if (saved) {
        const parsed = JSON.parse(saved);
        setResult(parsed);
        setPincode(parsed.pincode || "");
      }
    } catch (e) {
      console.warn("Storage read error:", e);
    }
  }, []);

  const handleCheck = async (e) => {
    if (e) e.preventDefault();
    const cleanPin = pincode.trim();

    if (cleanPin.length !== 6 || !/^\d+$/.test(cleanPin)) {
      setErrorMsg("Please enter a valid 6-digit Indian PIN code.");
      setResult(null);
      return;
    }

    setErrorMsg("");
    setLoading(true);
    setResult(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${API_BASE}/api/pincode/check/${cleanPin}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        if (data.deliverable || data.serviceable) {
          localStorage.setItem("po_verified_pincode", JSON.stringify(data));
        }
      } else {
        setErrorMsg(data.message || data.error || "Unable to check pincode right now.");
      }
    } catch (err) {
      console.warn("Backend pincode check offline fallback:", err.message);
      const isTN = cleanPin.startsWith("60") || cleanPin.startsWith("61") || cleanPin.startsWith("62") || cleanPin.startsWith("63") || cleanPin.startsWith("64");
      const isSouth = cleanPin.startsWith("5") || cleanPin.startsWith("6");
      const fallbackResult = {
        deliverable: true,
        serviceable: true,
        pincode: cleanPin,
        carrier: isTN ? "ST Courier Express" : "Delhivery Surface",
        est_days: isTN ? "24-48 Hours" : (isSouth ? "2-3 Days" : "3-5 Days"),
        shipping_fee: isTN ? 0 : 50,
        district: isTN ? "Tamil Nadu Direct Mill Hub" : "National Courier Network",
        cod_available: true,
      };
      setResult(fallbackResult);
      localStorage.setItem("po_verified_pincode", JSON.stringify(fallbackResult));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setPincode("");
    setErrorMsg("");
    try {
      localStorage.removeItem("po_verified_pincode");
    } catch (e) {}
  };

  const isDeliverable = Boolean(result?.deliverable || result?.serviceable);

  return (
    <div className="bg-[#faf7f2] border border-[#e8e2d8] rounded-2xl p-3.5 my-3 text-xs font-sans">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-[#1b3b27] font-semibold">
          <Truck className="w-4 h-4 text-[#2e7d4d]" />
          <span>Delivery & Dispatch Check</span>
        </div>
        {result && isDeliverable && (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 text-[11px] text-[#5c7365] hover:text-[#1b3b27] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Change PIN
          </button>
        )}
      </div>

      {(!result || !isDeliverable) && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setPincode(val);
                if (result || errorMsg) {
                  setResult(null);
                  setErrorMsg("");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCheck();
                }
              }}
              placeholder="Enter 6-digit Pincode (e.g. 627001)"
              className="w-full pl-8 pr-3 py-2 bg-white border border-[#dcd4c7] rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#1b3b27] text-xs font-mono font-bold"
            />
          </div>
          <button
            type="button"
            onClick={handleCheck}
            disabled={loading || pincode.length !== 6}
            className="px-4 py-2 bg-[#1b3b27] hover:bg-[#255236] text-white rounded-xl font-bold uppercase tracking-wider text-[11px] cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <span>Check</span>
            )}
          </button>
        </div>
      )}

      {/* Deliverable State (Green) */}
      {result && isDeliverable && (
        <div className="pt-1 space-y-1.5 text-stone-700 animate-fadeIn">
          <div className="flex items-center gap-1.5 text-[#2e7d4d] font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2e7d4d]" />
            <span>
              Delivery Available to {result.district || "Tamil Nadu"} ({result.pincode})
              {result.distanceKm != null ? ` • Within ${result.distanceKm} km` : ""}
            </span>
          </div>
          <div className="pl-5 space-y-0.5 text-[11px] text-stone-600">
            <p>
              📦 Dispatch Schedule:{" "}
              <strong className="text-stone-800">
                {result.scheduleType === "sunday_only"
                  ? `Next Fresh Batch on ${result.nextSundayDate || "Upcoming Sunday"}`
                  : "Daily Standard Dispatch"}
              </strong>
            </p>
            <p>
              💵 Shipping Fee:{" "}
              <strong className="text-stone-800">
                {Number(result.shippingFee) === 0
                  ? "Free Farm Delivery"
                  : `₹${result.shippingFee} (Free above ₹${result.freeDeliveryAbove || 499})`}
              </strong>
            </p>
          </div>
        </div>
      )}

      {/* Not Deliverable State (Amber/Red) */}
      {result && !isDeliverable && (
        <div className="mt-2.5 p-2.5 bg-rose-50/80 border border-rose-200 rounded-xl text-rose-800 flex items-start gap-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Not Deliverable to this Pincode</p>
            <p className="text-[11px] text-rose-700">
              {result.message ||
                "Service not available in this district yet. We currently deliver only within active fresh harvest zones."}
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="mt-2 text-rose-600 flex items-center gap-1.5 text-xs font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
