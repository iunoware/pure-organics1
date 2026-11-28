const PERMISSIONS = [
  // 1. Dashboard
  {
    permission_key: "dashboard.view",
    module: "Dashboard",
    label: "View Dashboard Overview",
    description: "Access high-level revenue, order volume, live customer count, and sales KPIs",
    action_type: "view",
  },
  {
    permission_key: "dashboard.analytics",
    module: "Dashboard",
    label: "View Sales Analytics & Charts",
    description: "Inspect revenue breakdown graphs, sales distribution, and trend comparisons",
    action_type: "view",
  },

  // 2. Products Catalog
  {
    permission_key: "products.view",
    module: "Products",
    label: "View Products Directory",
    description: "Browse product list, current pricing, inventory badges, and category tags",
    action_type: "view",
  },
  {
    permission_key: "products.create",
    module: "Products",
    label: "Add New Products",
    description: "Publish new organic products with image/video media, weight variants, and pricing",
    action_type: "create",
  },
  {
    permission_key: "products.edit",
    module: "Products",
    label: "Edit Existing Products",
    description: "Modify product pricing, stock availability, nutritional info, and descriptions",
    action_type: "edit",
  },
  {
    permission_key: "products.delete",
    module: "Products",
    label: "Delete / Archive Products",
    description: "Permanently delete or hide products from the active customer storefront",
    action_type: "delete",
  },
  {
    permission_key: "categories.manage",
    module: "Products",
    label: "Manage Categories & Value Combos",
    description: "Add, update, or reorder harvest categories and bundled festival packs",
    action_type: "edit",
  },

  // 3. Orders & Returns
  {
    permission_key: "orders.view",
    module: "Orders",
    label: "View Orders & Invoices",
    description: "Access customer order queue, payment verification, and delivery address details",
    action_type: "view",
  },
  {
    permission_key: "orders.status_update",
    module: "Orders",
    label: "Update Order Status",
    description: "Advance order lifecycle: mark orders as Packed, Shipped, or Delivered",
    action_type: "edit",
  },
  {
    permission_key: "orders.notes",
    module: "Orders",
    label: "Internal Dispatch Notes",
    description: "Add internal courier handover or packaging notes to customer orders",
    action_type: "edit",
  },
  {
    permission_key: "orders.export",
    module: "Orders",
    label: "Export Orders Manifest",
    description: "Download CSV spreadsheet reports of orders and courier shipments",
    action_type: "export",
  },
  {
    permission_key: "returns.view",
    module: "Orders",
    label: "View Returns & Exchanges",
    description: "Monitor customer return requests, damaged bottle claims, and proof photos",
    action_type: "view",
  },
  {
    permission_key: "returns.manage",
    module: "Orders",
    label: "Process Returns & Refunds",
    description: "Approve or reject returns, schedule courier pickups, and authorize store credits",
    action_type: "action",
  },
  {
    permission_key: "abandoned_carts.view",
    module: "Orders",
    label: "View Abandoned Carts",
    description: "Inspect customer drop-offs at checkout and items left behind in carts",
    action_type: "view",
  },
  {
    permission_key: "abandoned_carts.remind",
    module: "Orders",
    label: "Send Cart Recovery Reminders",
    description: "Trigger automated WhatsApp / SMS reminders to customers with abandoned carts",
    action_type: "action",
  },

  // 4. Customers
  {
    permission_key: "customers.view",
    module: "Customers",
    label: "View Customer Directory",
    description: "Access customer names, verified phone numbers, shipping addresses, and lifetime spend",
    action_type: "view",
  },
  {
    permission_key: "customers.export",
    module: "Customers",
    label: "Export Customer Records",
    description: "Export customer contact lists for audit or marketing communications",
    action_type: "export",
  },

  // 5. Finance
  {
    permission_key: "finance.view",
    module: "Finance",
    label: "View Financial Ledger & Margins",
    description: "Inspect net profit/loss, daily revenues, cashflow totals, and bank settlement status",
    action_type: "view",
  },
  {
    permission_key: "finance.create_expense",
    module: "Finance",
    label: "Record Operational Expenses",
    description: "Log farm purchasing expenses, transport bills, warehouse labor, and overheads",
    action_type: "create",
  },
  {
    permission_key: "finance.gateways",
    module: "Finance",
    label: "Configure Payment Gateways & COD",
    description: "Manage Razorpay/PhonePe live credentials and toggle Cash on Delivery rules",
    action_type: "edit",
  },

  // 6. Stocks
  {
    permission_key: "stocks.view",
    module: "Stocks",
    label: "View Real-Time Stocks",
    description: "Monitor warehouse stock levels, low-stock threshold alerts, and replenishment needs",
    action_type: "view",
  },
  {
    permission_key: "stocks.adjust",
    module: "Stocks",
    label: "Quick Stock Adjustment",
    description: "Instantly increment or decrement inventory counts from the live stocks screen",
    action_type: "edit",
  },

  // 7. Inventory
  {
    permission_key: "inventory.expiry_track",
    module: "Inventory",
    label: "Monitor Expiry & Batch Codes",
    description: "Track extraction batch numbers, harvest dates, and shelf-life warning alerts",
    action_type: "view",
  },
  {
    permission_key: "inventory.waste_log",
    module: "Inventory",
    label: "Record Damaged Stock & Wastage",
    description: "Log damaged goods, transport spillages, expired batches, and scrap audits",
    action_type: "create",
  },

  // 8. Logistics
  {
    permission_key: "logistics.view",
    module: "Logistics",
    label: "View Logistics & Shipping Partners",
    description: "Monitor courier allocations (ST Courier, Delhivery, Professional Couriers)",
    action_type: "view",
  },
  {
    permission_key: "logistics.assign",
    module: "Logistics",
    label: "Assign Courier & Generate AWB",
    description: "Allocate shipments to couriers, print shipping labels, and enter tracking numbers",
    action_type: "action",
  },
  {
    permission_key: "logistics.pincodes",
    module: "Logistics",
    label: "Manage Pincodes & Delivery Zones",
    description: "Configure serviceable delivery districts, local hub radiuses, and shipping charges",
    action_type: "edit",
  },
  {
    permission_key: "logistics.ndr_rto",
    module: "Logistics",
    label: "Resolve NDR & Inward RTO Packages",
    description: "Handle non-delivery reports (customer unavailable) and inward returned shipments",
    action_type: "action",
  },

  // 9. CMS Studio
  {
    permission_key: "cms.view",
    module: "CMS Studio",
    label: "View CMS Visual Studio",
    description: "Preview homepage layouts, announcement strips, and festival campaign banners",
    action_type: "view",
  },
  {
    permission_key: "cms.edit",
    module: "CMS Studio",
    label: "Publish Storefront Content",
    description: "Edit top announcement bar, hero banners, traditional mill story, and promo codes",
    action_type: "edit",
  },

  // 10. Nila AI
  {
    permission_key: "nila_ai.view",
    module: "Nila AI",
    label: "View Customer Chat Logs",
    description: "Review automated conversations between shoppers and the Nila AI shopping assistant",
    action_type: "view",
  },
  {
    permission_key: "nila_ai.manage",
    module: "Nila AI",
    label: "Configure AI Knowledge Base",
    description: "Train product recommendations, bilingual FAQ prompts, and cold press details",
    action_type: "edit",
  },

  // 11. Settings & RBAC
  {
    permission_key: "settings.staff_view",
    module: "Settings",
    label: "View Staff Directory",
    description: "Inspect active staff accounts, usernames, assigned departments, and last login dates",
    action_type: "view",
  },
  {
    permission_key: "settings.staff_manage",
    module: "Settings",
    label: "Add & Edit Staff Accounts",
    description: "Create employee login accounts, change passwords, and toggle active status",
    action_type: "action",
  },
  {
    permission_key: "settings.rbac_manage",
    module: "Settings",
    label: "Configure Role Permissions (RBAC Matrix)",
    description: "Dynamically enable or disable module capabilities for all system roles",
    action_type: "action",
  },
  {
    permission_key: "settings.notifications",
    module: "Settings",
    label: "Manage WhatsApp & SMS Notification Templates",
    description: "Edit automated message copy for order confirmation, dispatch, and delivery updates",
    action_type: "edit",
  },

  // 12. Discounts & Offers
  {
    permission_key: "discounts.view",
    module: "Discounts",
    label: "View Coupons & Scratch Leads",
    description: "Inspect active coupons, discount limits, and phone numbers captured from scratch cards",
    action_type: "view",
  },
  {
    permission_key: "discounts.manage",
    module: "Discounts",
    label: "Manage Coupons & Discount Modal",
    description: "Create, edit, or delete coupon codes and toggle the storefront scratch-card popup",
    action_type: "edit",
  },
];

