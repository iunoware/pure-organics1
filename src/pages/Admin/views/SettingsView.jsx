import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Users,
  ShieldCheck,
  MessageCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Key,
  Phone,
  Mail,
  UserCheck,
  Lock,
  Send,
  Save,
  Check,
  AlertCircle,
  Clock,
  Search,
  Building2,
  MapPin,
  FileText,
  Globe,
  Store,
  Sparkles,
  Filter,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
  CheckSquare,
  Square,
  Crown,
  LayoutDashboard,
  Boxes,
  ShoppingBag,
  Users2,
  Banknote,
  TrendingUp,
  Warehouse,
  Truck,
  Palette,
  Settings,
} from "lucide-react";
import {
  useStore,
  DEFAULT_ROLES,
  DEFAULT_ROLE_PERMISSIONS_MAP,
  DEFAULT_MASTER_PERMISSIONS,
} from "../../../context/storecontext";
import PermissionGuard from "../../../components/PermissionGuard";

// Module icon mapping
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
  { label: "Emerald", value: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { label: "Blue", value: "bg-blue-100 text-blue-800 border-blue-300" },
  { label: "Amber", value: "bg-amber-100 text-amber-800 border-amber-300" },
  { label: "Purple", value: "bg-purple-100 text-purple-800 border-purple-300" },
  { label: "Teal", value: "bg-teal-100 text-teal-800 border-teal-300" },
  { label: "Rose", value: "bg-rose-100 text-rose-800 border-rose-300" },
  { label: "Indigo", value: "bg-indigo-100 text-indigo-800 border-indigo-300" },
];

