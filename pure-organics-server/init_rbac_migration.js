const mysql = require("mysql2");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Selva@123",
  database: process.env.DB_NAME || "pure_organics",
});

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
    description: "Dynamically enable or disable module capabilities for the 4 fixed system roles",
    action_type: "action",
  },
  {
    permission_key: "settings.notifications",
    module: "Settings",
    label: "Manage WhatsApp & SMS Notification Templates",
    description: "Edit automated message copy for order confirmation, dispatch, and delivery updates",
    action_type: "edit",
  },
];

// Default permissions mapping for the 4 fixed roles
const DEFAULT_ROLE_PERMISSIONS = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.permission_key), // Full access to all features

  STORE_MANAGER: [
    "dashboard.view",
    "dashboard.analytics",
    "products.view",
    "products.create",
    "products.edit",
    "categories.manage",
    "orders.view",
    "orders.status_update",
    "orders.notes",
    "orders.export",
    "returns.view",
    "returns.manage",
    "abandoned_carts.view",
    "abandoned_carts.remind",
    "customers.view",
    "stocks.view",
    "stocks.adjust",
    "inventory.expiry_track",
    "logistics.view",
    "nila_ai.view",
  ],

  STOCK_INVENTORY: [
    "stocks.view",
    "stocks.adjust",
    "inventory.expiry_track",
    "inventory.waste_log",
    "products.view",
    "orders.view",
  ],

  DISPATCH_STAFF: [
    "logistics.view",
    "logistics.assign",
    "logistics.ndr_rto",
    "logistics.pincodes",
    "orders.view",
    "orders.status_update",
    "orders.notes",
    "returns.view",
    "stocks.view",
  ],
};

async function migrate() {
  console.log("=== Initializing RBAC Database Migrations ===");

  // 1. Create permissions table (Master Registry)
  await db.promise().query(`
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
  console.log("✓ permissions table ready");

  // 2. Create role_permissions junction table
  await db.promise().query(`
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
  console.log("✓ role_permissions table ready");

  // 3. Relax users.role column from restrictive enum to VARCHAR(50)
  try {
    await db.promise().query(
      "ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'STORE_MANAGER'"
    );
    console.log("✓ users.role column relaxed to VARCHAR(50)");
  } catch (e) {
    console.warn("Notice altering users.role:", e.message);
  }

  // 4. Seed master permissions
  console.log(`Seeding ${PERMISSIONS.length} master permissions...`);
  const permValues = PERMISSIONS.map((p) => [
    p.permission_key,
    p.module,
    p.label,
    p.description,
    p.action_type,
  ]);
  await db.promise().query(
    `INSERT INTO permissions (permission_key, module, label, description, action_type)
     VALUES ?
     ON DUPLICATE KEY UPDATE 
       module = VALUES(module),
       label = VALUES(label),
       description = VALUES(description),
       action_type = VALUES(action_type)`,
    [permValues]
  );
  console.log("✓ Master permissions seeded/updated");

  // 5. Seed default role permissions if empty
  for (const [roleId, keys] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    const [existing] = await db.promise().query(
      "SELECT COUNT(*) AS cnt FROM role_permissions WHERE role_id = ?",
      [roleId]
    );

    if (existing[0].cnt === 0) {
      console.log(`Seeding initial permissions for role ${roleId} (${keys.length} keys)...`);
      const rows = keys.map((k) => [roleId, k]);
      await db.promise().query(
        "INSERT IGNORE INTO role_permissions (role_id, permission_key) VALUES ?",
        [rows]
      );
    }

    // Also mirror DISPATCH_STAFF into DISPATCH for legacy fallback compatibility
    if (roleId === "DISPATCH_STAFF") {
      const [existingDisp] = await db.promise().query(
        "SELECT COUNT(*) AS cnt FROM role_permissions WHERE role_id = 'DISPATCH'"
      );
      if (existingDisp[0].cnt === 0) {
        const dispRows = keys.map((k) => ["DISPATCH", k]);
        await db.promise().query(
          "INSERT IGNORE INTO role_permissions (role_id, permission_key) VALUES ?",
          [dispRows]
        );
      }
    }
  }
  console.log("✓ Default role permissions confirmed");

  console.log("=== RBAC Migration Completed Successfully ===");
  db.end();
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
