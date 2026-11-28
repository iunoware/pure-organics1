import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  ShieldCheck,
  CheckSquare,
  Square,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Boxes,
  ShoppingBag,
  Users2,
  Banknote,
  TrendingUp,
  Warehouse,
  Truck,
  Sparkles,
  Palette,
  Settings,
  Lock,
  ChevronDown,
  Plus,
  Trash2,
  Tag,
  FileText,
} from "lucide-react";
import {
  useStore,
  DEFAULT_MASTER_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS_MAP,
  DEFAULT_ROLES,
} from "../../context/storecontext";

// Map module names to icons
const MODULE_ICONS = {
  Dashboard: LayoutDashboard,
  Products: Boxes,
  Orders: ShoppingBag,
  Customers: Users2,
  Finance: Banknote,
  Stocks: TrendingUp,
  Inventory: Warehouse,
  Logistics: Truck,
  "CMS Studio": Palette,
  "Nila AI": Sparkles,
  Settings: Settings,
};

// Action badge styling
const ACTION_BADGES = {
  view: { label: "VIEW", style: "bg-sky-50 text-sky-700 border-sky-200" },
  create: { label: "CREATE", style: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  edit: { label: "EDIT", style: "bg-amber-50 text-amber-700 border-amber-200" },
  delete: { label: "DELETE", style: "bg-rose-50 text-rose-700 border-rose-200" },
  action: { label: "ACTION", style: "bg-purple-50 text-purple-700 border-purple-200" },
  export: { label: "EXPORT", style: "bg-indigo-50 text-indigo-700 border-indigo-200" },
};

const COLOR_CHOICES = [
  { label: "Emerald", value: "bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20" },
  { label: "Blue", value: "bg-blue-50 text-blue-800 border-blue-300 ring-blue-500/20" },
  { label: "Amber", value: "bg-amber-50 text-amber-800 border-amber-300 ring-amber-500/20" },
  { label: "Purple", value: "bg-purple-50 text-purple-800 border-purple-300 ring-purple-500/20" },
  { label: "Teal", value: "bg-teal-50 text-teal-800 border-teal-300 ring-teal-500/20" },
  { label: "Rose", value: "bg-rose-50 text-rose-800 border-rose-300 ring-rose-500/20" },
  { label: "Indigo", value: "bg-indigo-50 text-indigo-800 border-indigo-300 ring-indigo-500/20" },
  { label: "Sky", value: "bg-sky-50 text-sky-700 border-sky-300 ring-sky-500/20" },
];

export default function PermissionMatrixModal({
  isOpen,
  onClose,
  showToast,
  initialCreateOpen = false,
  targetRoleId = null,
}) {
  const {
    roles = DEFAULT_ROLES,
    rolePermissions = DEFAULT_ROLE_PERMISSIONS_MAP,
    saveRolePermissions,
    fetchRolePermissions,
    createRole,
    deleteRole,
  } = useStore() || {};

  const [selectedRoleId, setSelectedRoleId] = useState(() => roles[0]?.id || "SUPER_ADMIN");
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [activeModuleFilter, setActiveModuleFilter] = useState("ALL");
  const [hasChanges, setHasChanges] = useState(false);

  // New Role Creation Submodal State
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(initialCreateOpen);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleId, setNewRoleId] = useState("");
  const [newRoleBadge, setNewRoleBadge] = useState("Custom Role");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [newRoleColor, setNewRoleColor] = useState(COLOR_CHOICES[4].value);
  const [isCreatingRole, setIsCreatingRole] = useState(false);

  // Group default master permissions by module
  const modules = useMemo(() => {
    const map = {};
    DEFAULT_MASTER_PERMISSIONS.forEach((p) => {
      if (!map[p.module]) {
        map[p.module] = [];
      }
      map[p.module].push(p);
    });
    return Object.keys(map).map((modName) => ({
      name: modName,
      icon: MODULE_ICONS[modName] || Settings,
      permissions: map[modName],
    }));
  }, []);

  // Sync state whenever selected role or rolePermissions changes
  useEffect(() => {
    if (isOpen) {
      const activeKeys = rolePermissions[selectedRoleId] || DEFAULT_ROLE_PERMISSIONS_MAP[selectedRoleId] || [];
      setSelectedKeys([...activeKeys]);
      setHasChanges(false);
    }
  }, [isOpen, selectedRoleId, rolePermissions]);

  useEffect(() => {
    if (initialCreateOpen) {
      setIsCreateRoleOpen(true);
    }
  }, [initialCreateOpen]);

  useEffect(() => {
    if (isOpen && targetRoleId) {
      setSelectedRoleId(targetRoleId);
    }
  }, [isOpen, targetRoleId]);

  if (!isOpen) return null;

  const currentRole = roles.find((r) => r.id === selectedRoleId) || roles[0] || DEFAULT_ROLES[1];

  // Auto-generate identifier from name
  const handleNameChange = (val) => {
    setNewRoleName(val);
    const sanitizedId = val
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 35);
    setNewRoleId(sanitizedId);
  };

  // Toggle single permission key
  const handleToggleKey = (key) => {
    setSelectedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      setHasChanges(true);
      return next;
    });
  };

  // Toggle all keys in a module
  const handleToggleModule = (modulePerms) => {
    const moduleKeys = modulePerms.map((p) => p.permission_key);
    const allSelected = moduleKeys.every((k) => selectedKeys.includes(k));

    setSelectedKeys((prev) => {
      setHasChanges(true);
      if (allSelected) {
        return prev.filter((k) => !moduleKeys.includes(k));
      } else {
        const set = new Set([...prev, ...moduleKeys]);
        return Array.from(set);
      }
    });
  };

  // Select all 36 capabilities
  const handleSelectAll = () => {
    setSelectedKeys(DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key));
    setHasChanges(true);
  };

  // Deselect all
  const handleDeselectAll = () => {
    setSelectedKeys([]);
    setHasChanges(true);
  };

  // Reset to role's system default
  const handleResetToDefault = () => {
    const defaults = DEFAULT_ROLE_PERMISSIONS_MAP[selectedRoleId] || [];
    setSelectedKeys([...defaults]);
    setHasChanges(true);
  };

  // Save changes
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await saveRolePermissions(selectedRoleId, selectedKeys);
      if (res && res.success) {
        setHasChanges(false);
        if (showToast) {
          showToast(`✓ Permissions updated for ${currentRole.name}! Applied live.`);
        }
        if (typeof fetchRolePermissions === "function") {
          fetchRolePermissions();
        }
      }
    } catch (err) {
      console.error("Failed to save role permissions:", err);
      if (showToast) showToast("⚠️ Error saving permissions. Changes kept locally.");
    } finally {
      setIsSaving(false);
    }
  };

  // Create new role submission
  const handleCreateNewRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      if (showToast) showToast("⚠️ Please enter a valid Role Name.");
      return;
    }

    setIsCreatingRole(true);
    try {
      const res = await createRole({
        name: newRoleName.trim(),
        roleId: newRoleId.trim() || undefined,
        badge: newRoleBadge.trim() || "Custom Role",
        color: newRoleColor,
        description: newRoleDesc.trim() || `Custom access role for ${newRoleName}`,
        permissions: selectedKeys.length > 0 ? selectedKeys : [],
      });

      if (res && res.success && res.role) {
        setSelectedRoleId(res.role.id);
        setIsCreateRoleOpen(false);
        setNewRoleName("");
        setNewRoleId("");
        setNewRoleDesc("");
        if (showToast) {
          showToast(`✓ New role '${res.role.name}' created and loaded in matrix!`);
        }
        if (typeof fetchRolePermissions === "function") {
          fetchRolePermissions();
        }
      }
    } catch (err) {
      console.error("Error creating role:", err);
      if (showToast) showToast(`⚠️ Failed to create role: ${err.message}`);
    } finally {
      setIsCreatingRole(false);
    }
  };

  // Delete custom role
  const handleDeleteRole = async () => {
    if (currentRole.is_system) {
      if (showToast) showToast("Locked system roles cannot be deleted.");
      return;
    }

    if (confirm(`Are you sure you want to delete the role '${currentRole.name}'? Any staff assigned to this role will default to Super Admin.`)) {
      try {
        const res = await deleteRole(currentRole.id);
        if (res && res.success) {
          const fallback = roles.find((r) => r.id !== currentRole.id)?.id || "SUPER_ADMIN";
          setSelectedRoleId(fallback);
          if (showToast) showToast(`✓ Role '${currentRole.name}' deleted successfully.`);
        }
      } catch (err) {
        if (showToast) showToast(`⚠️ Error deleting role: ${err.message}`);
      }
    }
  };

  const filteredModules = activeModuleFilter === "ALL"
    ? modules
    : modules.filter((m) => m.name === activeModuleFilter);

  const totalEnabled = selectedKeys.length;
  const totalMaster = DEFAULT_MASTER_PERMISSIONS.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden relative">
        
        {/* ── 1. MODAL HEADER ────────────────────────────────────────── */}
        <div className="px-6 py-5 border-b border-stone-200/80 bg-stone-50/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center border border-[#008000]/20 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-stone-900">
                  Role-Based Access Control (RBAC) Matrix
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider">
                  Live Sync
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium">
                Configure module, page, and button permissions for existing roles or create new roles.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Create New Role Header Button */}
            <button
              type="button"
              onClick={() => setIsCreateRoleOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#008000] hover:bg-[#076D08] text-white text-xs font-bold shadow-sm shadow-[#008000]/25 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create New Role</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── 2. ROLE SELECTOR STRIP ──────────────────────────────────── */}
        <div className="px-6 py-4 bg-white border-b border-stone-200/80 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <label htmlFor="role-select" className="text-xs font-bold text-stone-700 whitespace-nowrap">
                Active Role:
              </label>
              <div className="relative inline-block">
                <select
                  id="role-select"
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className="appearance-none bg-stone-100 hover:bg-stone-200/70 text-stone-900 text-xs font-bold py-2 pl-3.5 pr-8 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-[#008000] cursor-pointer transition-all"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} {r.is_system ? `(System)` : `(Custom)`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Quick Batch Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleSelectAll}
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-[#008000]" />
                <span>Select All</span>
              </button>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={handleDeselectAll}
                className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 text-stone-400" />
                <span>Deselect All</span>
              </button>
            </div>
          </div>

          {/* Active Role Info Banner */}
          <div className="p-3.5 rounded-2xl bg-stone-50/80 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <span className={`text-[11px] font-extrabold px-3 py-1 rounded-xl border ${currentRole.color || "bg-stone-100 text-stone-800 border-stone-200"}`}>
                {currentRole.name}
              </span>
              <p className="text-xs text-stone-600 font-medium">
                {currentRole.description || "Custom access role."}
              </p>
              {currentRole.is_system ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-600">
                  System Role
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                  Custom Role
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <span className="text-xs font-extrabold text-stone-800">
                {totalEnabled} / {totalMaster}
              </span>
              <span className="text-[11px] font-medium text-stone-500">
                Capabilities Enabled
              </span>
              <div className="w-16 h-2 rounded-full bg-stone-200 overflow-hidden ml-1">
                <div
                  className="h-full bg-[#008000] rounded-full transition-all duration-300"
                  style={{ width: `${(totalEnabled / totalMaster) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <button
              onClick={() => setActiveModuleFilter("ALL")}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeModuleFilter === "ALL"
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 hover:bg-stone-200/70 text-stone-600"
              }`}
            >
              All Modules ({modules.length})
            </button>
            {modules.map((m) => {
              const moduleKeys = m.permissions.map((p) => p.permission_key);
              const enabledCount = moduleKeys.filter((k) => selectedKeys.includes(k)).length;
              const isSelected = activeModuleFilter === m.name;

              return (
                <button
                  key={m.name}
                  onClick={() => setActiveModuleFilter(m.name)}
                  className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#008000] text-white font-bold shadow-xs"
                      : "bg-stone-100 hover:bg-stone-200/70 text-stone-600"
                  }`}
                >
                  <span>{m.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-stone-200 text-stone-600"
                  }`}>
                    {enabledCount}/{m.permissions.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 3. MODULES & PERMISSIONS CHECKBOX MATRIX ────────────────── */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-50/50">
          {filteredModules.map((mod) => {
            const ModIcon = mod.icon;
            const moduleKeys = mod.permissions.map((p) => p.permission_key);
            const activeInMod = moduleKeys.filter((k) => selectedKeys.includes(k)).length;
            const isAllModActive = activeInMod === mod.permissions.length;

            return (
              <div
                key={mod.name}
                className="bg-white rounded-3xl border border-stone-200/90 shadow-xs overflow-hidden transition-all"
              >
                {/* Module Header Strip */}
                <div className="px-5 py-3.5 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center">
                      <ModIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-stone-900 text-sm">{mod.name}</h3>
                      <p className="text-[11px] text-stone-500 font-medium">
                        {activeInMod} of {mod.permissions.length} capabilities active
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleModule(mod.permissions)}
                    className="px-3 py-1 rounded-xl text-xs font-bold text-[#008000] hover:bg-[#E7FFE4] border border-[#008000]/25 transition-colors cursor-pointer"
                  >
                    {isAllModActive ? "Deselect Module" : "Select All Module"}
                  </button>
                </div>

                {/* Permissions Grid */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {mod.permissions.map((perm) => {
                    const isChecked = selectedKeys.includes(perm.permission_key);
                    const badge = ACTION_BADGES[perm.action_type] || ACTION_BADGES.view;

                    return (
                      <label
                        key={perm.permission_key}
                        className={`group relative flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isChecked
                            ? "bg-[#E7FFE4]/30 border-[#008000]/30 shadow-xs"
                            : "bg-white hover:bg-stone-50 border-stone-200/80"
                        }`}
                      >
                        <div className="pt-0.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleKey(perm.permission_key)}
                            className="w-4 h-4 rounded text-[#008000] focus:ring-[#008000] border-stone-300 accent-[#008000] cursor-pointer"
                          />
                        </div>

                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-stone-900 group-hover:text-stone-950">
                              {perm.label}
                            </span>
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${badge.style}`}>
                              {badge.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500 leading-relaxed font-medium">
                            {perm.description}
                          </p>
                          <span className="text-[10px] font-mono text-stone-400 block pt-0.5">
                            Key: {perm.permission_key}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── 4. MODAL FOOTER ────────────────────────────────────────── */}
        <div className="px-6 py-4 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!currentRole.is_system && (
              <button
                type="button"
                onClick={handleDeleteRole}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Role '{currentRole.name}'</span>
              </button>
            )}

            <div className="flex items-center gap-2 text-xs text-stone-500">
              {hasChanges ? (
                <span className="flex items-center gap-1.5 text-amber-700 font-bold">
                  <AlertCircle className="w-4 h-4" />
                  <span>Unsaved changes for {currentRole.name}</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Permissions synced with database</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 text-xs font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#008000] hover:bg-[#076D08] disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-[#008000]/25 transition-all cursor-pointer"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving to Database...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Permissions for {currentRole.name}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── 5. CREATE NEW ROLE SUBMODAL OVERLAY ───────────────────────── */}
        {isCreateRoleOpen && (
          <div className="absolute inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-stone-200 p-6 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[#E7FFE4] text-[#008000] flex items-center justify-center font-bold">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">Create New Access Role</h3>
                    <p className="text-xs text-stone-400 font-medium">Define a new dynamic role for store staff.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateRoleOpen(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateNewRole} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Role Display Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Accountant, QC Specialist"
                    value={newRoleName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#008000] focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Role Code (ID)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ACCOUNTANT"
                      value={newRoleId}
                      onChange={(e) => setNewRoleId(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 bg-stone-100 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-800 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Badge Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Finance Team"
                      value={newRoleBadge}
                      onChange={(e) => setNewRoleBadge(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#008000] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Badge Color Theme
                  </label>
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {COLOR_CHOICES.map((c) => (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => setNewRoleColor(c.value)}
                        className={`px-2 py-1.5 rounded-xl border text-[11px] font-bold text-center cursor-pointer transition-all ${c.value} ${
                          newRoleColor === c.value ? "ring-2 ring-stone-900 shadow-xs" : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Role Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Describe staff responsibilities and authorized features..."
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#008000] focus:outline-hidden resize-none"
                  />
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] text-emerald-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Instant Checkbox Permissions Initialization</span>
                  </p>
                  <p className="text-emerald-700 leading-relaxed font-medium">
                    The {selectedKeys.length} capabilities currently checked in the matrix will be assigned to this new role upon creation. You can adjust checkboxes anytime.
                  </p>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateRoleOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingRole}
                    className="flex items-center gap-2 px-5 py-2 bg-[#008000] hover:bg-[#076D08] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-[#008000]/25 cursor-pointer transition-all"
                  >
                    {isCreatingRole ? "Creating..." : "Save & Create Role"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