export default function SettingsView({ subTab = "staff_role", showToast }) {
  const {
    staffMembers = [],
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    fetchStaffMembers,
    whatsappTemplates = {},
    updateWhatsAppTemplate,
    roles = DEFAULT_ROLES,
    createRole,
    deleteRole,
    rolePermissions = DEFAULT_ROLE_PERMISSIONS_MAP,
    saveRolePermissions,
    fetchRolePermissions,
    cmsData = {},
    saveCMSSection,
  } = useStore();

  const formRef = useRef(null);

  // Group master permissions by module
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

  // ─────────────────────────────────────────────────────────────────────────
  // ALL-IN-ONE PROVISIONING FORM STATE
  // ─────────────────────────────────────────────────────────────────────────
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [directoryPasswordMap, setDirectoryPasswordMap] = useState({});

  // Employee Identity
  const [staffId, setStaffId] = useState(`EMP-00${staffMembers.length + 1}`);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("Active");

  // Role Configuration: Only SUPER_ADMIN is a system role; all other roles created dynamically by user
  const [roleMode, setRoleMode] = useState("existing"); // "existing" or "new"
  const [selectedRoleId, setSelectedRoleId] = useState(() => roles[0]?.id || "SUPER_ADMIN");

  // New Custom Role Fields (inline)
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleId, setNewRoleId] = useState("");
  const [newRoleColor, setNewRoleColor] = useState(COLOR_CHOICES[4].value);
  const [newRoleDesc, setNewRoleDesc] = useState("");

  // Granular Checkbox Matrix State (36 keys)
  const [selectedPermKeys, setSelectedPermKeys] = useState(() => {
    const initRole = roles[0]?.id || "SUPER_ADMIN";
    return (
      rolePermissions[initRole] ||
      DEFAULT_ROLE_PERMISSIONS_MAP[initRole] ||
      DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key)
    );
  });

  // Active Module Filter for Clean Matrix UI
  const [activeModuleFilter, setActiveModuleFilter] = useState("ALL");

  // Search in Directory
  const [directorySearch, setDirectorySearch] = useState("");

  // Keep selectedRoleId synchronized if roles list loads or changes from MySQL
  useEffect(() => {
    if (roleMode === "existing" && roles.length > 0) {
      const exists = roles.some((r) => r.id === selectedRoleId);
      if (!exists) {
        const nextRole = roles[0].id;
        setSelectedRoleId(nextRole);
        const perms =
          rolePermissions[nextRole] ||
          (nextRole === "SUPER_ADMIN" ? DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key) : []);
        setSelectedPermKeys([...perms]);
      }
    }
  }, [roles, rolePermissions, selectedRoleId, roleMode]);

  // When selected existing role changes in form, auto-sync its permissions
  const handleSelectRole = (roleId) => {
    setSelectedRoleId(roleId);
    if (roleId === "SUPER_ADMIN") {
      setSelectedPermKeys(DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key));
    } else {
      const activePerms =
        rolePermissions[roleId] ||
        DEFAULT_ROLE_PERMISSIONS_MAP[roleId] ||
        [];
      setSelectedPermKeys([...activePerms]);
    }
  };

  // Auto-generate identifier from new role name
  const handleNewRoleNameChange = (val) => {
    setNewRoleName(val);
    const sanitized = val
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 35);
    setNewRoleId(sanitized);
  };

  // Toggle single permission key
  const handleToggleKey = (key) => {
    setSelectedPermKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Toggle all keys in a module
  const handleToggleModule = (modPermissions) => {
    const modKeys = modPermissions.map((p) => p.permission_key);
    const allSelected = modKeys.every((k) => selectedPermKeys.includes(k));
    setSelectedPermKeys((prev) => {
      if (allSelected) {
        return prev.filter((k) => !modKeys.includes(k));
      } else {
        return Array.from(new Set([...prev, ...modKeys]));
      }
    });
  };

  // Batch actions
  const handleSelectAllPerms = () => {
    setSelectedPermKeys(DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key));
  };

  const handleDeselectAllPerms = () => {
    setSelectedPermKeys([]);
  };

  const handleResetToRoleDefaults = () => {
    if (selectedRoleId === "SUPER_ADMIN") {
      setSelectedPermKeys(DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key));
    } else {
      const defaults =
        rolePermissions[selectedRoleId] ||
        DEFAULT_ROLE_PERMISSIONS_MAP[selectedRoleId] ||
        [];
      setSelectedPermKeys([...defaults]);
    }
  };

  // Reset form to clean create mode
  const handleResetForm = () => {
    setEditingStaffId(null);
    setStaffId(`EMP-00${staffMembers.length + 1}`);
    setName("");
    setUsername("");
    setPassword("");
    setPhone("");
    setStatus("Active");
    setRoleMode("existing");
    const defaultRole = roles[0]?.id || "SUPER_ADMIN";
    setSelectedRoleId(defaultRole);
    setNewRoleName("");
    setNewRoleId("");
    setNewRoleDesc("");
    const defaultPerms =
      rolePermissions[defaultRole] ||
      (defaultRole === "SUPER_ADMIN" ? DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key) : []);
    setSelectedPermKeys([...defaultPerms]);
  };

  // Dedicated action: Create Role & Permissions Only (without needing staff details)
  const handleCreateRoleOnly = async () => {
    if (!newRoleName.trim()) {
      if (showToast) showToast("⚠️ Please enter a title for the new role.");
      return;
    }
    setIsSubmitting(true);
    try {
      const roleRes = await createRole({
        name: newRoleName.trim(),
        roleId: newRoleId.trim() || undefined,
        badge: newRoleName.trim(),
        color: newRoleColor,
        description: newRoleDesc.trim() || `Custom role for ${newRoleName.trim()}`,
        permissions: selectedPermKeys,
      });

      if (roleRes && roleRes.success && roleRes.role) {
        if (showToast) showToast(`✓ Role '${newRoleName.trim()}' created and saved to MySQL!`);
        setSelectedRoleId(roleRes.role.id);
        setRoleMode("existing");
        setNewRoleName("");
        setNewRoleId("");
        setNewRoleDesc("");
        if (typeof fetchRolePermissions === "function") fetchRolePermissions();
      } else {
        throw new Error(roleRes?.message || "Failed to create new role");
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dedicated action: Save modified permissions for currently selected role to MySQL
  const handleSaveCurrentRolePermissions = async () => {
    setIsSubmitting(true);
    try {
      const res = await saveRolePermissions(selectedRoleId, selectedPermKeys);
      if (res && res.success) {
        const rName = roles.find((r) => r.id === selectedRoleId)?.name || selectedRoleId;
        if (showToast) showToast(`✓ Permissions for role '${rName}' saved to MySQL!`);
        if (typeof fetchRolePermissions === "function") fetchRolePermissions();
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ Error saving permissions: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dedicated action: Delete a custom role
  const handleDeleteRole = async (roleIdToDelete, roleName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete custom role "${roleName}"? Any users assigned to this role will be reassigned to Super Admin.`
      )
    ) {
      return;
    }
    try {
      const res = await deleteRole(roleIdToDelete);
      if (res && res.success) {
        if (showToast) showToast(`✓ Role '${roleName}' deleted successfully.`);
        if (selectedRoleId === roleIdToDelete) {
          const fallback = roles.find((r) => r.id !== roleIdToDelete)?.id || "SUPER_ADMIN";
          setSelectedRoleId(fallback);
          const perms =
            rolePermissions[fallback] ||
            (fallback === "SUPER_ADMIN" ? DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key) : []);
          setSelectedPermKeys([...perms]);
        }
        if (typeof fetchRolePermissions === "function") fetchRolePermissions();
        if (typeof fetchStaffMembers === "function") fetchStaffMembers();
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ Failed to delete role: ${err.message}`);
    }
  };

  // Load existing staff into all-in-one form for editing
  const handleLoadStaffForEdit = (staff) => {
    if (staff.role === "SUPER_ADMIN" && (staff.id === 1 || staff.username === "owner")) {
      if (showToast) showToast("Super Admin root account has permanent full system access.");
      return;
    }

    setEditingStaffId(staff.id);
    setStaffId(staff.staff_id || staff.staffId || `EMP-00${staff.id}`);
    setName(staff.name || "");
    setUsername(staff.username || "");
    setPassword(staff.password || "");
    setPhone(staff.phone || "");
    setStatus(staff.status || "Active");
    setRoleMode("existing");

    const effectiveRole = staff.role || roles[0]?.id || "SUPER_ADMIN";
    setSelectedRoleId(effectiveRole);
    const activePerms =
      rolePermissions[effectiveRole] ||
      (effectiveRole === "SUPER_ADMIN" ? DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key) : []);
    setSelectedPermKeys([...activePerms]);

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Submit All-in-One Form
  const handleSubmitAllInOne = async (e) => {
    e.preventDefault();

    if (!name.trim() || !username.trim() || !password.trim()) {
      if (roleMode === "new" && newRoleName.trim()) {
        if (showToast)
          showToast(
            "⚠️ Enter Staff name, username & password to create an employee account, or click 'Save & Create Role in Database' above to save this role only."
          );
      } else {
        if (showToast) showToast("⚠️ Name, Login Username, and Password are required.");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      let finalRoleId = selectedRoleId;

      // 1. If defining a new custom role, create it first
      if (roleMode === "new") {
        if (!newRoleName.trim()) {
          if (showToast) showToast("⚠️ Please enter a name for the new role.");
          setIsSubmitting(false);
          return;
        }

        const roleRes = await createRole({
          name: newRoleName.trim(),
          roleId: newRoleId.trim() || undefined,
          badge: newRoleName.trim(),
          color: newRoleColor,
          description: newRoleDesc.trim() || `Specialized access for ${newRoleName.trim()}`,
          permissions: selectedPermKeys,
        });

        if (roleRes && roleRes.success && roleRes.role) {
          finalRoleId = roleRes.role.id;
        } else {
          throw new Error(roleRes?.message || "Failed to create new role");
        }
      } else {
        // 2. Save any adjusted permissions directly to this role in MySQL
        await saveRolePermissions(finalRoleId, selectedPermKeys);
      }

      // 3. Save / Update Staff Member in MySQL
      const staffPayload = {
        staff_id: staffId.trim(),
        name: name.trim(),
        username: username.trim().toLowerCase(),
        password: password.trim(),
        role: finalRoleId,
        phone: phone.trim(),
        status: status,
      };

      if (editingStaffId) {
        const updateRes = await updateStaffMember(editingStaffId, staffPayload);
        if (updateRes && updateRes.success) {
          if (showToast) showToast(`✓ Staff member '${name}' and permissions updated live!`);
        }
      } else {
        const addRes = await addStaffMember(staffPayload);
        if (addRes && addRes.success) {
          if (showToast) showToast(`✓ Staff member '${name}' created with ${selectedPermKeys.length} permissions!`);
        }
      }

      if (typeof fetchStaffMembers === "function") fetchStaffMembers();
      if (typeof fetchRolePermissions === "function") fetchRolePermissions();

      handleResetForm();
    } catch (err) {
      console.error("Error provisioning staff and permissions:", err);
      if (showToast) showToast(`⚠️ Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete staff member
  const handleDeleteStaff = async (staff) => {
    if (staff.role === "SUPER_ADMIN" || staff.id === 1) {
      if (showToast) showToast("Super Admin root account cannot be deleted.");
      return;
    }

    if (confirm(`Are you sure you want to remove staff member '${staff.name}'?`)) {
      try {
        await deleteStaffMember(staff.id);
        if (showToast) showToast(`✓ Staff member '${staff.name}' removed.`);
        if (editingStaffId === staff.id) handleResetForm();
      } catch (err) {
        if (showToast) showToast(`⚠️ Failed to delete staff: ${err.message}`);
      }
    }
  };

  // Filter modules for matrix
  const displayedModules = activeModuleFilter === "ALL"
    ? modules
    : modules.filter((m) => m.name === activeModuleFilter);

  const totalMasterCount = DEFAULT_MASTER_PERMISSIONS.length || 36;
  const totalSelectedCount = selectedPermKeys.length;
  const percentageGranted = Math.round((totalSelectedCount / totalMasterCount) * 100);

  // Filtered staff directory list
  const filteredStaff = staffMembers.filter((s) => {
    if (!directorySearch.trim()) return true;
    const q = directorySearch.toLowerCase().trim();
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.username || "").toLowerCase().includes(q) ||
      (s.staff_id || s.staffId || "").toLowerCase().includes(q) ||
      (s.phone || "").toLowerCase().includes(q)
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // TAB 2: STORE & MILL PROFILE STATE
  // ─────────────────────────────────────────────────────────────────────────
  const initialFooter = cmsData?.footer || {};
  const [profileForm, setProfileForm] = useState({
    brandName: initialFooter.brandName || "Valgam - Pure Organics",
    tagline: initialFooter.tagline || "Native Agro Harvests Dispatched Straight From South Indian Farms & Wood Mills",
    phone: initialFooter.phone || "+91 94870 91074",
    whatsapp: initialFooter.whatsapp || "+91 94870 91074",
    email: initialFooter.email || "care@valgam.in",
    address: initialFooter.address || "Vaagai Mill Compound, Tenkasi Main Road, Ambasamudram, Tirunelveli - 627401",
    fssai: initialFooter.fssai || "FSSAI Lic. No: 12423008000412",
    operatingHours: "Mon - Sat: 8:00 AM - 8:30 PM IST",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (cmsData?.footer) {
      setProfileForm((prev) => ({
        ...prev,
        brandName: cmsData.footer.brandName || prev.brandName,
        tagline: cmsData.footer.tagline || prev.tagline,
        phone: cmsData.footer.phone || prev.phone,
        whatsapp: cmsData.footer.whatsapp || prev.whatsapp,
        email: cmsData.footer.email || prev.email,
        address: cmsData.footer.address || prev.address,
        fssai: cmsData.footer.fssai || prev.fssai,
      }));
    }
  }, [cmsData?.footer]);

  const handleSaveStoreProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const updatedFooter = {
        ...(cmsData?.footer || {}),
        brandName: profileForm.brandName,
        tagline: profileForm.tagline,
        phone: profileForm.phone,
        whatsapp: profileForm.whatsapp,
        email: profileForm.email,
        address: profileForm.address,
        fssai: profileForm.fssai,
      };

      if (typeof saveCMSSection === "function") {
        await saveCMSSection("footer", updatedFooter);
      }
      if (showToast) showToast("✓ Store & Mill Profile saved and synced with live storefront!");
    } catch (err) {
      if (showToast) showToast("⚠️ Error saving profile: " + err.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // TAB 3: WHATSAPP TEMPLATE EDITOR STATE
  // ─────────────────────────────────────────────────────────────────────────
  const [selectedTemplateKey, setSelectedTemplateKey] = useState("order_placed");

  const getTemplateString = (key, tmpls = whatsappTemplates) => {
    const val = tmpls ? tmpls[key] : null;
    if (!val) return "";
    if (typeof val === "string") return val;
    return val.template || "";
  };

  const [templateText, setTemplateText] = useState(() =>
    getTemplateString("order_placed", whatsappTemplates)
  );

  useEffect(() => {
    setTemplateText(getTemplateString(selectedTemplateKey, whatsappTemplates));
  }, [selectedTemplateKey, whatsappTemplates]);

  const handleSaveTemplate = () => {
    updateWhatsAppTemplate(selectedTemplateKey, {
      template: templateText,
      active: true,
    });
    if (showToast) showToast("✓ WhatsApp notification template saved and synced live!");
  };

  const handleInsertVariable = (varName) => {
    setTemplateText((prev) => `${prev} {${varName}}`);
  };

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12">
      {/* ─────────────────────────────────────────────────────────────
          VIEW A: STAFF & ROLE RBAC CONSOLE (subTab === 'staff_role')
      ───────────────────────────────────────────────────────────── */}
      {subTab === "staff_role" && (
        <div className="space-y-6">
          {/* Top Overview Strip */}
          <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#ECF9E5] text-[#409715] flex items-center justify-center border border-[#409715]/20 shadow-xs shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-stone-900 tracking-tight">
                    Staff Credentials & Role Access (RBAC)
                  </h2>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#409715] text-white uppercase tracking-wider">
                    All-in-One Console
                  </span>
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  Create employee accounts, assign or define custom roles, and configure system permissions in one complete console.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-700">
                <Users className="w-3.5 h-3.5 text-[#409715]" />
                <span>{staffMembers.length} Team Accounts</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-[#409715]/20 text-xs font-bold text-[#409715]">
                <span className="w-2 h-2 rounded-full bg-[#409715] animate-pulse" />
                <span>MySQL Connected</span>
              </div>
            </div>
          </div>

          {/* ── THE MASTER ALL-IN-ONE PROVISIONING CONSOLE ────────────── */}
          <form ref={formRef} onSubmit={handleSubmitAllInOne} className="space-y-6">
            
            {/* STEP 1: EMPLOYEE IDENTITY & LOGIN CREDENTIALS */}
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#ECF9E5] text-[#409715] flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-stone-900 uppercase tracking-wider">
                      Employee Identity & Login Credentials
                    </h3>
                    <p className="text-[11px] text-stone-400 font-medium">
                      Define the username and password used by staff to log in at /admin.
                    </p>
                  </div>
                </div>

                {editingStaffId ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-xl bg-amber-100 text-amber-800 border border-amber-300">
                      Editing Staff ID: {staffId}
                    </span>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    New Account
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Staff ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    placeholder="EMP-001"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Login Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ramesh_ops"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Login Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="SecretPass123"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                      title={showPassword ? "Hide Password" : "Show Password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9840123456"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Account Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-800 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                  >
                    <option value="Active">Active (Permitted to Log In)</option>
                    <option value="On Leave">On Leave (Temporarily Locked)</option>
                    <option value="Inactive">Inactive (Disabled)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* STEP 2: DEPARTMENT ROLE SELECTION & INLINE CREATION */}
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#ECF9E5] text-[#409715] flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-stone-900 uppercase tracking-wider">
                      Department Role Assignment
                    </h3>
                    <p className="text-[11px] text-stone-400 font-medium">
                      Select an existing role to auto-populate privileges, or define a new custom role.
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center p-1 rounded-xl bg-stone-100 border border-stone-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setRoleMode("existing")}
                    className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      roleMode === "existing"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-500 hover:text-stone-900"
                    }`}
                  >
                    Choose Existing Role
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoleMode("new")}
                    className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      roleMode === "new"
                        ? "bg-[#409715] text-white shadow-xs"
                        : "text-stone-500 hover:text-stone-900"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Create New Role</span>
                  </button>
                </div>
              </div>

              {roleMode === "existing" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {roles.map((r) => {
                    const isSelected = selectedRoleId === r.id;
                    const activePermCount = (
                      rolePermissions[r.id] ||
                      (r.id === "SUPER_ADMIN" ? DEFAULT_MASTER_PERMISSIONS.map((p) => p.permission_key) : [])
                    ).length;

                    return (
                      <div
                        key={r.id}
                        onClick={() => handleSelectRole(r.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? "bg-emerald-50/80 border-[#409715] ring-2 ring-[#409715]/20 shadow-xs"
                            : "bg-stone-50/50 hover:bg-stone-100/70 border-stone-200"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                                r.color || "bg-stone-100 text-stone-800 border-stone-200"
                              }`}
                            >
                              {r.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {r.is_system ? (
                                <span className="text-[9px] font-bold text-stone-400">System</span>
                              ) : (
                                <>
                                  <span className="text-[9px] font-bold text-teal-600">Custom</span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteRole(r.id, r.name);
                                    }}
                                    className="p-1 text-stone-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                                    title={`Delete custom role '${r.name}'`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-stone-600 font-medium line-clamp-2 pt-1">
                            {r.description || "Configurable role with specialized departmental privileges."}
                          </p>
                        </div>

                        <div className="pt-2 mt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                          <span className="text-stone-400 font-medium">Default Privileges:</span>
                          <span className="font-extrabold text-stone-800">
                            {activePermCount} / {totalMasterCount}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Action: Add New Custom Role */}
                  <button
                    type="button"
                    onClick={() => {
                      setRoleMode("new");
                      setSelectedPermKeys([]);
                    }}
                    className="p-4 rounded-2xl border-2 border-dashed border-stone-200 hover:border-[#409715] hover:bg-emerald-50/30 transition-all flex flex-col items-center justify-center text-center gap-2 cursor-pointer min-h-[110px]"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#409715] flex items-center justify-center font-bold">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-stone-800 block">+ Add New Custom Role</span>
                      <span className="text-[10px] text-stone-400">Define role & permissions</span>
                    </div>
                  </button>
                </div>
              ) : (
                /* Inline New Role Definition */
                <div className="p-4 rounded-2xl bg-emerald-50/40 border border-[#409715]/30 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-stone-900 block">
                        Define Brand-New Custom Role (Saved to MySQL)
                      </span>
                      <span className="text-[11px] text-stone-500">
                        Create the role definition here. Choose permissions in Step 3 below.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleMode("existing")}
                      className="text-xs text-stone-400 hover:text-stone-700 underline font-medium cursor-pointer"
                    >
                      Cancel new role
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Role Title *
                      </label>
                      <input
                        type="text"
                        required={roleMode === "new"}
                        value={newRoleName}
                        onChange={(e) => handleNewRoleNameChange(e.target.value)}
                        placeholder="e.g. Accounts & Billing"
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        System Role Code
                      </label>
                      <input
                        type="text"
                        value={newRoleId}
                        onChange={(e) => setNewRoleId(e.target.value.toUpperCase())}
                        placeholder="ACCOUNTS_BILLING"
                        className="w-full px-3 py-2 bg-stone-100 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-800"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Badge Swatch
                      </label>
                      <select
                        value={newRoleColor}
                        onChange={(e) => setNewRoleColor(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-bold text-stone-800 cursor-pointer"
                      >
                        {COLOR_CHOICES.map((c) => (
                          <option key={c.label} value={c.value}>
                            {c.label} Swatch
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Role Operational Scope
                    </label>
                    <input
                      type="text"
                      value={newRoleDesc}
                      onChange={(e) => setNewRoleDesc(e.target.value)}
                      placeholder="e.g. Manages UPI reconciliation, invoices, and supplier payouts"
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-800"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-emerald-200/60">
                    <p className="text-[11px] text-stone-600 font-medium">
                      Select desired capability checkboxes in Step 3 below, then save this role to MySQL.
                    </p>
                    <button
                      type="button"
                      disabled={isSubmitting || !newRoleName.trim()}
                      onClick={handleCreateRoleOnly}
                      className="px-4 py-2 bg-[#409715] hover:bg-[#337A10] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save & Create Role in Database</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* STEP 3: GRANULAR SYSTEM PERMISSIONS MATRIX */}
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#ECF9E5] text-[#409715] flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-stone-900 uppercase tracking-wider">
                      Granular System Capabilities Matrix
                    </h3>
                    <p className="text-[11px] text-stone-400 font-medium">
                      Check or uncheck individual privileges. Filter by module or view all 36 capabilities.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-[#409715] bg-emerald-50 px-3 py-1.5 rounded-xl border border-[#409715]/20">
                    {totalSelectedCount} / {totalMasterCount} Capabilities Granted ({percentageGranted}%)
                  </span>
                  <div className="w-24 h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full bg-[#409715] rounded-full transition-all duration-300"
                      style={{ width: `${percentageGranted}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Batch Controls & Module Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Module Pill Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveModuleFilter("ALL")}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeModuleFilter === "ALL"
                        ? "bg-stone-900 text-white shadow-xs"
                        : "bg-stone-100 hover:bg-stone-200/70 text-stone-600"
                    }`}
                  >
                    All Modules ({modules.length})
                  </button>
                  {modules.map((m) => {
                    const modKeys = m.permissions.map((p) => p.permission_key);
                    const enabled = modKeys.filter((k) => selectedPermKeys.includes(k)).length;
                    const isCurrent = activeModuleFilter === m.name;

                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => setActiveModuleFilter(m.name)}
                        className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          isCurrent
                            ? "bg-[#409715] text-white font-bold shadow-xs"
                            : "bg-stone-100 hover:bg-stone-200/70 text-stone-600"
                        }`}
                      >
                        <span>{m.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                            isCurrent ? "bg-white/20 text-white" : "bg-stone-200 text-stone-600"
                          }`}
                        >
                          {enabled}/{m.permissions.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Batch Actions */}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  {roleMode === "existing" && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleSaveCurrentRolePermissions}
                      className="px-3 py-1.5 rounded-xl bg-[#409715] hover:bg-[#337A10] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      title="Save checked permissions for this role directly to MySQL"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Role Permissions</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSelectAllPerms}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-[#409715]" />
                    <span>Select All</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToRoleDefaults}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                    <span>Role Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeselectAllPerms}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Square className="w-3.5 h-3.5 text-stone-400" />
                    <span>Clear All</span>
                  </button>
                </div>
              </div>

              {/* Module Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedModules.map((mod) => {
                  const ModIcon = mod.icon;
                  const modKeys = mod.permissions.map((p) => p.permission_key);
                  const enabledInMod = modKeys.filter((k) => selectedPermKeys.includes(k)).length;
                  const isAllModActive = enabledInMod === mod.permissions.length;

                  return (
                    <div
                      key={mod.name}
                      className="bg-stone-50/60 rounded-2xl border border-stone-200/90 p-4 space-y-3 transition-all hover:bg-stone-50"
                    >
                      {/* Module Header Bar */}
                      <div className="flex items-center justify-between pb-2 border-b border-stone-200/70">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-white text-stone-700 border border-stone-200 flex items-center justify-center">
                            <ModIcon className="w-3.5 h-3.5 text-stone-800" />
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-stone-900">{mod.name}</p>
                            <span className="text-[10px] font-bold text-stone-400">
                              {enabledInMod} of {mod.permissions.length} active
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleModule(mod.permissions)}
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border cursor-pointer transition-colors ${
                            isAllModActive
                              ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                              : "bg-emerald-50 text-[#409715] border-[#409715]/30 hover:bg-emerald-100"
                          }`}
                        >
                          {isAllModActive ? "Deselect All" : "Grant All"}
                        </button>
                      </div>

                      {/* Capabilities List */}
                      <div className="space-y-2">
                        {mod.permissions.map((perm) => {
                          const isChecked = selectedPermKeys.includes(perm.permission_key);
                          const badge = ACTION_BADGES[perm.action_type] || ACTION_BADGES.action;

                          return (
                            <label
                              key={perm.permission_key}
                              className={`flex items-start gap-2.5 p-2 rounded-xl border cursor-pointer transition-all ${
                                isChecked
                                  ? "bg-white border-[#409715]/40 shadow-2xs"
                                  : "bg-white/40 hover:bg-white border-transparent"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleKey(perm.permission_key)}
                                className="mt-0.5 w-4 h-4 rounded text-[#409715] focus:ring-[#409715] accent-[#409715] cursor-pointer"
                              />
                              <div className="flex-1 leading-tight">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-stone-800">
                                    {perm.label}
                                  </span>
                                  <span
                                    className={`text-[9px] font-mono font-extrabold px-1.5 py-0.2 rounded border ${badge.style}`}
                                  >
                                    {badge.label}
                                  </span>
                                </div>
                                <p className="text-[10px] text-stone-500 font-medium mt-0.5 line-clamp-1">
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

            {/* UNIFIED SUBMIT ACTION BAR */}
            <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-stone-500 font-medium">
                {editingStaffId ? (
                  <span className="text-amber-700 font-bold">
                    ⚠ Updating existing staff member and applying altered permissions immediately.
                  </span>
                ) : (
                  <span>
                    ✓ Staff credentials and granted permissions will be saved in MySQL and activated live.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset Form
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-[#409715] hover:bg-[#337A10] disabled:opacity-50 text-white text-xs font-extrabold shadow-md shadow-[#409715]/25 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? "Saving & Provisioning..."
                      : editingStaffId
                      ? "Update Staff & Save Access"
                      : "✓ Save & Grant Staff Access"}
                  </span>
                </button>
              </div>
            </div>
          </form>

          {/* ── REGISTERED STAFF DIRECTORY & LIVE GOVERNANCE TABLE ───── */}
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900">
                  Registered Staff Directory & Live Governance
                </h3>
                <p className="text-xs text-stone-400 font-medium">
                  Click 'Edit & Load' on any team member to load their details and permissions directly into the console above.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter by name, user, phone..."
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                />
              </div>
            </div>

            <div className="border border-stone-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50/80 text-stone-500 uppercase tracking-wider font-bold border-b border-stone-200">
                  <tr>
                    <th className="py-3.5 px-4">Staff Member</th>
                    <th className="py-3.5 px-4">Login Username</th>
                    <th className="py-3.5 px-4">Password</th>
                    <th className="py-3.5 px-4">Contact Phone</th>
                    <th className="py-3.5 px-4">Department Role</th>
                    <th className="py-3.5 px-4">Granted Access</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-6 text-stone-400 font-medium">
                        No staff members found matching the search query.
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((staff) => {
                      const isRootSuperAdmin = staff.role === "SUPER_ADMIN" && (staff.id === 1 || staff.username === "owner");
                      const roleObj = roles.find((r) => r.id === staff.role) || {
                        name: staff.role,
                        color: "bg-stone-100 text-stone-800 border-stone-200",
                      };
                      const isRevealed = directoryPasswordMap[staff.id];
                      const activePermCount = isRootSuperAdmin
                        ? totalMasterCount
                        : (rolePermissions[staff.role] || DEFAULT_ROLE_PERMISSIONS_MAP[staff.role] || []).length;
                      const initials = (staff.name || "ST")
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <tr
                          key={staff.id}
                          className={`transition-colors ${
                            editingStaffId === staff.id ? "bg-amber-50/70" : "hover:bg-stone-50/60"
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#ECF9E5] text-[#409715] border border-[#409715]/20 flex items-center justify-center font-bold text-xs shrink-0">
                                {initials}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-stone-900">{staff.name}</p>
                                  {isRootSuperAdmin && (
                                    <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" title="Permanent Root Super Admin" />
                                  )}
                                </div>
                                <p className="text-[11px] font-mono text-stone-400">
                                  {staff.staff_id || staff.staffId || `EMP-00${staff.id}`}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono font-bold text-emerald-800">
                            {staff.username}
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-stone-700">
                                {isRevealed ? staff.password : "••••••••"}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setDirectoryPasswordMap((prev) => ({
                                    ...prev,
                                    [staff.id]: !prev[staff.id],
                                  }))
                                }
                                className="text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
                                title={isRevealed ? "Hide Password" : "Show Password"}
                              >
                                {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-stone-600 font-medium">
                            {staff.phone || "N/A"}
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${roleObj.color}`}
                            >
                              {roleObj.name}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-stone-800 bg-stone-100 px-2.5 py-0.5 rounded-lg border border-stone-200">
                              <ShieldCheck className="w-3 h-3 text-[#409715]" />
                              <span>
                                {activePermCount} / {totalMasterCount}
                              </span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                staff.status === "Active"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-stone-100 text-stone-600"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  staff.status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-stone-400"
                                }`}
                              />
                              {staff.status || "Active"}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {isRootSuperAdmin ? (
                              <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                Root Super Admin
                              </span>
                            ) : (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleLoadStaffForEdit(staff)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-[#409715] border border-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer"
                                  title="Load into Master Console"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  <span>Edit & Load</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteStaff(staff)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="Delete Staff Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW B: STORE & MILL PROFILE (subTab === 'store_profile')
      ───────────────────────────────────────────────────────────── */}
      {subTab === "store_profile" && (
        <form onSubmit={handleSaveStoreProfile} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Fields Left */}
            <div className="lg:col-span-2 space-y-6">
              {/* Brand & Identity Card */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <Store className="w-5 h-5 text-[#409715]" />
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">
                      Brand & Storefront Identity
                    </h3>
                    <p className="text-xs text-stone-400 font-medium">
                      Public store name, tagline, and customer service email.
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Store Brand Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.brandName}
                      onChange={(e) => setProfileForm({ ...profileForm, brandName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="Valgam - Pure Organics"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Store Tagline / Bio
                    </label>
                    <input
                      type="text"
                      value={profileForm.tagline}
                      onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="Native Agro Harvests Dispatched Straight From South Indian Farms & Wood Mills"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Customer Support Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="care@valgam.in"
                    />
                  </div>
                </div>
              </div>

              {/* Customer Contact Helplines */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <Phone className="w-5 h-5 text-[#409715]" />
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">
                      Customer Helplines & WhatsApp
                    </h3>
                    <p className="text-xs text-stone-400 font-medium">
                      Phone numbers displayed on checkout pages, invoices, and shipping labels.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Support Helpline Phone
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="+91 94870 91074"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      WhatsApp Business Support Number
                    </label>
                    <input
                      type="text"
                      value={profileForm.whatsapp}
                      onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="+91 94870 91074"
                    />
                  </div>
                </div>
              </div>

              {/* Mill Facility & Statutory Licences */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <MapPin className="w-5 h-5 text-[#409715]" />
                  <div>
                    <h3 className="font-extrabold text-stone-900 text-sm">
                      Mill Facility & Statutory Licenses
                    </h3>
                    <p className="text-xs text-stone-400 font-medium">
                      Physical production address, FSSAI food license, GST registration.
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Physical Mill Facility Address *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                      placeholder="Vaagai Mill Compound, Tenkasi Main Road, Ambasamudram, Tirunelveli - 627401"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        FSSAI License Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.fssai}
                        onChange={(e) => setProfileForm({ ...profileForm, fssai: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                        placeholder="FSSAI Lic. No: 12423008000412"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Operating Hours
                      </label>
                      <input
                        type="text"
                        value={profileForm.operatingHours}
                        onChange={(e) => setProfileForm({ ...profileForm, operatingHours: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]"
                        placeholder="Mon - Sat: 8:00 AM - 8:30 PM IST"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Preview Card & Save Action */}
            <div className="space-y-6">
              <div className="bg-stone-900 text-white p-6 rounded-3xl shadow-lg border border-stone-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#409715]">
                    LIVE STOREFRONT FOOTER
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                    Customer View
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <h4 className="font-extrabold text-base text-white">
                      {profileForm.brandName || "Valgam - Pure Organics"}
                    </h4>
                    <p className="text-stone-400 text-[11px] mt-1 leading-relaxed">
                      {profileForm.tagline}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-800/80 text-[11px] text-stone-300">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#409715] shrink-0 mt-0.5" />
                      <span>{profileForm.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#409715] shrink-0" />
                      <span>{profileForm.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#409715] shrink-0" />
                      <span>{profileForm.email}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-stone-800/80 border border-stone-700/80 flex items-center gap-2.5 mt-3">
                    <ShieldCheck className="w-4 h-4 text-[#409715] shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-stone-400 uppercase">Food Safety Certified</p>
                      <p className="text-[11px] font-mono font-bold text-white">{profileForm.fssai}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-xs space-y-3">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#409715] hover:bg-[#337A10] disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-md shadow-[#409715]/25 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingProfile ? "Saving Profile..." : "Save Store & Mill Profile"}</span>
                </button>
                <p className="text-[11px] text-stone-400 text-center font-medium">
                  Directly syncs to MySQL and updates customer checkout and footer.
                </p>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW C: NOTIFICATIONS & WHATSAPP TEMPLATES (subTab === 'notifications')
      ───────────────────────────────────────────────────────────── */}
      {subTab === "notifications" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Template Selector List */}
          <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-sm space-y-2">
            <h4 className="font-extrabold text-stone-900 text-sm mb-3">
              Automated WhatsApp Triggers
            </h4>

            {[
              { key: "order_placed", label: "1. Order Confirmation", desc: "Sent immediately when order is placed" },
              { key: "order_dispatched", label: "2. Order Dispatched", desc: "Sent when order leaves the mill" },
              { key: "out_for_delivery", label: "3. Out for Delivery", desc: "Sent on morning of delivery" },
              { key: "order_delivered", label: "4. Delivered & Feedback", desc: "Sent when courier marks delivered" },
              { key: "abandoned_cart", label: "5. Abandoned Cart Recovery", desc: "Nudge customer with 10% discount" },
              { key: "ndr_failed_attempt", label: "6. NDR Address Verification", desc: "Sent when delivery fails" },
            ].map((t) => {
              const isSelected = selectedTemplateKey === t.key;

              return (
                <div
                  key={t.key}
                  onClick={() => setSelectedTemplateKey(t.key)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-[#409715] text-white shadow-md shadow-[#409715]/20 border-[#409715]"
                      : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                  }`}
                >
                  <p className="font-bold text-xs">{t.label}</p>
                  <p className={`text-[11px] mt-0.5 font-medium ${isSelected ? "text-emerald-100" : "text-stone-400"}`}>
                    {t.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Template Editor & Preview */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h4 className="font-extrabold text-stone-900 text-base">
                  Edit WhatsApp Template Message
                </h4>
                <p className="text-xs text-stone-500 font-medium">
                  Customize the dynamic message text. Available variables are replaced in real time.
                </p>
              </div>

              <button
                onClick={handleSaveTemplate}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#409715] hover:bg-[#337A10] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save Template</span>
              </button>
            </div>

            {/* Variable Tags Quick Inserters */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                Click to Insert Dynamic Placeholder Tags
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  "customer_name",
                  "order_id",
                  "amount",
                  "courier",
                  "tracking_link",
                  "failure_reason",
                ].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleInsertVariable(v)}
                    className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 border border-stone-200 text-stone-700 font-mono text-[11px] font-bold transition-all cursor-pointer"
                  >
                    +{`{${v}}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Template Message Body
              </label>
              <textarea
                rows={8}
                value={templateText}
                onChange={(e) => setTemplateText(e.target.value)}
                className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl text-xs font-mono text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-[#409715]/20 focus:border-[#409715] leading-relaxed"
              />
            </div>

            {/* Live WhatsApp Bubble Preview */}
            <div className="bg-[#EFEAE2] p-4 rounded-2xl border border-stone-300/80">
              <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                Live Customer WhatsApp Preview
              </div>
              <div className="bg-white p-3.5 rounded-2xl rounded-tl-xs shadow-sm max-w-md text-xs text-stone-800 leading-relaxed font-sans whitespace-pre-wrap">
                {(typeof templateText === "string" ? templateText : String(templateText?.template || ""))
                  .replace(/\{customer_name\}/g, "Ramesh Kumar")
                  .replace(/\{order_id\}/g, "ORD10248")
                  .replace(/\{amount\}/g, "1,250")
                  .replace(/\{courier\}/g, "ST Courier Express")
                  .replace(/\{tracking_link\}/g, "https://valam.in/track?id=ORD10248")
                  .replace(/\{failure_reason\}/g, "Customer phone unreachable")}
                <span className="block text-[9px] text-stone-400 text-right mt-1">12:45 PM ✓✓</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