// Default System Roles (Only SUPER_ADMIN is a system default; all other roles are created dynamically by the user)
const DEFAULT_SYSTEM_ROLES = [
  {
    id: "SUPER_ADMIN",
    name: "Super Admin",
    badge: "Full Access",
    color: "bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20",
    description: "Full store ownership: financial ledger, payment gateways, CMS, staff access, settings",
    aliases: ["ADMIN", "OWNER"],
    is_system: 1,
  },
];

// Baseline default permissions
const DEFAULT_ROLE_PERMISSIONS = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.permission_key),
};

// In-memory cache for ultra-fast reads & offline resilience
let memoryRoles = JSON.parse(JSON.stringify(DEFAULT_SYSTEM_ROLES));
let memoryRolePermissions = JSON.parse(JSON.stringify(DEFAULT_ROLE_PERMISSIONS));

function normalizeRole(role) {
  if (!role) return "SUPER_ADMIN";
  const upper = String(role).trim().toUpperCase();
  if (upper === "OWNER") return "SUPER_ADMIN";
  return upper;
}

// Ensure database tables and initial seed data
async function initRbacTables(db) {
  try {
    const promise = db.promise ? db.promise() : db;

    // 1. Roles Table
    await promise.query(`
      CREATE TABLE IF NOT EXISTS roles (
        role_id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        badge VARCHAR(50) NOT NULL DEFAULT 'Custom Role',
        color VARCHAR(100) NOT NULL DEFAULT 'bg-teal-50 text-teal-800 border-teal-300',
        description VARCHAR(255) NULL,
        is_system TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // 2. Permissions Table (Master Registry)
    await promise.query(`
      CREATE TABLE IF NOT EXISTS permissions (
        permission_key VARCHAR(100) PRIMARY KEY,
        module VARCHAR(50) NOT NULL,
        label VARCHAR(150) NOT NULL,
        description VARCHAR(255) NULL,
        action_type VARCHAR(50) NOT NULL DEFAULT 'view',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_module (module)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // 3. Junction Table
    await promise.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role_id VARCHAR(50) NOT NULL,
        permission_key VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_role_perm (role_id, permission_key),
        INDEX idx_role (role_id),
        CONSTRAINT fk_role_perm_key FOREIGN KEY (permission_key) REFERENCES permissions(permission_key) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // Relax users.role column
    try {
      await promise.query("ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'SUPER_ADMIN'");
    } catch (e) {}

    // Seed default roles if not present
    for (const r of DEFAULT_SYSTEM_ROLES) {
      await promise.query(
        `INSERT INTO roles (role_id, name, badge, color, description, is_system)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           badge = VALUES(badge),
           color = VALUES(color),
           description = VALUES(description),
           is_system = VALUES(is_system)`,
        [r.id, r.name, r.badge, r.color, r.description, r.is_system]
      );
    }

    // Upsert permissions
    for (const p of PERMISSIONS) {
      await promise.query(
        `INSERT INTO permissions (permission_key, module, label, description, action_type)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           module = VALUES(module),
           label = VALUES(label),
           description = VALUES(description),
           action_type = VALUES(action_type)`,
        [p.permission_key, p.module, p.label, p.description, p.action_type]
      );
    }

    // Seed default permissions for system roles if table empty
    const [permRows] = await promise.query("SELECT COUNT(*) AS cnt FROM role_permissions");
    if (permRows[0]?.cnt === 0) {
      for (const [roleId, keys] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
        for (const k of keys) {
          await promise.query(
            "INSERT IGNORE INTO role_permissions (role_id, permission_key) VALUES (?, ?)",
            [roleId, k]
          );
        }
      }
    }

    // Refresh memory cache from MySQL
    await refreshMemoryRolesAndPermissions(db);
    console.log("✅ [RBAC Engine]: Dynamic Roles & Permissions verified with MySQL");
  } catch (err) {
    console.warn("⚠️ [RBAC Init Warning]:", err.message);
  }
}

// Refresh roles and permissions cache from MySQL
async function refreshMemoryRolesAndPermissions(db) {
  try {
    const promise = db.promise ? db.promise() : db;

    // Load roles
    const [dbRoles] = await promise.query("SELECT role_id AS id, name, badge, color, description, is_system FROM roles ORDER BY is_system DESC, name ASC");
    if (dbRoles && dbRoles.length > 0) {
      memoryRoles = dbRoles.map((r) => ({
        ...r,
        aliases: r.id === "SUPER_ADMIN" ? ["ADMIN", "OWNER"] : [],
      }));
    }

    // Load permissions
    const [rows] = await promise.query("SELECT role_id, permission_key FROM role_permissions");
    const mapping = {};
    memoryRoles.forEach((r) => {
      mapping[r.id] = [];
    });

    if (rows && rows.length > 0) {
      rows.forEach((r) => {
        const norm = normalizeRole(r.role_id);
        if (!mapping[norm]) mapping[norm] = [];
        if (!mapping[norm].includes(r.permission_key)) {
          mapping[norm].push(r.permission_key);
        }
      });
    }

    // Assign fallback for any empty system role
    Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach((k) => {
      if (!mapping[k] || mapping[k].length === 0) {
        mapping[k] = DEFAULT_ROLE_PERMISSIONS[k];
      }
    });

    memoryRolePermissions = mapping;
  } catch (e) {
    console.warn("[RBAC Cache Notice]: Using fallback memory roles/permissions", e.message);
  }
}

// Get permissions for a specific role
async function getRolePermissions(db, roleId) {
  const normRole = normalizeRole(roleId);
  try {
    if (db) {
      const promise = db.promise ? db.promise() : db;
      const [rows] = await promise.query(
        "SELECT permission_key FROM role_permissions WHERE role_id = ? OR role_id = ?",
        [normRole, roleId]
      );
      if (rows && rows.length > 0) {
        const keys = rows.map((r) => r.permission_key);
        memoryRolePermissions[normRole] = keys;
        return keys;
      }
    }
  } catch (e) {
    console.warn("[RBAC getRolePermissions Notice]:", e.message);
  }
  return memoryRolePermissions[normRole] || DEFAULT_ROLE_PERMISSIONS[normRole] || [];
}

// Get all RBAC data for the matrix UI
async function getAllRbacData(db) {
  let allPerms = PERMISSIONS;
  try {
    if (db) {
      const promise = db.promise ? db.promise() : db;
      const [dbPerms] = await promise.query(
        "SELECT permission_key, module, label, description, action_type FROM permissions ORDER BY module, permission_key"
      );
      if (dbPerms && dbPerms.length > 0) {
        allPerms = dbPerms;
      }
    }
  } catch (e) {
    console.warn("[RBAC getAllRbacData Notice]:", e.message);
  }

  // Group by module
  const modulesMap = {};
  allPerms.forEach((p) => {
    if (!modulesMap[p.module]) {
      modulesMap[p.module] = {
        name: p.module,
        permissions: [],
      };
    }
    modulesMap[p.module].permissions.push(p);
  });

  // Ensure roles and permissions are up-to-date
  await refreshMemoryRolesAndPermissions(db);

  return {
    success: true,
    roles: memoryRoles.map((r) => ({
      ...r,
      permissionCount: (memoryRolePermissions[r.id] || []).length,
    })),
    modules: Object.values(modulesMap),
    allPermissions: allPerms,
    rolePermissions: memoryRolePermissions,
  };
}

// Save permissions for a given role (system or custom)
async function setRolePermissions(db, roleId, permissionKeys = []) {
  const normRole = normalizeRole(roleId);

  // Filter permission keys to valid ones
  const validKeySet = new Set(PERMISSIONS.map((p) => p.permission_key));
  const sanitizedKeys = (Array.isArray(permissionKeys) ? permissionKeys : []).filter((k) =>
    validKeySet.has(k)
  );

  // Update in-memory
  memoryRolePermissions[normRole] = sanitizedKeys;

  // Update database
  if (db) {
    const promise = db.promise ? db.promise() : db;
    const roleDef = memoryRoles.find((r) => r.id === normRole);
    const targetRoles = [normRole, ...(roleDef?.aliases || [])];

    // Delete existing
    for (const r of targetRoles) {
      await promise.query("DELETE FROM role_permissions WHERE role_id = ?", [r]);
    }

    // Insert new for primary role and its aliases
    if (sanitizedKeys.length > 0) {
      for (const r of targetRoles) {
        const values = sanitizedKeys.map((k) => [r, k]);
        await promise.query("INSERT INTO role_permissions (role_id, permission_key) VALUES ?", [
          values,
        ]);
      }
    }
  }

  return {
    success: true,
    roleId: normRole,
    count: sanitizedKeys.length,
    permissions: sanitizedKeys,
  };
}

// Create a new custom role
async function createRole(db, roleData) {
  const { name, badge, color, description, permissions = [] } = roleData;
  if (!name || String(name).trim().length === 0) {
    throw new Error("Role name is required");
  }

  // Auto-generate or sanitize roleId
  let rawId = roleData.roleId || name;
  let roleId = String(rawId)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 40);

  if (!roleId) roleId = `ROLE_${Date.now()}`;

  const cleanRole = {
    id: roleId,
    name: String(name).trim(),
    badge: badge ? String(badge).trim() : "Custom Role",
    color: color || "bg-teal-50 text-teal-800 border-teal-300",
    description: description ? String(description).trim() : `Custom role for ${name}`,
    is_system: 0,
    aliases: [],
  };

  if (db) {
    const promise = db.promise ? db.promise() : db;

    // Check if role already exists
    const [existing] = await promise.query("SELECT role_id FROM roles WHERE role_id = ?", [roleId]);
    if (existing && existing.length > 0) {
      throw new Error(`Role with identifier '${roleId}' already exists.`);
    }

    // Insert role
    await promise.query(
      `INSERT INTO roles (role_id, name, badge, color, description, is_system)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [cleanRole.id, cleanRole.name, cleanRole.badge, cleanRole.color, cleanRole.description]
    );

    // Save initial permissions
    if (Array.isArray(permissions) && permissions.length > 0) {
      const validKeySet = new Set(PERMISSIONS.map((p) => p.permission_key));
      const sanitized = permissions.filter((k) => validKeySet.has(k));
      if (sanitized.length > 0) {
        const values = sanitized.map((k) => [roleId, k]);
        await promise.query("INSERT INTO role_permissions (role_id, permission_key) VALUES ?", [
          values,
        ]);
      }
    }
  }

  // Update in-memory
  const existingIdx = memoryRoles.findIndex((r) => r.id === cleanRole.id);
  if (existingIdx >= 0) {
    memoryRoles[existingIdx] = cleanRole;
  } else {
    memoryRoles.push(cleanRole);
  }
  memoryRolePermissions[cleanRole.id] = permissions;

  return {
    success: true,
    role: { ...cleanRole, permissionCount: permissions.length },
    permissions,
  };
}

// Delete a custom role (system roles protected)
async function deleteRole(db, roleId) {
  const normRole = normalizeRole(roleId);
  const role = memoryRoles.find((r) => r.id === normRole);
  if (!role) {
    throw new Error(`Role '${roleId}' not found.`);
  }
  if (role.is_system) {
    throw new Error(`Cannot delete system role '${role.name}'. System roles are locked.`);
  }

  if (db) {
    const promise = db.promise ? db.promise() : db;
    // Reassign any users with this role to SUPER_ADMIN
    await promise.query("UPDATE users SET role = 'SUPER_ADMIN' WHERE role = ?", [normRole]);
    // Delete permissions and role
    await promise.query("DELETE FROM role_permissions WHERE role_id = ?", [normRole]);
    await promise.query("DELETE FROM roles WHERE role_id = ?", [normRole]);
  }

  // Update in-memory
  memoryRoles = memoryRoles.filter((r) => r.id !== normRole);
  delete memoryRolePermissions[normRole];

  return {
    success: true,
    roleId: normRole,
    message: `Role '${role.name}' deleted successfully.`,
  };
}

module.exports = {
  PERMISSIONS,
  DEFAULT_SYSTEM_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  normalizeRole,
  initRbacTables,
  getRolePermissions,
  getAllRbacData,
  setRolePermissions,
  createRole,
  deleteRole,
};
