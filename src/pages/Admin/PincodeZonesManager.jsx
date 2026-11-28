import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  Save,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  MapPin,
  Compass,
  Trash2,
  Plus,
  RefreshCw,
  Calendar,
  Truck,
  ShieldCheck,
  Check,
  Sliders,
  SlidersHorizontal,
  Edit3,
  X,
  Sparkles,
  ChevronRight,
  Layers,
  ArrowRight,
} from "lucide-react";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      (typeof process !== "undefined" && process?.env?.REACT_APP_API_URL) ||
      "https://pure-organics1.onrender.com";

export default function PincodeZonesManager({ showToast = () => {} }) {
  // -------------------------------------------------------------
  // STATE: 38 DISTRICT DELIVERY ZONES
  // -------------------------------------------------------------
  const [zones, setZones] = useState([]);
  const [initialZones, setInitialZones] = useState([]);
  const [loadingZones, setLoadingZones] = useState(true);
  const [savingZones, setSavingZones] = useState(false);

  // Search & Filter Controls
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'active' | 'inactive'

  // Global Default Rule Preset State (Top Quick-Bar)
  const [globalDefaults, setGlobalDefaults] = useState({
    radius: 30,
    shippingFee: 50,
    freeDeliveryAbove: 499,
    scheduleType: "sunday_only",
  });
  const [showGlobalBar, setShowGlobalBar] = useState(false);

  // Slide-Over Drawer Edit State
  const [editingDistrictId, setEditingDistrictId] = useState(null);

  // Manual Overrides State
  const [overrides, setOverrides] = useState([]);
  const [newOverride, setNewOverride] = useState({
    pincode: "",
    status: "allow",
    reason: "",
  });
  const [submittingOverride, setSubmittingOverride] = useState(false);

  // Live Pincode Simulator State
  const [testPin, setTestPin] = useState("");
  const [testResult, setTestResult] = useState(null);
  const [testingPin, setTestingPin] = useState(false);

  // -------------------------------------------------------------
  // FETCH DATA FROM SERVER
  // -------------------------------------------------------------
  const loadDeliveryData = async () => {
    setLoadingZones(true);
    try {
      // 1. Fetch 38 District Zones
      const zonesRes = await fetch(`${API_BASE}/api/admin/delivery-zones`);
      if (zonesRes.ok) {
        const data = await zonesRes.json();
        if (Array.isArray(data)) {
          setZones(data);
          setInitialZones(JSON.parse(JSON.stringify(data)));
        }
      }

      // 2. Fetch Overrides
      const ovRes = await fetch(`${API_BASE}/api/admin/pincode-overrides`);
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        if (Array.isArray(ovData)) setOverrides(ovData);
      }
    } catch (err) {
      console.warn("Error loading delivery data:", err);
      showToast("Unable to load delivery zones. Please check server connection.");
    } finally {
      setLoadingZones(false);
    }
  };

  useEffect(() => {
    loadDeliveryData();
  }, []);

  // -------------------------------------------------------------
  // DIRTY STATE DETECTION
  // -------------------------------------------------------------
  const dirtyCount = useMemo(() => {
    if (!initialZones.length || !zones.length) return 0;
    let count = 0;
    zones.forEach((z) => {
      const orig = initialZones.find((item) => item.id === z.id);
      if (!orig) return;
      if (
        Boolean(z.is_active) !== Boolean(orig.is_active) ||
        String(z.hub_pincode) !== String(orig.hub_pincode) ||
        Number(z.max_radius_km) !== Number(orig.max_radius_km) ||
        Number(z.shipping_fee) !== Number(orig.shipping_fee) ||
        Number(z.free_delivery_above) !== Number(orig.free_delivery_above) ||
        z.schedule_type !== orig.schedule_type
      ) {
        count++;
      }
    });
    return count;
  }, [zones, initialZones]);

  // -------------------------------------------------------------
  // DISTRICT UPDATE HANDLERS
  // -------------------------------------------------------------
  const handleToggleDistrict = (id) => {
    setZones((prev) =>
      prev.map((z) =>
        z.id === id ? { ...z, is_active: z.is_active ? 0 : 1 } : z
      )
    );
  };

  const handleFieldChange = (id, field, value) => {
    setZones((prev) =>
      prev.map((z) => (z.id === id ? { ...z, [field]: value } : z))
    );
  };

  // Apply Global Defaults to All Districts (or All Inactive)
  const handleApplyDefaultsToAll = (onlyInactive = false) => {
    setZones((prev) =>
      prev.map((z) => {
        if (onlyInactive && z.is_active) return z;
        return {
          ...z,
          max_radius_km: Number(globalDefaults.radius),
          shipping_fee: Number(globalDefaults.shippingFee),
          free_delivery_above: Number(globalDefaults.freeDeliveryAbove),
          schedule_type: globalDefaults.scheduleType,
        };
      })
    );
    showToast(
      onlyInactive
        ? "Applied standard defaults to inactive districts!"
        : "Applied standard defaults to all 38 districts!"
    );
  };

  // -------------------------------------------------------------
  // BULK SAVE TO DATABASE
  // -------------------------------------------------------------
  const handleSaveAllChanges = async () => {
    setSavingZones(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/delivery-zones/bulk`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zones }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.zones) {
          setZones(data.zones);
          setInitialZones(JSON.parse(JSON.stringify(data.zones)));
        } else {
          setInitialZones(JSON.parse(JSON.stringify(zones)));
        }
        showToast("Tamil Nadu delivery zones saved successfully!");
      } else {
        showToast("Failed to save delivery zones. Please retry.");
      }
    } catch (err) {
      console.error("Save zones error:", err);
      showToast("Network error saving delivery zones.");
    } finally {
      setSavingZones(false);
    }
  };

  // -------------------------------------------------------------
  // MANUAL OVERRIDES HANDLERS
  // -------------------------------------------------------------
  const handleAddOverride = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(newOverride.pincode.trim())) {
      showToast("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    setSubmittingOverride(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/pincode-overrides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOverride),
      });

      if (res.ok) {
        showToast(`Pincode ${newOverride.pincode} override saved!`);
        setNewOverride({ pincode: "", status: "allow", reason: "" });
        loadDeliveryData();
      } else {
        showToast("Failed to save override rule.");
      }
    } catch (err) {
      showToast("Error adding override rule.");
    } finally {
      setSubmittingOverride(false);
    }
  };

  const handleDeleteOverride = async (pincode) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/pincode-overrides/${pincode}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Override for ${pincode} removed.`);
        loadDeliveryData();
      }
    } catch (e) {
      showToast("Error deleting override.");
    }
  };

  // -------------------------------------------------------------
  // LIVE PINCODE SIMULATOR
  // -------------------------------------------------------------
  const handleTestPincode = async (e) => {
    e.preventDefault();
    const pin = testPin.trim();
    if (!pin) return;

    setTestingPin(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/pincode/check/${pin}`);
      const data = await res.json();
      setTestResult(data);
    } catch (err) {
      setTestResult({
        deliverable: false,
        message: "Failed to connect to backend server.",
      });
    } finally {
      setTestingPin(false);
    }
  };

  // -------------------------------------------------------------
  // FILTERED DISTRICTS LIST
  // -------------------------------------------------------------
  const activeCount = useMemo(() => zones.filter((z) => z.is_active).length, [zones]);
  const inactiveCount = zones.length - activeCount;

  const filteredDistricts = useMemo(() => {
    return zones.filter((z) => {
      if (filterStatus === "active" && !z.is_active) return false;
      if (filterStatus === "inactive" && z.is_active) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = z.district_name?.toLowerCase().includes(q);
        const matchesTamil = z.tamil_name?.toLowerCase().includes(q);
        const matchesPin = z.hub_pincode?.includes(q);
        return matchesName || matchesTamil || matchesPin;
      }
      return true;
    });
  }, [zones, filterStatus, searchQuery]);

  // Active district being edited in drawer
  const activeEditingDistrict = useMemo(() => {
    if (!editingDistrictId) return null;
    return zones.find((z) => z.id === editingDistrictId) || null;
  }, [zones, editingDistrictId]);

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------- */}
      {/* 1. TOP HEADER & BULK SAVE CONTROLS */}
      {/* ------------------------------------------------------- */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center font-bold shadow-xs">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-stone-900 tracking-tight">
                    Tamil Nadu 38-District Delivery & Geo-Fencing
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]">
                    38 Districts Synchronized
                  </span>
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  Toggle delivery ON/OFF, set central hub PINs, coverage radius, and fees with instant store sync.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowGlobalBar(!showGlobalBar)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
                showGlobalBar
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showGlobalBar ? "Hide Default Presets" : "Standard Default Rule"}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAllChanges}
              disabled={savingZones}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                dirtyCount > 0
                  ? "bg-[#008000] hover:bg-[#076D08] text-white shadow-[#008000]/25 animate-pulse"
                  : "bg-stone-900 hover:bg-stone-800 text-white shadow-stone-900/15"
              } disabled:opacity-50`}
            >
              {savingZones ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{dirtyCount > 0 ? `Save Changes (${dirtyCount})` : "Save Changes"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ------------------------------------------------------- */}
        {/* GLOBAL DEFAULT RULE PRESET BAR (Set once, apply to all) */}
        {/* ------------------------------------------------------- */}
        {showGlobalBar && (
          <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#008000]" />
                <span className="text-xs font-extrabold text-stone-900">
                  Global Standard Baseline (Apply across all districts with 1 click)
                </span>
              </div>
              <span className="text-[11px] text-stone-500 font-medium">
                Saves typing standard fees for every district
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Standard Radius
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="5"
                    max="150"
                    value={globalDefaults.radius}
                    onChange={(e) =>
                      setGlobalDefaults({ ...globalDefaults, radius: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                  />
                  <span className="text-xs font-bold text-stone-500">KM</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={globalDefaults.shippingFee}
                  onChange={(e) =>
                    setGlobalDefaults({
                      ...globalDefaults,
                      shippingFee: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Free Above (₹)
                </label>
                <input
                  type="number"
                  value={globalDefaults.freeDeliveryAbove}
                  onChange={(e) =>
                    setGlobalDefaults({
                      ...globalDefaults,
                      freeDeliveryAbove: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Dispatch Schedule
                </label>
                <select
                  value={globalDefaults.scheduleType}
                  onChange={(e) =>
                    setGlobalDefaults({
                      ...globalDefaults,
                      scheduleType: e.target.value,
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-stone-200 rounded-xl text-stone-800 focus:border-[#008000] focus:outline-hidden"
                >
                  <option value="sunday_only">Sunday Batch</option>
                  <option value="standard_daily">Standard Daily</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-emerald-200/50">
              <button
                type="button"
                onClick={() => handleApplyDefaultsToAll(true)}
                className="px-3.5 py-1.5 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-xl border border-stone-200 cursor-pointer transition-colors"
              >
                Apply to Inactive Districts
              </button>
              <button
                type="button"
                onClick={() => handleApplyDefaultsToAll(false)}
                className="px-4 py-1.5 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-colors"
              >
                Apply to All 38 Districts
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------- */}
        {/* SEARCH & FILTER CONTROLS BAR */}
        {/* ------------------------------------------------------- */}
        <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search district by name (Tirunelveli, Madurai), PIN (627001), or Tamil (மது)..."
              className="w-full pl-10 pr-12 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:bg-white focus:outline-hidden transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFilterStatus("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                filterStatus === "all"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              All ({zones.length || 38})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus("active")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterStatus === "active"
                  ? "bg-[#008000] text-white shadow-xs"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active ({activeCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus("inactive")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                filterStatus === "inactive"
                  ? "bg-stone-700 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              Inactive ({inactiveCount})
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------- */}
      {/* 2. COMPACT 1-LINE DISTRICT TABLE (Clean, Spreadsheet-Style) */}
      {/* ------------------------------------------------------- */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        {loadingZones ? (
          <div className="p-16 text-center flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#008000] animate-spin" />
            <p className="text-sm font-bold text-stone-800">
              Loading Tamil Nadu 38 District Zones...
            </p>
          </div>
        ) : filteredDistricts.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-sm font-bold text-stone-700">
              No districts match "{searchQuery}"
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("all");
              }}
              className="text-xs font-bold text-[#008000] hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 text-center w-20">Delivery</th>
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4">Hub Central PIN</th>
                  <th className="py-3 px-4">Service Radius</th>
                  <th className="py-3 px-4">Delivery Rate</th>
                  <th className="py-3 px-4">Dispatch Schedule</th>
                  <th className="py-3 px-4 text-right">Customize</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredDistricts.map((d) => {
                  const isActive = Boolean(d.is_active);
                  return (
                    <tr
                      key={d.id}
                      className={`transition-colors hover:bg-stone-50/80 ${
                        isActive ? "bg-white" : "bg-stone-50/30 text-stone-400"
                      }`}
                    >
                      {/* 1-Click Toggle Switch */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleDistrict(d.id)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            isActive ? "bg-[#008000]" : "bg-stone-300"
                          }`}
                          title={isActive ? "Disable District" : "Enable District"}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                              isActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </td>

                      {/* District Name + Tamil Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-sm font-extrabold ${
                                  isActive ? "text-stone-900" : "text-stone-600"
                                }`}
                              >
                                {d.district_name}
                              </span>
                              {isActive && (
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              )}
                            </div>
                            <span className="text-xs text-stone-400 font-medium block">
                              {d.tamil_name || "தமிழ் நாடு"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Hub Pincode */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-stone-100 text-stone-800">
                          {d.hub_pincode || "—"}
                        </span>
                      </td>

                      {/* Service Radius */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 font-bold text-xs px-2.5 py-1 rounded-lg ${
                            isActive
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-stone-100 text-stone-500"
                          }`}
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{d.max_radius_km || 30} KM</span>
                        </span>
                      </td>

                      {/* Delivery Rate & Free Above */}
                      <td className="py-3.5 px-4 font-medium">
                        <div className="space-y-0.5">
                          <span className="font-bold text-stone-800 text-xs">
                            ₹{d.shipping_fee ?? 60}
                          </span>
                          <span className="text-[11px] text-stone-400 block">
                            Free above ₹{d.free_delivery_above ?? 499}
                          </span>
                        </div>
                      </td>

                      {/* Dispatch Schedule */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                            d.schedule_type === "standard_daily"
                              ? "bg-stone-100 text-stone-700"
                              : "bg-emerald-50 text-[#008000] border border-[#CAFFC4]"
                          }`}
                        >
                          {d.schedule_type === "standard_daily" ? (
                            <>
                              <Truck className="w-3 h-3" />
                              <span>Daily Dispatch</span>
                            </>
                          ) : (
                            <>
                              <Calendar className="w-3 h-3" />
                              <span>Sunday Batch</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Action: Slide-Over Edit Button */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingDistrictId(d.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------- */}
      {/* 3. SLIDE-OVER EDIT DRAWER (When clicking "Edit" on a district) */}
      {/* ------------------------------------------------------- */}
      {activeEditingDistrict && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end animate-in fade-in duration-200">
          {/* Dark Backdrop */}
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setEditingDistrictId(null)}
          />

          {/* Drawer Sheet */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between p-6 z-10 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between pb-4 border-b border-stone-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-stone-900">
                      {activeEditingDistrict.district_name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        activeEditingDistrict.is_active
                          ? "bg-[#E7FFE4] text-[#008000]"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {activeEditingDistrict.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-stone-500 mt-0.5">
                    {activeEditingDistrict.tamil_name} District Geo-Fence
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingDistrictId(null)}
                  className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Fields */}
              <div className="mt-6 space-y-5">
                {/* 1-Click Status Toggle */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-stone-900 block">
                      District Delivery Status
                    </label>
                    <span className="text-[11px] text-stone-500 font-medium">
                      Allow customers in this district to place orders
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleDistrict(activeEditingDistrict.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      activeEditingDistrict.is_active ? "bg-[#008000]" : "bg-stone-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        activeEditingDistrict.is_active ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Hub Pincode */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-stone-700">
                      Central Hub Pincode
                    </label>
                    <span className="text-[11px] text-stone-400">Head Post Office PIN</span>
                  </div>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      value={activeEditingDistrict.hub_pincode || ""}
                      onChange={(e) =>
                        handleFieldChange(
                          activeEditingDistrict.id,
                          "hub_pincode",
                          e.target.value.replace(/\D/g, "")
                        )
                      }
                      placeholder="e.g. 627001"
                      className="w-full pl-10 pr-4 py-2.5 text-xs font-bold font-mono text-stone-800 bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Max Radius Slider + Number */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700">
                      Maximum Service Radius
                    </label>
                    <span className="text-xs font-black text-[#008000] px-2 py-0.5 rounded-lg bg-[#E7FFE4]">
                      {activeEditingDistrict.max_radius_km || 30} KM
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="150"
                      step="1"
                      value={activeEditingDistrict.max_radius_km || 30}
                      onChange={(e) =>
                        handleFieldChange(
                          activeEditingDistrict.id,
                          "max_radius_km",
                          Number(e.target.value)
                        )
                      }
                      className="flex-1 accent-[#008000] cursor-pointer"
                    />
                    <input
                      type="number"
                      min="1"
                      max="200"
                      value={activeEditingDistrict.max_radius_km || 30}
                      onChange={(e) =>
                        handleFieldChange(
                          activeEditingDistrict.id,
                          "max_radius_km",
                          Number(e.target.value)
                        )
                      }
                      className="w-16 px-2.5 py-1.5 text-xs font-bold text-center bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                    />
                  </div>
                  <p className="text-[11px] text-stone-500">
                    Buyers with addresses farther than {activeEditingDistrict.max_radius_km || 30} km from {activeEditingDistrict.hub_pincode} are blocked automatically.
                  </p>
                </div>

                {/* Delivery Fee & Free Delivery Threshold */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Delivery Fee (₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        value={activeEditingDistrict.shipping_fee ?? 60}
                        onChange={(e) =>
                          handleFieldChange(
                            activeEditingDistrict.id,
                            "shipping_fee",
                            Number(e.target.value)
                          )
                        }
                        className="w-full pl-7 pr-3 py-2 text-xs font-bold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Free Above (₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        value={activeEditingDistrict.free_delivery_above ?? 499}
                        onChange={(e) =>
                          handleFieldChange(
                            activeEditingDistrict.id,
                            "free_delivery_above",
                            Number(e.target.value)
                          )
                        }
                        className="w-full pl-7 pr-3 py-2 text-xs font-bold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Dispatch Schedule Mode */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Fulfillment Schedule
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1.5 bg-stone-100 rounded-2xl">
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(activeEditingDistrict.id, "schedule_type", "sunday_only")
                      }
                      className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        activeEditingDistrict.schedule_type === "sunday_only"
                          ? "bg-white text-[#008000] shadow-xs"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Sunday Batch</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(activeEditingDistrict.id, "schedule_type", "standard_daily")
                      }
                      className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        activeEditingDistrict.schedule_type === "standard_daily"
                          ? "bg-white text-stone-900 shadow-xs"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Standard Daily</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="pt-4 border-t border-stone-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingDistrictId(null)}
                className="w-full py-2.5 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-2xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>Done Editing {activeEditingDistrict.district_name}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------- */}
      {/* 4. BOTTOM CONTROL PANELS: OVERRIDES & LIVE SIMULATOR */}
      {/* ------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Left: Manual Pincode Overrides (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div>
              <h3 className="text-base font-extrabold text-stone-900">
                Manual Pincode Allow & Block Overrides
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                Whitelist specific customer PINs or force-block unreachable addresses.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-stone-100 text-stone-700 self-start sm:self-auto">
              {overrides.length} Active Rules
            </span>
          </div>

          {/* Add Override Form */}
          <form
            onSubmit={handleAddOverride}
            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 flex flex-col md:flex-row items-center gap-3"
          >
            <div className="w-full md:w-36">
              <input
                type="text"
                maxLength={6}
                value={newOverride.pincode}
                onChange={(e) =>
                  setNewOverride({ ...newOverride, pincode: e.target.value.replace(/\D/g, "") })
                }
                placeholder="Pincode (6 digits)"
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
                required
              />
            </div>

            <div className="w-full md:w-36">
              <select
                value={newOverride.status}
                onChange={(e) => setNewOverride({ ...newOverride, status: e.target.value })}
                className="w-full px-3 py-2 text-xs font-bold bg-white border border-stone-200 rounded-xl text-stone-700 focus:outline-hidden"
              >
                <option value="allow">Force ALLOW</option>
                <option value="block">Force BLOCK</option>
              </select>
            </div>

            <div className="w-full flex-1">
              <input
                type="text"
                value={newOverride.reason}
                onChange={(e) => setNewOverride({ ...newOverride, reason: e.target.value })}
                placeholder="Reason (e.g. VIP client, road damage...)"
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={submittingOverride}
              className="w-full md:w-auto px-4 py-2 bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Add Rule</span>
            </button>
          </form>

          {/* Overrides Table */}
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Pincode</th>
                  <th className="py-2.5 px-3">Location / Division</th>
                  <th className="py-2.5 px-3">Override Action</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {overrides.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-400 font-medium">
                      No manual overrides configured. System will follow 38 district radius rules.
                    </td>
                  </tr>
                ) : (
                  overrides.map((row) => (
                    <tr key={row.pincode} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-3 font-bold text-stone-900">{row.pincode}</td>
                      <td className="py-3 px-3 text-stone-600 font-medium">
                        {row.office_name ? `${row.office_name} (${row.division || ""})` : "Custom Location"}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                            row.status === "allow"
                              ? "bg-[#E7FFE4] text-[#008000] border border-[#CAFFC4]"
                              : "bg-rose-50 text-rose-600 border border-rose-200"
                          }`}
                        >
                          {row.status === "allow" ? "Force Allowed" : "Force Blocked"}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-stone-500">{row.reason || "—"}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleDeleteOverride(row.pincode)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete rule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Live Pincode Simulator (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
              <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Live Pincode Simulator
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Test customer serviceability, district match & Sunday date math.
                </p>
              </div>
            </div>

            <form onSubmit={handleTestPincode} className="mt-4 flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={testPin}
                onChange={(e) => setTestPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Pincode (e.g. 627002)"
                className="flex-1 px-3.5 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:border-[#008000] focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={testingPin}
                className="px-4 py-2 bg-[#008000] text-white text-xs font-bold rounded-xl hover:bg-[#076D08] transition-colors cursor-pointer disabled:opacity-50"
              >
                {testingPin ? "Checking..." : "Verify"}
              </button>
            </form>

            {/* Test Result Display */}
            {testResult && (
              <div
                className={`mt-4 p-4 rounded-2xl border text-xs space-y-2 animate-in fade-in ${
                  testResult.deliverable
                    ? "bg-[#E7FFE4]/50 border-[#99FF90] text-stone-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {testResult.deliverable ? (
                    <CheckCircle2 className="w-5 h-5 text-[#008000] shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <p className="font-bold text-sm">
                    {testResult.deliverable ? "Serviceable Area" : "Not Deliverable"}
                  </p>
                </div>

                <p className="text-xs opacity-90">{testResult.message}</p>

                {testResult.deliverable && (
                  <div className="pt-2 border-t border-[#99FF90]/60 grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div>
                      <span className="text-stone-500 block">District:</span>
                      <span className="text-stone-900 font-bold">
                        {testResult.district} {testResult.tamilName ? `(${testResult.tamilName})` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Delivery Fee:</span>
                      <span className="text-stone-900 font-bold">
                        ₹{testResult.shippingFee} (Free above ₹{testResult.freeDeliveryAbove})
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Distance:</span>
                      <span>{testResult.distanceKm != null ? `${testResult.distanceKm} km` : "Within Hub Radius"}</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Next Harvest Batch:</span>
                      <span className="text-[#008000] font-bold">
                        {testResult.nextSundayDate || "Upcoming Sunday"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60 text-[11px] text-stone-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#008000] shrink-0 mt-0.5" />
            <span>
              Storefront buyers are validated against Tamil Nadu prefixes (60–64), active district zones, hub radius, and manual override lists.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
