import { useEffect, useMemo, useRef, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit2,
  Search,
  Eye,
  EyeOff,
  Check,
  X,
  KeyRound,
  Crown,
  UserPlus,
  Users,
  Phone,
  BadgeCheck,
  LayoutDashboard,
  Fish,
  ShoppingBag,
  Wallet,
  Truck,
  Sparkles,
  Settings,
  CheckSquare,
  Square,
  Save,
} from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";

const MODULE_META = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard },
  products: { label: "Products", icon: Fish },
  orders: { label: "Orders", icon: ShoppingBag },
  customers: { label: "Customers & Offers", icon: Users },
  finance: { label: "Finance", icon: Wallet },
  logistics: { label: "Logistics", icon: Truck },
  cms: { label: "CMS Studio", icon: Sparkles },
  settings: { label: "Settings & RBAC", icon: Settings },
};

const MODULE_ORDER = [
  "dashboard",
  "products",
  "orders",
  "customers",
  "finance",
  "logistics",
  "cms",
  "settings",
];

function resolvePermModule(permKey = "") {
  const k = permKey.toLowerCase();
  if (k.includes("dashboard")) return "dashboard";
  if (k.includes("product")) return "products";
  if (k.includes("order")) return "orders";
  if (k.includes("customer") || k.includes("offer")) return "customers";
  if (k.includes("finance")) return "finance";
  if (k.includes("delivery") || k.includes("logistic")) return "logistics";
  if (k.includes("cms")) return "cms";
  return "settings";
}

function formatPermTitle(permKey = "") {
  return permKey
    .replace(/^seafood\./, "")
    .split(/[._]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "SF"
  );
}

export default function SettingsRbacView({ showToast }) {
  const { adminRbac, adminStaff, adminRequest, fetchAdminAll } = useSeafood();
  const topCardRef = useRef(null);

  const roles = adminRbac?.roles || [];
  const permissions = adminRbac?.permissions || [];
  const rolePermissions = adminRbac?.rolePermissions || {};

  // Staff provisioning / editing state
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [staffForm, setStaffForm] = useState({
    staff_code: "",
    name: "",
    username: "",
    password: "",
    phone: "",
    is_active: true,
    role_id: 1,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);

  // Unified role selector + inline creator state
  const [isCreatingRole, setIsCreatingRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [renamingRoleId, setRenamingRoleId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [creatingRole, setCreatingRole] = useState(false);

  // Permission matrix draft state
  const [activeModuleFilter, setActiveModuleFilter] = useState("ALL");
  const [draftPerms, setDraftPerms] = useState([]);
  const [savingMatrix, setSavingMatrix] = useState(false);

  // Staff directory filter + modals / inline confirm state
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmDeleteRoleId, setConfirmDeleteRoleId] = useState(null);

  const selectedRole = useMemo(() => {
    return roles.find((r) => Number(r.id) === Number(staffForm.role_id)) || roles[0] || null;
  }, [roles, staffForm.role_id]);

  // Sync draft permissions when selecting existing roles
  useEffect(() => {
    if (!isCreatingRole && selectedRole) {
      setDraftPerms(rolePermissions[selectedRole.role_key] || []);
    }
  }, [isCreatingRole, selectedRole?.id, selectedRole?.role_key, rolePermissions]);

  // Ensure default role_id always points to a valid existing role
  useEffect(() => {
    if (roles.length > 0 && !roles.some((r) => Number(r.id) === Number(staffForm.role_id))) {
      const nonSuper = roles.find((r) => r.role_key !== "SUPER_ADMIN") || roles[0];
      if (nonSuper) setStaffForm((prev) => ({ ...prev, role_id: nonSuper.id }));
    }
  }, [roles]);

  const groupedPermissions = useMemo(() => {
    const groups = {};
    MODULE_ORDER.forEach((m) => {
      groups[m] = [];
    });
    permissions.forEach((perm) => {
      const mod = resolvePermModule(perm.perm_key);
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push(perm);
    });
    return MODULE_ORDER.filter((m) => groups[m]?.length > 0).map((mod) => ({
      id: mod,
      ...MODULE_META[mod],
      items: groups[mod],
    }));
  }, [permissions]);

  const visibleGroups = useMemo(() => {
    if (activeModuleFilter === "ALL") return groupedPermissions;
    return groupedPermissions.filter((g) => g.id === activeModuleFilter);
  }, [groupedPermissions, activeModuleFilter]);

  const savedPermsForSelected = selectedRole ? rolePermissions[selectedRole.role_key] || [] : [];
  const matrixDirty = useMemo(() => {
    if (isCreatingRole) return draftPerms.length > 0;
    if (!selectedRole) return false;
    if (draftPerms.length !== savedPermsForSelected.length) return true;
    const setSaved = new Set(savedPermsForSelected);
    return draftPerms.some((p) => !setSaved.has(p));
  }, [isCreatingRole, selectedRole, draftPerms, savedPermsForSelected]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (adminStaff || []).filter((st) => {
      if (roleFilter !== "ALL" && String(st.role_id) !== String(roleFilter)) return false;
      if (!q) return true;
      return [st.staff_code, st.name, st.username, st.phone, st.role_name, st.role_key]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [adminStaff, searchQuery, roleFilter]);

  const activeStaffCount = (adminStaff || []).filter((s) => s.is_active !== 0).length;

  const resetStaffForm = () => {
    setEditingStaffId(null);
    const defaultRole = roles.find((r) => r.role_key !== "SUPER_ADMIN") || roles[0];
    setStaffForm({
      staff_code: "",
      name: "",
      username: "",
      password: "",
      phone: "",
      is_active: true,
      role_id: defaultRole?.id || 1,
    });
    setIsCreatingRole(false);
    setNewRoleName("");
    setShowPassword(false);
  };

  const handleToggleDraftPerm = (permKey) => {
    setDraftPerms((prev) =>
      prev.includes(permKey) ? prev.filter((k) => k !== permKey) : [...prev, permKey]
    );
  };

  const handleSaveRolePermissions = async () => {
    if (!selectedRole) return;
    setSavingMatrix(true);
    try {
      await adminRequest(`/rbac/roles/${selectedRole.id}/permissions`, {
        method: "PUT",
        body: JSON.stringify({ permissions: draftPerms }),
      });
      await fetchAdminAll();
      showToast?.(`Permissions saved for ${selectedRole.role_name}`);
    } catch (err) {
      showToast?.(err.message, "error");
    } finally {
      setSavingMatrix(false);
    }
  };

  const handleCreateCustomRole = async () => {
    if (!newRoleName.trim()) {
      showToast?.("Enter a role name first", "error");
      return;
    }
    setCreatingRole(true);
    try {
      const res = await adminRequest("/rbac/roles", {
        method: "POST",
        body: JSON.stringify({
          role_name: newRoleName.trim(),
          permissions: draftPerms,
        }),
      });
      await fetchAdminAll();
      setStaffForm((prev) => ({ ...prev, role_id: res.id }));
      setNewRoleName("");
      setIsCreatingRole(false);
      showToast?.(`Role "${res.role_name}" created`);
    } catch (err) {
      showToast?.(err.message, "error");
    } finally {
      setCreatingRole(false);
    }
  };

  const handleSaveRenameRole = async (roleId) => {
    if (!renameDraft.trim()) return;
    try {
      await adminRequest(`/rbac/roles/${roleId}`, {
        method: "PUT",
        body: JSON.stringify({ role_name: renameDraft.trim() }),
      });
      setRenamingRoleId(null);
      setRenameDraft("");
      await fetchAdminAll();
      showToast?.("Role name updated");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleDeleteRole = async (roleObj) => {
    try {
      await adminRequest(`/rbac/roles/${roleObj.id}`, { method: "DELETE" });
      setConfirmDeleteRoleId(null);
      await fetchAdminAll();
      showToast?.(`Deleted role ${roleObj.role_name}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleSubmitStaff = async (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.username.trim()) {
      showToast?.("Full name and username are required", "error");
      return;
    }
    if (!editingStaffId && !staffForm.password.trim()) {
      showToast?.("Password is required for a new staff member", "error");
      return;
    }

    setSavingStaff(true);
    try {
      let targetRoleId = staffForm.role_id;

      // If creating a new role inline, create it seamlessly during staff provisioning
      if (isCreatingRole) {
        if (!newRoleName.trim()) {
          showToast?.("Enter a role name or pick an existing role", "error");
          setSavingStaff(false);
          return;
        }
        const roleRes = await adminRequest("/rbac/roles", {
          method: "POST",
          body: JSON.stringify({
            role_name: newRoleName.trim(),
            permissions: draftPerms,
          }),
        });
        targetRoleId = roleRes.id;
      }

      if (editingStaffId) {
        const payload = {
          staff_code: staffForm.staff_code.trim(),
          name: staffForm.name.trim(),
          username: staffForm.username.trim().toLowerCase(),
          phone: staffForm.phone.trim(),
          is_active: staffForm.is_active,
          role_id: Number(targetRoleId),
        };
        if (staffForm.password.trim()) payload.password = staffForm.password.trim();
        await adminRequest(`/staff/${editingStaffId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast?.("Staff account updated");
      } else {
        await adminRequest("/staff", {
          method: "POST",
          body: JSON.stringify({
            staff_code: staffForm.staff_code.trim(),
            name: staffForm.name.trim(),
            username: staffForm.username.trim().toLowerCase(),
            password: staffForm.password,
            phone: staffForm.phone.trim(),
            is_active: staffForm.is_active,
            role_id: Number(targetRoleId),
          }),
        });
        showToast?.("Staff account created");
      }

      resetStaffForm();
      await fetchAdminAll();
    } catch (err) {
      showToast?.(err.message, "error");
    } finally {
      setSavingStaff(false);
    }
  };

  const handleStartEditStaff = (staff) => {
    setEditingStaffId(staff.id);
    setStaffForm({
      staff_code: staff.staff_code || "",
      name: staff.name || "",
      username: staff.username || "",
      password: "",
      phone: staff.phone || "",
      is_active: staff.is_active !== 0,
      role_id: staff.role_id || roles[0]?.id || 1,
    });
    setIsCreatingRole(false);
    setShowPassword(false);
    topCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleUpdateStaffInline = async (staffId, patch, toastMsg) => {
    try {
      await adminRequest(`/staff/${staffId}`, {
        method: "PUT",
        body: JSON.stringify(patch),
      });
      await fetchAdminAll();
      if (toastMsg) showToast?.(toastMsg);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleResetStaffPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget || !resetPasswordVal.trim()) return;
    await handleUpdateStaffInline(
      resetTarget.id,
      { password: resetPasswordVal.trim() },
      `Password updated for ${resetTarget.name}`
    );
    setResetTarget(null);
    setResetPasswordVal("");
    setShowResetPwd(false);
  };

  const handleDeleteStaff = async (staffId) => {
    try {
      await adminRequest(`/staff/${staffId}`, { method: "DELETE" });
      setConfirmDeleteId(null);
      if (editingStaffId === staffId) resetStaffForm();
      await fetchAdminAll();
      showToast?.("Staff account removed");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Unified Staff & Role Console Card */}
      <form
        ref={topCardRef}
        onSubmit={handleSubmitStaff}
        className="bg-white rounded-3xl p-5 sm:p-7 border border-[#063B8D]/10 shadow-sm space-y-6"
      >
        {/* Combined Console Header + Live Counters */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#063B8D]/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#063B8D] text-white flex items-center justify-center shrink-0 shadow-sm">
              {editingStaffId ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <div className="font-sans font-bold text-[#042A66] text-base sm:text-lg leading-tight">
                {editingStaffId
                  ? `Edit Staff Profile · ${staffForm.name}`
                  : "Staff Provisioning & Role Access Control"}
              </div>
              <p className="text-xs text-[#042A66]/65 mt-0.5">
                {editingStaffId
                  ? "Update login credentials, assigned role, or account access status."
                  : "Add staff details, pick or create a custom role, and tailor module permissions in one place."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#F0F5FC] text-[#063B8D] border border-[#063B8D]/10">
              {activeStaffCount}/{adminStaff?.length || 0} Active Staff
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#F0F5FC] text-[#063B8D] border border-[#063B8D]/10">
              {roles.length} {roles.length === 1 ? "Role" : "Roles"}
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              {permissions.length} Permissions
            </span>
            {editingStaffId && (
              <button
                type="button"
                onClick={resetStaffForm}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Cancel Edit
              </button>
            )}
          </div>
        </div>

        {/* SECTION 1: Staff Identity & Credentials */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#063B8D] text-white text-[11px] font-bold flex items-center justify-center">
              1
            </span>
            <span className="font-sans font-bold text-[#042A66] text-sm">
              Employee Identity &amp; Login Credentials
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                Staff ID (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. SEA-EMP-01"
                value={staffForm.staff_code}
                onChange={(e) => setStaffForm({ ...staffForm, staff_code: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Karthik Raja"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                Username *
              </label>
              <input
                type="text"
                required
                disabled={staffForm.username === "owner_sea"}
                placeholder="e.g. karthik_sea"
                value={staffForm.username}
                onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] disabled:opacity-60 focus:outline-none focus:border-[#063B8D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                {editingStaffId ? "New Password (Optional)" : "Password *"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required={!editingStaffId}
                  placeholder={editingStaffId ? "Leave blank to keep current" : "Enter login password"}
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#042A66]/50 hover:text-[#063B8D]"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                Contact Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#042A66]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/65 mb-1">
                Account Status
              </label>
              <select
                disabled={staffForm.username === "owner_sea"}
                value={staffForm.is_active ? "active" : "inactive"}
                onChange={(e) => setStaffForm({ ...staffForm, is_active: e.target.value === "active" })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm font-semibold text-[#042A66] disabled:opacity-60 focus:outline-none focus:border-[#063B8D]"
              >
                <option value="active">Active (Login Enabled)</option>
                <option value="inactive">Suspended (Login Disabled)</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: Unified Role Selection & Granular Permissions */}
        <div className="space-y-4 pt-3 border-t border-[#063B8D]/10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#063B8D] text-white text-[11px] font-bold flex items-center justify-center">
                2
              </span>
              <span className="font-sans font-bold text-[#042A66] text-sm">
                Department Role &amp; Access Permissions
              </span>
            </div>
            <span className="text-[11px] text-[#042A66]/55 hidden sm:inline">
              Select a role card to assign &amp; edit its permissions, or click + Create New Role
            </span>
          </div>

          {/* Role Cards Grid + Single "+ Create New Role" Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {roles.map((roleObj) => {
              const isSelected = !isCreatingRole && Number(staffForm.role_id) === Number(roleObj.id);
              const permCount = (rolePermissions[roleObj.role_key] || []).length;
              const isSuper = roleObj.role_key === "SUPER_ADMIN" || roleObj.id === 1;
              const isRenaming = renamingRoleId === roleObj.id;

              return (
                <div
                  key={roleObj.id}
                  onClick={() => {
                    if (!isRenaming) {
                      setIsCreatingRole(false);
                      setStaffForm((prev) => ({ ...prev, role_id: roleObj.id }));
                    }
                  }}
                  className={`cursor-pointer rounded-2xl p-3.5 border transition-all flex flex-col justify-between gap-2 ${
                    isSelected
                      ? "bg-[#063B8D] text-white border-[#063B8D] shadow-md"
                      : "bg-[#F0F5FC]/80 text-[#042A66] border-[#063B8D]/15 hover:border-[#063B8D]/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    {isRenaming ? (
                      <div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          className="w-full px-2 py-1 rounded-lg text-xs text-[#042A66] bg-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRenameRole(roleObj.id)}
                          className="p-1 rounded-lg bg-emerald-500 text-white"
                          title="Save role name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingRoleId(null)}
                          className="p-1 rounded-lg bg-white/20 text-white"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate flex items-center gap-1.5">
                            {isSuper && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            <span className="truncate">{roleObj.role_name}</span>
                          </p>
                          <p
                            className={`text-[10px] font-mono mt-0.5 truncate ${
                              isSelected ? "text-white/75" : "text-[#042A66]/55"
                            }`}
                          >
                            {roleObj.role_key}
                          </p>
                        </div>
                        {!isSuper && (
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setRenamingRoleId(roleObj.id);
                                setRenameDraft(roleObj.role_name);
                              }}
                              className={`p-1 rounded-lg transition-colors ${
                                isSelected
                                  ? "hover:bg-white/15 text-white/80"
                                  : "hover:bg-[#063B8D]/10 text-[#042A66]/60"
                              }`}
                              title="Rename role"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            {confirmDeleteRoleId === roleObj.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteRole(roleObj)}
                                className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold"
                                title="Confirm delete role"
                              >
                                Sure?
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteRoleId(roleObj.id)}
                                className={`p-1 rounded-lg transition-colors ${
                                  isSelected
                                    ? "hover:bg-white/15 text-red-200"
                                    : "hover:bg-red-50 text-red-600/75"
                                }`}
                                title="Delete custom role"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-white text-[#063B8D] border border-[#063B8D]/10"
                      }`}
                    >
                      {permCount} / {permissions.length} perms
                    </span>
                    {isSelected && <BadgeCheck className="w-4 h-4 text-emerald-300" />}
                  </div>
                </div>
              );
            })}

            {/* Single Unified "+ Create New Role" Card */}
            <button
              type="button"
              onClick={() => {
                if (isCreatingRole) {
                  setIsCreatingRole(false);
                } else {
                  setIsCreatingRole(true);
                  setDraftPerms(["seafood.dashboard.view", "seafood.orders.view"]);
                }
              }}
              className={`rounded-2xl p-3.5 border-2 transition-all flex flex-col items-center justify-center gap-1.5 min-h-[88px] ${
                isCreatingRole
                  ? "border-[#063B8D] bg-[#063B8D]/8 text-[#063B8D] shadow-sm"
                  : "border-dashed border-[#063B8D]/25 bg-[#F8FAFE] hover:bg-[#F0F5FC] hover:border-[#063B8D]/50 text-[#063B8D]"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  isCreatingRole ? "bg-[#063B8D] text-white" : "bg-[#063B8D]/10 text-[#063B8D]"
                }`}
              >
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold">
                {isCreatingRole ? "Creating New Role..." : "+ Create New Role"}
              </span>
            </button>
          </div>

          {/* Inline Custom Role Input Drawer (appears only when "+ Create New Role" is active) */}
          {isCreatingRole && (
            <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/20 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#042A66]/70 mb-1">
                  New Department Role Title *
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Harbor Dispatch Lead, Cold-Chain Packer, Billing Desk"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingRole(false);
                    setNewRoleName("");
                  }}
                  className="px-4 py-2.5 rounded-full bg-white text-[#042A66] border border-[#063B8D]/15 text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={creatingRole || !newRoleName.trim()}
                  onClick={handleCreateCustomRole}
                  className="px-5 py-2.5 rounded-full bg-[#063B8D] text-white text-xs font-bold hover:bg-[#042A66] disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {creatingRole ? "Saving Role..." : "Save Role"}
                </button>
              </div>
            </div>
          )}

          {/* Embedded Permission Matrix Panel */}
          <div className="rounded-2xl border border-[#063B8D]/12 bg-[#F8FAFE] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div>
                <div className="font-sans font-bold text-[#042A66] text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#063B8D]" />
                  <span>
                    Permissions for{" "}
                    <span className="text-[#063B8D]">
                      {isCreatingRole ? newRoleName.trim() || "New Role" : selectedRole?.role_name || "Role"}
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#063B8D]/15 text-[11px] text-[#063B8D]">
                    {draftPerms.length}/{permissions.length} active
                  </span>
                </div>
                <p className="text-[11px] text-[#042A66]/60 mt-0.5">
                  Toggle checkboxes below to control which admin modules and actions this role can access.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftPerms(permissions.map((p) => p.perm_key))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#063B8D]/10 text-[#063B8D] border border-[#063B8D]/15 text-xs font-bold transition-colors"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setDraftPerms([])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-red-50 text-red-700 border border-red-200 text-xs font-bold transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                  Clear All
                </button>
                {!isCreatingRole && selectedRole && (
                  <button
                    type="button"
                    disabled={savingMatrix || !matrixDirty}
                    onClick={handleSaveRolePermissions}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      matrixDirty
                        ? "bg-[#063B8D] text-white hover:bg-[#042A66] shadow-sm"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingMatrix ? "Saving..." : matrixDirty ? "Save Permissions" : "Synced"}
                  </button>
                )}
              </div>
            </div>

            {/* Module Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveModuleFilter("ALL")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                  activeModuleFilter === "ALL"
                    ? "bg-[#063B8D] text-white"
                    : "bg-white text-[#042A66]/75 border border-[#063B8D]/10 hover:text-[#042A66]"
                }`}
              >
                All ({permissions.length})
              </button>
              {groupedPermissions.map((mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModuleFilter(mod.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      activeModuleFilter === mod.id
                        ? "bg-[#063B8D] text-white"
                        : "bg-white text-[#042A66]/75 border border-[#063B8D]/10 hover:text-[#042A66]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {mod.label} ({mod.items.length})
                  </button>
                );
              })}
            </div>

            {/* Compact 2-Col Permission Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleGroups.map((group) => {
                const GroupIcon = group.icon;
                return (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-[#063B8D]/10 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-[#063B8D]/10 pb-2">
                      <div className="flex items-center gap-2">
                        <GroupIcon className="w-4 h-4 text-[#063B8D]" />
                        <span className="font-sans font-bold text-xs uppercase tracking-wider text-[#042A66]">
                          {group.label}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#063B8D]">
                        {group.items.filter((p) => draftPerms.includes(p.perm_key)).length}/{group.items.length}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {group.items.map((perm) => {
                        const checked = draftPerms.includes(perm.perm_key);
                        return (
                          <label
                            key={perm.id}
                            className={`flex items-start gap-2.5 p-2 rounded-xl cursor-pointer transition-colors border ${
                              checked
                                ? "bg-[#F0F5FC]/70 border-[#063B8D]/25"
                                : "bg-transparent border-transparent hover:bg-[#F8FAFE]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleDraftPerm(perm.perm_key)}
                              className="mt-0.5 w-4 h-4 accent-[#063B8D] rounded cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#042A66] leading-snug">
                                {formatPermTitle(perm.perm_key)}
                              </p>
                              <p className="text-[11px] text-[#042A66]/60 leading-snug mt-0.5">
                                {perm.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit Staff Form */}
        <div className="pt-3 border-t border-[#063B8D]/10 flex flex-wrap items-center justify-end gap-3">
          {editingStaffId && (
            <button
              type="button"
              onClick={resetStaffForm}
              className="px-5 py-2.5 rounded-full bg-[#F0F5FC] text-[#042A66] text-xs font-bold hover:bg-[#063B8D]/10"
            >
              Reset Form
            </button>
          )}
          <button
            type="submit"
            disabled={savingStaff}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#063B8D] text-white text-sm font-bold hover:bg-[#042A66] disabled:opacity-50 shadow-sm transition-colors"
          >
            {editingStaffId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {savingStaff
              ? "Saving..."
              : editingStaffId
              ? "Save Staff Profile & Role"
              : "Provision Staff Account"}
          </button>
        </div>
      </form>

      {/* Staff Directory Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#063B8D]/10 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="font-sans font-bold text-[#042A66] text-base">Seafood Staff Directory</div>
            <p className="text-xs text-[#042A66]/60">
              Showing {filteredStaff.length} of {(adminStaff || []).length} team accounts
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#042A66]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Staff ID, name, username, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-9 pr-4 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15 text-xs text-[#042A66] focus:outline-none focus:border-[#063B8D]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15 text-xs font-bold text-[#042A66] focus:outline-none"
            >
              <option value="ALL">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.role_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#063B8D]/10 text-[#042A66]/55 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-2">Staff ID</th>
                <th className="py-3 px-2">Staff Member</th>
                <th className="py-3 px-2">Username</th>
                <th className="py-3 px-2">Phone</th>
                <th className="py-3 px-2">Assigned Role</th>
                <th className="py-3 px-2">Permissions</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#063B8D]/10">
              {filteredStaff.map((staff) => {
                const isRootOwner = staff.username === "owner_sea";
                const isActive = staff.is_active !== 0;
                const staffRoleKey = staff.role_key || roles.find((r) => r.id === staff.role_id)?.role_key;
                const permCount = (rolePermissions[staffRoleKey] || []).length;

                return (
                  <tr key={staff.id} className="hover:bg-[#F8FAFE] transition-colors">
                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] font-mono font-bold text-[11px]">
                        {staff.staff_code || `SEA-${String(staff.id).padStart(3, "0")}`}
                      </span>
                    </td>

                    <td className="py-3.5 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#063B8D] text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                          {getInitials(staff.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[#042A66] flex items-center gap-1.5">
                            <span className="truncate">{staff.name}</span>
                            {isRootOwner && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                <Crown className="w-2.5 h-2.5" />
                                Owner
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-2 font-mono text-[#042A66]/75 whitespace-nowrap">
                      @{staff.username}
                    </td>

                    <td className="py-3.5 px-2 text-[#042A66]/75 whitespace-nowrap">
                      {staff.phone || <span className="text-[#042A66]/35">—</span>}
                    </td>

                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <select
                        disabled={isRootOwner}
                        value={staff.role_id || ""}
                        onChange={(e) =>
                          handleUpdateStaffInline(
                            staff.id,
                            { role_id: Number(e.target.value) },
                            `Updated role for ${staff.name}`
                          )
                        }
                        className="px-3 py-1.5 rounded-full bg-[#F0F5FC] border border-[#063B8D]/15 text-xs font-bold text-[#042A66] disabled:opacity-65 focus:outline-none"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.role_name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          if (staff.role_id) {
                            setIsCreatingRole(false);
                            setStaffForm((prev) => ({ ...prev, role_id: staff.role_id }));
                            topCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                          }
                        }}
                        className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px] transition-colors"
                        title="Click to inspect & edit permissions for this role"
                      >
                        {permCount} perms
                      </button>
                    </td>

                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isRootOwner}
                        onClick={() =>
                          handleUpdateStaffInline(
                            staff.id,
                            { is_active: !isActive },
                            `${staff.name} marked ${!isActive ? "Active" : "Suspended"}`
                          )
                        }
                        className={`px-3 py-1 rounded-full font-bold text-[11px] transition-colors disabled:opacity-75 ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-red-100 text-red-700 hover:bg-red-200"
                        }`}
                      >
                        {isActive ? "Active" : "Suspended"}
                      </button>
                    </td>

                    <td className="py-3.5 px-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEditStaff(staff)}
                          className="p-2 rounded-full bg-[#F0F5FC] text-[#063B8D] hover:bg-[#063B8D] hover:text-white transition-colors"
                          title="Edit staff profile & role"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(staff);
                            setResetPasswordVal("");
                            setShowResetPwd(false);
                          }}
                          className="p-2 rounded-full bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white transition-colors"
                          title="Reset password"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>

                        {!isRootOwner &&
                          (confirmDeleteId === staff.id ? (
                            <div className="inline-flex items-center gap-1 bg-red-50 px-2 py-1 rounded-full">
                              <button
                                type="button"
                                onClick={() => handleDeleteStaff(staff.id)}
                                className="text-[11px] font-bold text-red-700 hover:underline"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[11px] font-semibold text-[#042A66]/60"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(staff.id)}
                              className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                              title="Remove staff member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredStaff.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#042A66]/55 text-xs">
                    No Seafood staff accounts match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-[#042A66]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleResetStaffPassword}
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-xl border border-[#063B8D]/15 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#063B8D]" />
                <span className="font-sans font-bold text-[#042A66] text-sm">Reset Staff Password</span>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 rounded-full hover:bg-[#F0F5FC] text-[#042A66]/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#042A66]/70">
              Set a new password for <span className="font-bold text-[#042A66]">{resetTarget.name}</span> (@{resetTarget.username}).
            </p>

            <div className="relative">
              <input
                type={showResetPwd ? "text" : "password"}
                required
                autoFocus
                placeholder="Enter new password"
                value={resetPasswordVal}
                onChange={(e) => setResetPasswordVal(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 text-sm text-[#042A66] focus:outline-none focus:border-[#063B8D]"
              />
              <button
                type="button"
                onClick={() => setShowResetPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#042A66]/50 hover:text-[#063B8D]"
              >
                {showResetPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-full bg-[#F0F5FC] text-[#042A66] text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#063B8D] text-white text-xs font-bold hover:bg-[#042A66]"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
