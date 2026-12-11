const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const DAYS_OF_WEEK = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

function safeJsonParse(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function slugify(str) {
  return String(str || "seafood-item")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getNextScheduledDate(targetDayName) {
  const idx = DAYS_OF_WEEK.indexOf(String(targetDayName || "SUNDAY").toUpperCase());
  const now = new Date();
  if (idx === -1) return now.toISOString().split("T")[0];
  const diff = (idx - now.getDay() + 7) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  return next.toISOString().split("T")[0];
}

module.exports = function registerSeafoodRoutes(app, { db, JWT_SECRET }) {
  const router = express.Router();
  const promiseDb = db.promise();

  // Separate upload folders for Seafood (/uploads/seafood/...)
  const SERVER_SEAFOOD_UPLOADS = path.join(__dirname, "uploads", "seafood");
  const PUBLIC_SEAFOOD_UPLOADS = path.join(__dirname, "..", "public", "uploads", "seafood");
  const SEAFOODS_APP_UPLOADS = path.join(__dirname, "..", "..", "seafoods", "public", "uploads", "seafood");
  const ONEDRIVE_SEAFOODS_UPLOADS = path.join(
    __dirname,
    "..",
    "..",
    "OneDrive",
    "Desktop",
    "seafoods",
    "public",
    "uploads",
    "seafood"
  );
  const seafoodUploadDirs = Array.from(
    new Set([
      SERVER_SEAFOOD_UPLOADS,
      PUBLIC_SEAFOOD_UPLOADS,
      SEAFOODS_APP_UPLOADS,
      ONEDRIVE_SEAFOODS_UPLOADS,
    ])
  );
  seafoodUploadDirs.forEach((dir) => {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    } catch {}
  });

  // Auto-migrate extended Seafood columns safely without altering Pure Organics tables
  const ensureSeafoodColumn = async (tableName, columnName, columnDef) => {
    try {
      const [rows] = await promiseDb.query(
        `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [tableName, columnName]
      );
      if (rows[0]?.cnt === 0) {
        await promiseDb.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${columnDef}`);
      }
    } catch (err) {
      console.warn(`[Seafood Migration Notice] ${tableName}.${columnName}:`, err.message);
    }
  };

  (async () => {
    await ensureSeafoodColumn("seafood_products", "approx_pieces_before_cleaning", "VARCHAR(100) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_products", "approx_pieces_after_cleaning", "VARCHAR(100) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_products", "stock_quantity", "INT NOT NULL DEFAULT 25");
    await ensureSeafoodColumn("seafood_products", "mothers_special", "TINYINT(1) NOT NULL DEFAULT 0");
    await ensureSeafoodColumn("seafood_products", "online_payment_enabled", "TINYINT(1) NOT NULL DEFAULT 1");

    await ensureSeafoodColumn("seafood_order_items", "approx_pieces_before", "VARCHAR(100) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_order_items", "approx_pieces_after", "VARCHAR(100) DEFAULT NULL");

    await ensureSeafoodColumn("seafood_orders", "assigned_partner_id", "VARCHAR(80) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_orders", "assigned_partner_name", "VARCHAR(150) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_orders", "assigned_partner_phone", "VARCHAR(40) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_orders", "partner_dispatch_status", "VARCHAR(60) DEFAULT 'Unassigned'");

    await ensureSeafoodColumn("seafood_abandoned_carts", "status", "VARCHAR(50) NOT NULL DEFAULT 'Abandoned'");
    await ensureSeafoodColumn("seafood_abandoned_carts", "admin_notes", "TEXT DEFAULT NULL");
    await ensureSeafoodColumn("seafood_abandoned_carts", "reminder_count", "INT NOT NULL DEFAULT 0");
    await ensureSeafoodColumn("seafood_abandoned_carts", "reminder_sent_at", "TIMESTAMP NULL DEFAULT NULL");

    await ensureSeafoodColumn("seafood_finance_ledger", "description", "TEXT DEFAULT NULL");
    await ensureSeafoodColumn("seafood_finance_ledger", "entry_date", "DATE DEFAULT NULL");

    await ensureSeafoodColumn("seafood_admin_users", "staff_code", "VARCHAR(50) DEFAULT NULL");
    await ensureSeafoodColumn("seafood_admin_users", "phone", "VARCHAR(30) DEFAULT NULL");

    // Ensure full granular RBAC permissions exist
    const extraPerms = [
      ["seafood.dashboard.view", "View Seafood overview KPIs and daily sales"],
      ["seafood.cms.manage", "Manage Seafood CMS Studio sections, visibility toggles, reels, and footer"],
      ["seafood.products.view", "View Seafood catalog, weights, pieces, and cutting options"],
      ["seafood.products.manage", "Create, edit, delete, and toggle Seafood products & categories"],
      ["seafood.finance.view", "View Seafood finance revenue, gateway settings, and ledger"],
      ["seafood.finance.manage", "Edit payment gateway keys, COD rules, GST, shipping, and finance logs"],
      ["seafood.orders.view", "View Seafood orders, cut preferences, and abandoned checkouts"],
      ["seafood.orders.status_update", "Update Seafood order statuses and abandoned cart follow-ups"],
      ["seafood.orders.assign_partner", "Assign delivery partners and manage fleet dispatch tracking"],
      ["seafood.customers.view", "View Seafood customer directory and regular customers"],
      ["seafood.delivery.manage", "Manage 7-day ordering toggle, delivery schedule, partners, and pincodes"],
      ["seafood.offers.manage", "Manage Seafood coupons and discount leads"],
      ["seafood.settings.manage", "Manage RBAC role permissions and Seafood staff accounts"],
    ];
    for (const [k, desc] of extraPerms) {
      try {
        await promiseDb.query(
          "INSERT IGNORE INTO seafood_permissions (perm_key, description) VALUES (?, ?)",
          [k, desc]
        );
      } catch {}
    }
    try {
      await promiseDb.query(
        `INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id)
         SELECT r.id, p.id FROM seafood_roles r CROSS JOIN seafood_permissions p
         WHERE r.role_key = 'SUPER_ADMIN'`
      );
    } catch {}
  })();

  function extractSeafoodMedia(data, prefix = "seafood") {
    if (data === null || data === undefined) return data;
    if (typeof data === "string") {
      if (!data.startsWith("data:image/") && !data.startsWith("data:video/")) return data;
      try {
        const match = data.match(/^data:(image|video)\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (!match) return data;
        const mediaKind = match[1];
        let ext = match[2].toLowerCase();
        if (ext === "jpeg") ext = "jpg";
        if (ext === "svg+xml") ext = "svg";
        if (ext === "quicktime") ext = "mov";
        const buffer = Buffer.from(match[3], "base64");
        const hash = crypto.createHash("md5").update(buffer).digest("hex").slice(0, 10);
        const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 28);
        const filename = `${safePrefix}_${mediaKind}_${Date.now()}_${hash}.${ext}`;

        seafoodUploadDirs.forEach((dir) => {
          try {
            if (fs.existsSync(dir)) fs.writeFileSync(path.join(dir, filename), buffer);
          } catch {}
        });
        return `/uploads/seafood/${filename}`;
      } catch {
        return data;
      }
    }
    if (Array.isArray(data)) {
      return data.map((item, idx) => extractSeafoodMedia(item, `${prefix}_${idx}`));
    }
    if (typeof data === "object") {
      const out = {};
      for (const k of Object.keys(data)) {
        out[k] = extractSeafoodMedia(data[k], `${prefix}_${k}`);
      }
      return out;
    }
    return data;
  }

  function requireSeafoodPortal(req, res, next) {
    const authHeader = req.headers.authorization || req.headers["x-admin-token"];
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Authentication token required for Seafood admin." });
    }
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : String(authHeader).trim();
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.portal !== "seafood") {
        return res.status(403).json({
          success: false,
          message: "Forbidden: Organics token cannot access Seafood admin endpoints.",
        });
      }
      req.seafoodAdmin = decoded;
      return next();
    } catch {
      return res.status(401).json({ success: false, message: "Invalid or expired Seafood admin token." });
    }
  }

  // Standalone Seafood Admin Login (identical response to /api/admin/login for seafood users)
  router.post("/admin/login", async (req, res) => {
    try {
      const cleanUser = String(req.body.username || "").trim().toLowerCase();
      const cleanPass = String(req.body.password || "").trim();
      if (!cleanUser || !cleanPass) {
        return res.status(400).json({ success: false, message: "Username and password required." });
      }

      const [seaRows] = await promiseDb.query(
        `SELECT u.id, u.name, u.username, u.password_hash, u.role_id, u.is_active,
                r.role_key, r.role_name
         FROM seafood_admin_users u
         LEFT JOIN seafood_roles r ON u.role_id = r.id
         WHERE LOWER(u.username) = ? LIMIT 1`,
        [cleanUser]
      );

      if (!seaRows || seaRows.length === 0) {
        return res.status(401).json({ success: false, message: "Invalid Seafood admin credentials." });
      }
      const seaUser = seaRows[0];
      if (seaUser.is_active === 0) {
        return res.status(403).json({ success: false, message: "This Seafood admin account is disabled." });
      }
      const storedHash = seaUser.password_hash || "";
      const isBcrypt = typeof storedHash === "string" && storedHash.startsWith("$2");
      const matched = isBcrypt ? await bcrypt.compare(cleanPass, storedHash) : storedHash === cleanPass;
      if (!matched) {
        return res.status(401).json({ success: false, message: "Invalid Seafood admin credentials." });
      }
      if (!isBcrypt) {
        try {
          const hashed = await bcrypt.hash(cleanPass, 10);
          await promiseDb.query("UPDATE seafood_admin_users SET password_hash = ? WHERE id = ?", [hashed, seaUser.id]);
        } catch {}
      }

      const roleKey = seaUser.role_key || "SUPER_ADMIN";
      const [permRows] = await promiseDb.query(
        `SELECT p.perm_key
         FROM seafood_role_permissions rp
         JOIN seafood_permissions p ON rp.permission_id = p.id
         WHERE rp.role_id = ?`,
        [seaUser.role_id]
      );
      const permissions = permRows.map((p) => p.perm_key);
      const token = jwt.sign(
        { id: seaUser.id, username: seaUser.username, role: roleKey, name: seaUser.name, portal: "seafood" },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        success: true,
        portal: "seafood",
        token,
        user: {
          id: seaUser.id,
          name: seaUser.name,
          username: seaUser.username,
          role: roleKey,
          role_id: seaUser.role_id,
          role_name: seaUser.role_name || roleKey,
          portal: "seafood",
          permissions,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // -------------------------------------------------------------------------
  // PUBLIC STOREFRONT ENDPOINTS (/api/seafood/*)
  // -------------------------------------------------------------------------

  router.get("/categories", async (req, res) => {
    try {
      const includeAll = req.query.all === "1";
      const [rows] = await promiseDb.query(
        `SELECT id, category_key, name, description, image_url, is_active, sort_order
         FROM seafood_categories
         ${includeAll ? "" : "WHERE is_active = 1"}
         ORDER BY sort_order ASC, id ASC`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/products", async (req, res) => {
    try {
      const includeAll = req.query.all === "1";
      const [rows] = await promiseDb.query(
        `SELECT p.*, c.category_key, c.name AS category_name
         FROM seafood_products p
         LEFT JOIN seafood_categories c ON p.category_id = c.id
         ${includeAll ? "" : "WHERE p.is_available = 1"}
         ORDER BY p.id ASC`
      );
      const formatted = rows.map((p) => ({
        ...p,
        weight_options: safeJsonParse(p.weight_options, []),
        cutting_cleaning_options: safeJsonParse(p.cutting_cleaning_options, []),
        approx_pieces_before_cleaning: p.approx_pieces_before_cleaning || p.approx_pieces || "",
        approx_pieces_after_cleaning: p.approx_pieces_after_cleaning || "",
        stock_quantity: Number(p.stock_quantity ?? 0),
        mothers_special: Boolean(p.mothers_special),
      }));
      res.json(formatted);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/products/:slugOrId", async (req, res) => {
    try {
      const param = String(req.params.slugOrId || "").trim();
      const [rows] = await promiseDb.query(
        `SELECT p.*, c.category_key, c.name AS category_name
         FROM seafood_products p
         LEFT JOIN seafood_categories c ON p.category_id = c.id
         WHERE p.slug = ? OR p.id = ? LIMIT 1`,
        [param, Number(param) || 0]
      );
      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, message: "Seafood product not found" });
      }
      const p = rows[0];
      res.json({
        ...p,
        weight_options: safeJsonParse(p.weight_options, []),
        cutting_cleaning_options: safeJsonParse(p.cutting_cleaning_options, []),
        approx_pieces_before_cleaning: p.approx_pieces_before_cleaning || p.approx_pieces || "",
        approx_pieces_after_cleaning: p.approx_pieces_after_cleaning || "",
        stock_quantity: Number(p.stock_quantity ?? 0),
        mothers_special: Boolean(p.mothers_special),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/delivery-settings", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, config_json, updated_at FROM seafood_delivery_settings WHERE id = 1 LIMIT 1");
      const cfg = safeJsonParse(rows[0]?.config_json, {
        is_ordering_enabled: true,
        enabled_order_days: DAYS_OF_WEEK,
        delivery_day: "SUNDAY",
        closed_message: "",
      });
      const todayDay = DAYS_OF_WEEK[new Date().getDay()];
      const enabledDays = Array.isArray(cfg.enabled_order_days) ? cfg.enabled_order_days : DAYS_OF_WEEK;
      const isTodayOpen = Boolean(cfg.is_ordering_enabled) && enabledDays.includes(todayDay);
      res.json({
        success: true,
        ...cfg,
        today_day: todayDay,
        is_today_open: isTodayOpen,
        next_delivery_date: getNextScheduledDate(cfg.delivery_day),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/store-settings", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, config_json, updated_at FROM seafood_store_settings WHERE id = 1 LIMIT 1");
      const cfg = safeJsonParse(rows[0]?.config_json, {});
      const { razorpay_key_secret, ...publicConfig } = cfg;
      res.json({ success: true, ...publicConfig });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/pincodes/check/:pincode", async (req, res) => {
    try {
      const pin = String(req.params.pincode || "").replace(/\D/g, "").slice(0, 6);
      if (pin.length !== 6) {
        return res.status(400).json({ serviceable: false, message: "Enter a valid 6-digit pincode." });
      }

      const [overrides] = await promiseDb.query(
        "SELECT * FROM seafood_pincode_overrides WHERE pincode = ? LIMIT 1",
        [pin]
      );
      if (overrides.length > 0 && overrides[0].is_serviceable === 0) {
        return res.json({
          serviceable: false,
          pincode: pin,
          message: "Delivery is currently blocked for this pincode.",
        });
      }

      const [serviceRows] = await promiseDb.query(
        "SELECT * FROM seafood_serviceable_pincodes WHERE pincode = ? AND is_active = 1 LIMIT 1",
        [pin]
      );
      const [tnRows] = await promiseDb.query(
        "SELECT * FROM seafood_tn_pincodes WHERE pincode = ? AND is_active = 1 LIMIT 1",
        [pin]
      );

      if (overrides.length > 0 && overrides[0].is_serviceable === 1) {
        return res.json({
          serviceable: true,
          pincode: pin,
          area_name: tnRows[0]?.area_name || "Custom Service Zone",
          district: tnRows[0]?.district || "Tamil Nadu",
          delivery_fee: Number(overrides[0].delivery_fee ?? 40),
          min_order_amount: Number(serviceRows[0]?.min_order_amount ?? 299),
          cod_enabled: overrides[0].cod_enabled !== 0,
        });
      }

      if (serviceRows.length > 0) {
        return res.json({
          serviceable: true,
          pincode: pin,
          area_name: tnRows[0]?.area_name || "Serviceable Zone",
          district: tnRows[0]?.district || "Tamil Nadu",
          delivery_fee: Number(serviceRows[0].delivery_fee ?? 40),
          min_order_amount: Number(serviceRows[0].min_order_amount ?? 299),
          cod_enabled: true,
        });
      }

      if (tnRows.length > 0) {
        return res.json({
          serviceable: true,
          pincode: pin,
          area_name: tnRows[0].area_name || "Tamil Nadu Zone",
          district: tnRows[0].district || "Tamil Nadu",
          delivery_fee: Number(tnRows[0].delivery_fee ?? 50),
          min_order_amount: 299,
          cod_enabled: true,
        });
      }

      return res.json({
        serviceable: false,
        pincode: pin,
        message: "Delivery is not yet configured for this pincode.",
      });
    } catch (err) {
      res.status(500).json({ serviceable: false, error: err.message });
    }
  });

  router.get("/cms/all", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT content_key, content_json FROM seafood_cms_content");
      const out = {};
      rows.forEach((r) => {
        out[r.content_key] = safeJsonParse(r.content_json, {});
      });
      res.json(out);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Customer OTP Auth
  router.post("/auth/send-otp", async (req, res) => {
    try {
      const cleanPhone = String(req.body.phone || "").replace(/\D/g, "").slice(-10);
      if (cleanPhone.length !== 10) {
        return res.status(400).json({ success: false, message: "Valid 10-digit mobile number required." });
      }
      const otpCode = process.env.OTP_TEST_MODE === "true" ? "1234" : String(Math.floor(1000 + Math.random() * 9000));
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await promiseDb.query("DELETE FROM seafood_customer_otps WHERE phone = ?", [cleanPhone]);
      await promiseDb.query(
        "INSERT INTO seafood_customer_otps (phone, otp_code, expires_at, verified) VALUES (?, ?, ?, 0)",
        [cleanPhone, otpCode, expiresAt]
      );
      res.json({
        success: true,
        message: process.env.OTP_TEST_MODE === "true" ? "Test Mode active — enter OTP 1234" : "OTP sent to your mobile.",
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post("/auth/verify-otp", async (req, res) => {
    try {
      const cleanPhone = String(req.body.phone || "").replace(/\D/g, "").slice(-10);
      const cleanOtp = String(req.body.otp || "").trim();
      const userName = String(req.body.name || "").trim();
      if (cleanPhone.length !== 10 || !cleanOtp) {
        return res.status(400).json({ success: false, message: "Phone and OTP are required." });
      }

      const [otpRows] = await promiseDb.query(
        "SELECT * FROM seafood_customer_otps WHERE phone = ? ORDER BY id DESC LIMIT 1",
        [cleanPhone]
      );
      const record = otpRows[0];
      const isTestOtp = process.env.OTP_TEST_MODE === "true" && cleanOtp === "1234";
      const matchesDb = record && String(record.otp_code).trim() === cleanOtp;

      if (!isTestOtp && !matchesDb) {
        return res.status(400).json({ success: false, message: "Invalid OTP code." });
      }
      if (!isTestOtp && record && new Date(record.expires_at).getTime() < Date.now()) {
        return res.status(400).json({ success: false, message: "OTP has expired." });
      }

      await promiseDb.query("DELETE FROM seafood_customer_otps WHERE phone = ?", [cleanPhone]);

      const [custRows] = await promiseDb.query(
        "SELECT id, name, phone, email, address, city, pincode FROM seafood_customers WHERE phone = ? LIMIT 1",
        [cleanPhone]
      );
      if (custRows.length > 0) {
        const existing = custRows[0];
        if (userName && (!existing.name || existing.name.trim() === "")) {
          await promiseDb.query("UPDATE seafood_customers SET name = ? WHERE id = ?", [userName, existing.id]);
          existing.name = userName;
        }
        return res.json({ success: true, customer: existing });
      }

      const [ins] = await promiseDb.query(
        "INSERT INTO seafood_customers (name, phone) VALUES (?, ?)",
        [userName || "Customer", cleanPhone]
      );
      return res.json({
        success: true,
        customer: {
          id: ins.insertId,
          name: userName || "Customer",
          phone: cleanPhone,
          email: null,
          address: "",
          city: "",
          pincode: "",
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Track Abandoned Checkouts from Storefront
  router.post("/abandoned-carts", async (req, res) => {
    try {
      const cleanPhone = String(req.body.customer_phone || "").replace(/\D/g, "").slice(-10);
      const customerName = String(req.body.customer_name || "").trim();
      const items = Array.isArray(req.body.items) ? req.body.items : [];
      const subtotal = Number(req.body.subtotal || 0);
      if (!cleanPhone || items.length === 0) {
        return res.status(400).json({ success: false, message: "Phone and cart items required." });
      }
      const [existing] = await promiseDb.query(
        "SELECT id FROM seafood_abandoned_carts WHERE customer_phone = ? AND status = 'Abandoned' LIMIT 1",
        [cleanPhone]
      );
      if (existing.length > 0) {
        await promiseDb.query(
          "UPDATE seafood_abandoned_carts SET customer_name = ?, cart_payload = ?, subtotal = ? WHERE id = ?",
          [customerName, JSON.stringify(items), subtotal, existing[0].id]
        );
        return res.json({ success: true, id: existing[0].id });
      }
      const [ins] = await promiseDb.query(
        "INSERT INTO seafood_abandoned_carts (customer_phone, customer_name, cart_payload, subtotal, status) VALUES (?, ?, ?, ?, 'Abandoned')",
        [cleanPhone, customerName, JSON.stringify(items), subtotal]
      );
      res.json({ success: true, id: ins.insertId });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Coupons Apply
  router.post("/coupons/apply", async (req, res) => {
    try {
      const code = String(req.body.code || "").trim().toUpperCase();
      const subtotal = Number(req.body.subtotal || 0);
      if (!code) return res.status(400).json({ valid: false, message: "Enter a coupon code." });

      const [rows] = await promiseDb.query(
        "SELECT * FROM seafood_coupons WHERE UPPER(code) = ? AND is_active = 1 LIMIT 1",
        [code]
      );
      if (rows.length === 0) {
        return res.status(404).json({ valid: false, message: "Coupon code is invalid or inactive." });
      }
      const c = rows[0];
      const minOrder = Number(c.min_order_amount || 0);
      if (subtotal < minOrder) {
        return res.status(400).json({
          valid: false,
          message: `Minimum order ₹${minOrder} required for ${code}.`,
        });
      }
      let discountAmount = 0;
      if (c.discount_type === "percentage") {
        discountAmount = Math.round((subtotal * Number(c.discount_value || 0)) / 100);
      } else {
        discountAmount = Math.round(Number(c.discount_value || 0));
      }
      discountAmount = Math.min(discountAmount, subtotal);
      res.json({
        valid: true,
        code: c.code,
        discountAmount,
        finalPayable: Math.max(0, subtotal - discountAmount),
        message: `Coupon ${c.code} applied — saved ₹${discountAmount}`,
      });
    } catch (err) {
      res.status(500).json({ valid: false, error: err.message });
    }
  });

  router.post("/discount-leads", async (req, res) => {
    try {
      const contact = String(req.body.contact || req.body.phone || "").trim();
      const couponCode = String(req.body.coupon_code || "").trim();
      if (!contact) return res.status(400).json({ success: false, message: "Contact is required." });
      await promiseDb.query(
        "INSERT INTO seafood_discount_leads (contact, coupon_code) VALUES (?, ?)",
        [contact, couponCode]
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Place Seafood Order
  router.post("/orders", async (req, res) => {
    try {
      const {
        customer_name,
        customer_phone,
        customer_address,
        customer_email = null,
        city = "",
        pincode,
        items = [],
        payment_method = "COD",
        payment_status,
        gateway_order_id = null,
        gateway_payment_id = null,
        discount_amount = 0,
        delivery_fee = 0,
      } = req.body;

      if (!customer_name || !customer_phone || !customer_address || !pincode || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: "Missing required customer, address, or cart items." });
      }

      const [delivRows] = await promiseDb.query("SELECT config_json FROM seafood_delivery_settings WHERE id = 1 LIMIT 1");
      const delivCfg = safeJsonParse(delivRows[0]?.config_json, {
        is_ordering_enabled: true,
        enabled_order_days: DAYS_OF_WEEK,
        delivery_day: "SUNDAY",
      });
      const orderDay = DAYS_OF_WEEK[new Date().getDay()];
      const enabledDays = Array.isArray(delivCfg.enabled_order_days) ? delivCfg.enabled_order_days : DAYS_OF_WEEK;
      if (!delivCfg.is_ordering_enabled || !enabledDays.includes(orderDay)) {
        return res.status(400).json({
          success: false,
          message: delivCfg.closed_message || `Ordering is currently paused for ${orderDay}.`,
        });
      }

      const cleanPhone = String(customer_phone).replace(/\D/g, "").slice(-10);
      let customerId = null;
      const [existingCust] = await promiseDb.query("SELECT id FROM seafood_customers WHERE phone = ? LIMIT 1", [cleanPhone]);
      if (existingCust.length > 0) {
        customerId = existingCust[0].id;
        await promiseDb.query(
          "UPDATE seafood_customers SET name = ?, email = COALESCE(?, email), address = ?, city = ?, pincode = ? WHERE id = ?",
          [customer_name, customer_email, customer_address, city, pincode, customerId]
        );
      } else {
        const [custIns] = await promiseDb.query(
          "INSERT INTO seafood_customers (name, phone, email, address, city, pincode) VALUES (?, ?, ?, ?, ?, ?)",
          [customer_name, cleanPhone, customer_email, customer_address, city, pincode]
        );
        customerId = custIns.insertId;
      }

      let subtotal = 0;
      const normalizedItems = items.map((item) => {
        const qty = Math.max(1, Number(item.quantity || item.qty || 1));
        const unitPrice = Number(item.unit_price ?? item.price ?? 0);
        const lineTotal = Math.round(unitPrice * qty * 100) / 100;
        subtotal += lineTotal;
        return {
          product_id: item.product_id || item.id || null,
          product_name: item.product_name || item.name || "Seafood Item",
          selected_weight: item.selected_weight || item.weight || "500g",
          selected_cut: item.selected_cut || item.cutting_cleaning_option || "Whole Cleaned",
          approx_pieces_before: item.approx_pieces_before || null,
          approx_pieces_after: item.approx_pieces_after || null,
          quantity: qty,
          unit_price: unitPrice,
          line_total: lineTotal,
        };
      });

      const discountNum = Math.max(0, Number(discount_amount || 0));
      const delivFeeNum = Math.max(0, Number(delivery_fee || 0));
      const totalAmount = Math.max(0, Math.round((subtotal + delivFeeNum - discountNum) * 100) / 100);

      const normalizedPaymentMethod = String(payment_method).toUpperCase().includes("ONLINE") ? "ONLINE" : "COD";
      const normalizedPaymentStatus = payment_status
        ? String(payment_status).toUpperCase()
        : normalizedPaymentMethod === "ONLINE" && gateway_payment_id
        ? "PAID"
        : "PENDING";

      const orderCode = `SEA-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
      const scheduledDay = delivCfg.delivery_day || "SUNDAY";
      const scheduledDate = getNextScheduledDate(scheduledDay);

      const [orderRes] = await promiseDb.query(
        `INSERT INTO seafood_orders (
          order_code, customer_id, customer_name, customer_phone, customer_email,
          delivery_address, city, pincode, order_day, scheduled_delivery_day, scheduled_delivery_date,
          subtotal, delivery_fee, discount_amount, total_amount,
          payment_method, payment_status, gateway_order_id, gateway_payment_id, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PLACED')`,
        [
          orderCode,
          customerId,
          customer_name,
          cleanPhone,
          customer_email,
          customer_address,
          city,
          pincode,
          orderDay,
          scheduledDay,
          scheduledDate,
          subtotal,
          delivFeeNum,
          discountNum,
          totalAmount,
          normalizedPaymentMethod,
          normalizedPaymentStatus,
          gateway_order_id,
          gateway_payment_id,
        ]
      );

      const orderId = orderRes.insertId;
      for (const it of normalizedItems) {
        await promiseDb.query(
          `INSERT INTO seafood_order_items (
            order_id, product_id, product_name, selected_weight, selected_cut,
            approx_pieces_before, approx_pieces_after, quantity, unit_price, line_total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            it.product_id,
            it.product_name,
            it.selected_weight,
            it.selected_cut,
            it.approx_pieces_before,
            it.approx_pieces_after,
            it.quantity,
            it.unit_price,
            it.line_total,
          ]
        );
      }

      // Mark any abandoned cart for this phone as Converted
      try {
        await promiseDb.query(
          "UPDATE seafood_abandoned_carts SET status = 'Converted' WHERE customer_phone = ? AND status = 'Abandoned'",
          [cleanPhone]
        );
      } catch {}

      res.status(201).json({
        success: true,
        order_id: orderId,
        order_code: orderCode,
        scheduled_delivery_day: scheduledDay,
        scheduled_delivery_date: scheduledDate,
        total_amount: totalAmount,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/orders/track/:orderCode", async (req, res) => {
    try {
      const code = String(req.params.orderCode || "").trim();
      const [orders] = await promiseDb.query(
        "SELECT * FROM seafood_orders WHERE order_code = ? OR id = ? LIMIT 1",
        [code, Number(code) || 0]
      );
      if (orders.length === 0) {
        return res.status(404).json({ success: false, message: "Order not found." });
      }
      const order = orders[0];
      const [items] = await promiseDb.query("SELECT * FROM seafood_order_items WHERE order_id = ?", [order.id]);
      res.json({ success: true, order: { ...order, items } });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get("/orders/customer/:phone", async (req, res) => {
    try {
      const cleanPhone = String(req.params.phone || "").replace(/\D/g, "").slice(-10);
      const [orders] = await promiseDb.query(
        "SELECT * FROM seafood_orders WHERE customer_phone = ? ORDER BY created_at DESC",
        [cleanPhone]
      );
      for (const o of orders) {
        const [items] = await promiseDb.query("SELECT * FROM seafood_order_items WHERE order_id = ?", [o.id]);
        o.items = items;
      }
      res.json(orders);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // -------------------------------------------------------------------------
  // ADMIN PROTECTED ENDPOINTS (/api/seafood/admin/*)
  // -------------------------------------------------------------------------
  const adminRouter = express.Router();
  adminRouter.use(requireSeafoodPortal);

  // Direct Base64 Image/Video Upload Endpoint -> saves to /uploads/seafood/...
  adminRouter.post("/upload", async (req, res) => {
    try {
      const { dataUrl, prefix = "media" } = req.body;
      if (!dataUrl || typeof dataUrl !== "string") {
        return res.status(400).json({ success: false, message: "dataUrl required." });
      }
      const savedUrl = extractSeafoodMedia(dataUrl, prefix);
      res.json({ success: true, url: savedUrl });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.get("/overview", async (req, res) => {
    try {
      const [[ordStats]] = await promiseDb.query(
        "SELECT COUNT(*) AS totalOrders, COALESCE(SUM(total_amount), 0) AS totalRevenue FROM seafood_orders"
      );
      const [[prodStats]] = await promiseDb.query(
        "SELECT COUNT(*) AS totalProducts, SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) AS availableProducts FROM seafood_products"
      );
      const [[custStats]] = await promiseDb.query("SELECT COUNT(*) AS totalCustomers FROM seafood_customers");
      const [recentOrders] = await promiseDb.query("SELECT * FROM seafood_orders ORDER BY created_at DESC LIMIT 10");
      res.json({
        success: true,
        totalOrders: Number(ordStats.totalOrders || 0),
        totalRevenue: Number(ordStats.totalRevenue || 0),
        totalProducts: Number(prodStats.totalProducts || 0),
        availableProducts: Number(prodStats.availableProducts || 0),
        totalCustomers: Number(custStats.totalCustomers || 0),
        recentOrders,
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Categories CRUD
  adminRouter.get("/categories", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT * FROM seafood_categories ORDER BY sort_order ASC, id ASC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/categories", async (req, res) => {
    try {
      const { name, description = "", image_url = null, is_active = 1, sort_order = 0 } = req.body;
      if (!name) return res.status(400).json({ success: false, message: "Category name required." });
      const key = `${slugify(req.body.category_key || name)}-${Date.now().toString().slice(-3)}`;
      const cleanImg = extractSeafoodMedia(image_url, `cat_${slugify(name)}`);
      const [r] = await promiseDb.query(
        "INSERT INTO seafood_categories (category_key, name, description, image_url, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
        [key, name.trim(), description, cleanImg, is_active ? 1 : 0, Number(sort_order || 0)]
      );
      res.status(201).json({ success: true, id: r.insertId, category_key: key });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/categories/:id", async (req, res) => {
    try {
      const { name, description = "", image_url = null, is_active = 1, sort_order = 0 } = req.body;
      if (!name) return res.status(400).json({ success: false, message: "Category name required." });
      const cleanImg = image_url === "" ? "" : extractSeafoodMedia(image_url, `cat_${req.params.id}`);
      await promiseDb.query(
        `UPDATE seafood_categories
         SET name = ?, description = ?, image_url = ?, is_active = ?, sort_order = ?
         WHERE id = ?`,
        [name.trim(), description, cleanImg, is_active ? 1 : 0, Number(sort_order || 0), req.params.id]
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/categories/:id", async (req, res) => {
    try {
      await promiseDb.query("DELETE FROM seafood_categories WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Products CRUD
  adminRouter.get("/products", async (req, res) => {
    try {
      const [rows] = await promiseDb.query(
        `SELECT p.*, c.category_key, c.name AS category_name
         FROM seafood_products p
         LEFT JOIN seafood_categories c ON p.category_id = c.id
         ORDER BY p.id DESC`
      );
      res.json(
        rows.map((p) => ({
          ...p,
          weight_options: safeJsonParse(p.weight_options, []),
          cutting_cleaning_options: safeJsonParse(p.cutting_cleaning_options, []),
          approx_pieces_before_cleaning: p.approx_pieces_before_cleaning || p.approx_pieces || "",
          approx_pieces_after_cleaning: p.approx_pieces_after_cleaning || "",
          stock_quantity: Number(p.stock_quantity ?? 0),
          mothers_special: Boolean(p.mothers_special),
        }))
      );
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/products", async (req, res) => {
    try {
      const b = req.body;
      if (!b.name) return res.status(400).json({ success: false, message: "Product name required." });
      const slug = b.slug ? slugify(b.slug) : `${slugify(b.name)}-${Date.now().toString().slice(-4)}`;
      const photoUrl = extractSeafoodMedia(b.photo_url, `prod_${slug}`);
      const weightOptions = Array.isArray(b.weight_options) ? b.weight_options : safeJsonParse(b.weight_options, []);
      const cuttingOptions = Array.isArray(b.cutting_cleaning_options)
        ? b.cutting_cleaning_options
        : safeJsonParse(b.cutting_cleaning_options, []);

      const piecesBefore = b.approx_pieces_before_cleaning || b.approx_pieces || "";
      const piecesAfter = b.approx_pieces_after_cleaning || "";

      const [r] = await promiseDb.query(
        `INSERT INTO seafood_products (
          category_id, name, slug, photo_url, approx_pieces,
          approx_pieces_before_cleaning, approx_pieces_after_cleaning,
          before_cleaning_weight, after_cleaning_weight, price, mrp,
          weight_options, cutting_cleaning_options, default_quantity, stock_quantity,
          about_description, cooking_instructions, is_available, cod_enabled, mothers_special
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.category_id || null,
          b.name,
          slug,
          photoUrl || null,
          piecesBefore,
          piecesBefore,
          piecesAfter,
          b.before_cleaning_weight || "500g",
          b.after_cleaning_weight || "360g",
          Number(b.price || 0),
          Number(b.mrp || b.price || 0),
          JSON.stringify(weightOptions),
          JSON.stringify(cuttingOptions),
          Math.max(1, Number(b.default_quantity || 1)),
          Math.max(0, Number(b.stock_quantity ?? 25)),
          b.about_description || "",
          b.cooking_instructions || "",
          b.is_available !== undefined ? (b.is_available ? 1 : 0) : 1,
          b.cod_enabled !== undefined ? (b.cod_enabled ? 1 : 0) : 1,
          b.mothers_special ? 1 : 0,
        ]
      );
      res.status(201).json({ success: true, id: r.insertId, slug });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/products/:id", async (req, res) => {
    try {
      const b = req.body;
      const photoUrl = b.photo_url === "" ? "" : extractSeafoodMedia(b.photo_url, `prod_${req.params.id}`);
      const weightOptions = Array.isArray(b.weight_options) ? b.weight_options : safeJsonParse(b.weight_options, []);
      const cuttingOptions = Array.isArray(b.cutting_cleaning_options)
        ? b.cutting_cleaning_options
        : safeJsonParse(b.cutting_cleaning_options, []);
      const piecesBefore = b.approx_pieces_before_cleaning ?? b.approx_pieces ?? "";
      const piecesAfter = b.approx_pieces_after_cleaning ?? "";

      await promiseDb.query(
        `UPDATE seafood_products SET
          category_id = ?, name = ?, photo_url = ?,
          approx_pieces = ?, approx_pieces_before_cleaning = ?, approx_pieces_after_cleaning = ?,
          before_cleaning_weight = ?, after_cleaning_weight = ?,
          price = ?, mrp = ?, weight_options = ?, cutting_cleaning_options = ?,
          default_quantity = ?, stock_quantity = ?, about_description = ?, cooking_instructions = ?,
          is_available = ?, cod_enabled = ?, mothers_special = ?
         WHERE id = ?`,
        [
          b.category_id || null,
          b.name,
          photoUrl || null,
          piecesBefore,
          piecesBefore,
          piecesAfter,
          b.before_cleaning_weight || "",
          b.after_cleaning_weight || "",
          Number(b.price || 0),
          Number(b.mrp || b.price || 0),
          JSON.stringify(weightOptions),
          JSON.stringify(cuttingOptions),
          Math.max(1, Number(b.default_quantity || 1)),
          Math.max(0, Number(b.stock_quantity ?? 25)),
          b.about_description || "",
          b.cooking_instructions || "",
          b.is_available !== undefined ? (b.is_available ? 1 : 0) : 1,
          b.cod_enabled !== undefined ? (b.cod_enabled ? 1 : 0) : 1,
          b.mothers_special ? 1 : 0,
          req.params.id,
        ]
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.patch("/products/:id/availability", async (req, res) => {
    try {
      const isAvailable = req.body.is_available ? 1 : 0;
      await promiseDb.query("UPDATE seafood_products SET is_available = ? WHERE id = ?", [isAvailable, req.params.id]);
      res.json({ success: true, is_available: isAvailable });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.patch("/products/:id/flags", async (req, res) => {
    try {
      const fields = [];
      const values = [];
      if (req.body.is_available !== undefined) {
        fields.push("is_available = ?");
        values.push(req.body.is_available ? 1 : 0);
      }
      if (req.body.cod_enabled !== undefined) {
        fields.push("cod_enabled = ?");
        values.push(req.body.cod_enabled ? 1 : 0);
      }
      if (req.body.online_payment_enabled !== undefined) {
        fields.push("online_payment_enabled = ?");
        values.push(req.body.online_payment_enabled ? 1 : 0);
      }
      if (req.body.mothers_special !== undefined) {
        fields.push("mothers_special = ?");
        values.push(req.body.mothers_special ? 1 : 0);
      }
      if (fields.length === 0) return res.json({ success: true });
      values.push(req.params.id);
      await promiseDb.query(`UPDATE seafood_products SET ${fields.join(", ")} WHERE id = ?`, values);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/products/:id", async (req, res) => {
    try {
      await promiseDb.query("DELETE FROM seafood_products WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Orders & Abandoned Checkouts
  adminRouter.get("/orders", async (req, res) => {
    try {
      const [orders] = await promiseDb.query("SELECT * FROM seafood_orders ORDER BY created_at DESC");
      for (const o of orders) {
        const [items] = await promiseDb.query("SELECT * FROM seafood_order_items WHERE order_id = ?", [o.id]);
        o.items = items;
      }
      res.json(orders);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.patch("/orders/:id/status", async (req, res) => {
    try {
      const { order_status, payment_status } = req.body;
      if (order_status) {
        await promiseDb.query("UPDATE seafood_orders SET order_status = ? WHERE id = ?", [order_status, req.params.id]);
      }
      if (payment_status) {
        await promiseDb.query("UPDATE seafood_orders SET payment_status = ? WHERE id = ?", [payment_status, req.params.id]);
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.patch("/orders/:id/partner", async (req, res) => {
    try {
      const {
        assigned_partner_id,
        assigned_partner_name,
        assigned_partner_phone,
        partner_dispatch_status,
      } = req.body;
      const fields = [];
      const values = [];
      if (assigned_partner_id !== undefined) {
        fields.push("assigned_partner_id = ?");
        values.push(assigned_partner_id || null);
      }
      if (assigned_partner_name !== undefined) {
        fields.push("assigned_partner_name = ?");
        values.push(assigned_partner_name || null);
      }
      if (assigned_partner_phone !== undefined) {
        fields.push("assigned_partner_phone = ?");
        values.push(assigned_partner_phone || null);
      }
      if (partner_dispatch_status !== undefined) {
        fields.push("partner_dispatch_status = ?");
        values.push(partner_dispatch_status || "Assigned");
        if (partner_dispatch_status === "Collected") {
          fields.push("order_status = ?");
          values.push("OUT FOR DELIVERY");
        } else if (partner_dispatch_status === "Delivered") {
          fields.push("order_status = ?");
          values.push("DELIVERED");
        }
      }
      if (fields.length > 0) {
        values.push(req.params.id);
        await promiseDb.query(`UPDATE seafood_orders SET ${fields.join(", ")} WHERE id = ?`, values);
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.get("/abandoned-carts", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT * FROM seafood_abandoned_carts ORDER BY updated_at DESC");
      res.json(
        rows.map((r) => ({
          ...r,
          items: safeJsonParse(r.cart_payload, []),
        }))
      );
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/abandoned-carts/:id/remind", async (req, res) => {
    try {
      await promiseDb.query(
        "UPDATE seafood_abandoned_carts SET reminder_count = reminder_count + 1, reminder_sent_at = CURRENT_TIMESTAMP WHERE id = ?",
        [req.params.id]
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.patch("/abandoned-carts/:id/notes", async (req, res) => {
    try {
      await promiseDb.query("UPDATE seafood_abandoned_carts SET admin_notes = ? WHERE id = ?", [
        req.body.admin_notes || "",
        req.params.id,
      ]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Customers Directory
  adminRouter.get("/customers", async (req, res) => {
    try {
      const [rows] = await promiseDb.query(
        `SELECT c.*,
                COUNT(o.id) AS orders_count,
                COALESCE(SUM(o.total_amount), 0) AS total_spent,
                MAX(o.created_at) AS last_order_at
         FROM seafood_customers c
         LEFT JOIN seafood_orders o ON o.customer_phone = c.phone
         GROUP BY c.id
         ORDER BY orders_count DESC, c.created_at DESC`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Delivery Settings (7-Day Ordering Toggle) & Pincodes
  adminRouter.get("/delivery-settings", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, config_json, updated_at FROM seafood_delivery_settings WHERE id = 1 LIMIT 1");
      const cfg = safeJsonParse(rows[0]?.config_json, {
        is_ordering_enabled: true,
        enabled_order_days: DAYS_OF_WEEK,
        delivery_day: "SUNDAY",
        closed_message: "",
      });
      res.json({ success: true, ...cfg });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/delivery-settings", async (req, res) => {
    try {
      const nextCfg = {
        is_ordering_enabled: Boolean(req.body.is_ordering_enabled),
        enabled_order_days: Array.isArray(req.body.enabled_order_days)
          ? req.body.enabled_order_days.map((d) => String(d).toUpperCase())
          : DAYS_OF_WEEK,
        delivery_day: String(req.body.delivery_day || "SUNDAY").toUpperCase(),
        closed_message: String(req.body.closed_message || ""),
      };
      await promiseDb.query(
        `INSERT INTO seafood_delivery_settings (id, config_json) VALUES (1, ?)
         ON DUPLICATE KEY UPDATE config_json = VALUES(config_json)`,
        [JSON.stringify(nextCfg)]
      );
      res.json({ success: true, ...nextCfg });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.get("/pincodes", async (req, res) => {
    try {
      const [serviceable] = await promiseDb.query("SELECT * FROM seafood_serviceable_pincodes ORDER BY id DESC");
      const [tn] = await promiseDb.query("SELECT * FROM seafood_tn_pincodes ORDER BY id DESC");
      const [overrides] = await promiseDb.query("SELECT * FROM seafood_pincode_overrides ORDER BY id DESC");
      res.json({ serviceable, tn, overrides });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/pincodes", async (req, res) => {
    try {
      const pin = String(req.body.pincode || "").replace(/\D/g, "").slice(0, 6);
      const area = String(req.body.area_name || "").trim();
      const district = String(req.body.district || "").trim();
      const fee = Number(req.body.delivery_fee ?? 40);
      const minOrder = Number(req.body.min_order_amount ?? 299);
      if (pin.length !== 6) return res.status(400).json({ success: false, message: "6-digit pincode required." });

      await promiseDb.query(
        `INSERT INTO seafood_serviceable_pincodes (pincode, delivery_fee, min_order_amount, is_active)
         VALUES (?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE delivery_fee = VALUES(delivery_fee), min_order_amount = VALUES(min_order_amount), is_active = 1`,
        [pin, fee, minOrder]
      );
      await promiseDb.query(
        `INSERT INTO seafood_tn_pincodes (pincode, area_name, district, delivery_fee, is_active)
         VALUES (?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE area_name = VALUES(area_name), district = VALUES(district), delivery_fee = VALUES(delivery_fee), is_active = 1`,
        [pin, area, district, fee]
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/pincodes/:pincode", async (req, res) => {
    try {
      await promiseDb.query("DELETE FROM seafood_serviceable_pincodes WHERE pincode = ?", [req.params.pincode]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Store, Finance & Payment Gateway Settings
  adminRouter.get("/store-settings", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, config_json, updated_at FROM seafood_store_settings WHERE id = 1 LIMIT 1");
      res.json({ success: true, ...safeJsonParse(rows[0]?.config_json, {}) });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/store-settings", async (req, res) => {
    try {
      const [existingRows] = await promiseDb.query("SELECT config_json FROM seafood_store_settings WHERE id = 1 LIMIT 1");
      const existing = safeJsonParse(existingRows[0]?.config_json, {});
      const nextCfg = {
        ...existing,
        brand_name: req.body.brand_name || existing.brand_name || "Valam Seafoods",
        cod_enabled: req.body.cod_enabled !== undefined ? Boolean(req.body.cod_enabled) : Boolean(existing.cod_enabled ?? true),
        cod_max_amount: Number(req.body.cod_max_amount ?? existing.cod_max_amount ?? 5000),
        online_payment_enabled: req.body.online_payment_enabled !== undefined ? Boolean(req.body.online_payment_enabled) : Boolean(existing.online_payment_enabled ?? true),
        payment_gateway: req.body.payment_gateway || existing.payment_gateway || "razorpay",
        razorpay_key_id: req.body.razorpay_key_id !== undefined ? req.body.razorpay_key_id : (existing.razorpay_key_id || ""),
        razorpay_key_secret: req.body.razorpay_key_secret !== undefined ? req.body.razorpay_key_secret : (existing.razorpay_key_secret || ""),
        gst_percent: Number(req.body.gst_percent ?? existing.gst_percent ?? 0),
        tax_inclusive: req.body.tax_inclusive !== undefined ? Boolean(req.body.tax_inclusive) : Boolean(existing.tax_inclusive ?? true),
        shipping_fee: Number(req.body.shipping_fee ?? existing.shipping_fee ?? 50),
        free_delivery_above: Number(req.body.free_delivery_above ?? existing.free_delivery_above ?? 799),
        whatsapp_number: req.body.whatsapp_number !== undefined ? req.body.whatsapp_number : (existing.whatsapp_number || ""),
        delivery_partners: Array.isArray(req.body.delivery_partners)
          ? req.body.delivery_partners
          : Array.isArray(existing.delivery_partners)
          ? existing.delivery_partners
          : [],
      };
      await promiseDb.query(
        `INSERT INTO seafood_store_settings (id, config_json) VALUES (1, ?)
         ON DUPLICATE KEY UPDATE config_json = VALUES(config_json)`,
        [JSON.stringify(nextCfg)]
      );
      res.json({ success: true, ...nextCfg });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Finance Ledger (Income & Expense Logs)
  adminRouter.get("/finance/logs", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT * FROM seafood_finance_ledger ORDER BY id DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/finance/logs", async (req, res) => {
    try {
      const { entry_type = "Expense", source = "Operations", amount = 0, reference_id = "", description = "", entry_date } = req.body;
      const [ins] = await promiseDb.query(
        "INSERT INTO seafood_finance_ledger (entry_type, source, amount, reference_id, description, entry_date) VALUES (?, ?, ?, ?, ?, ?)",
        [
          entry_type,
          source,
          Number(amount || 0),
          reference_id || `TXN-${Date.now().toString().slice(-6)}`,
          description,
          entry_date || new Date().toISOString().split("T")[0],
        ]
      );
      res.status(201).json({ success: true, id: ins.insertId });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/finance/logs/:id", async (req, res) => {
    try {
      await promiseDb.query("DELETE FROM seafood_finance_ledger WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Coupons & Discount Leads
  adminRouter.get("/coupons", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT * FROM seafood_coupons ORDER BY id DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/coupons", async (req, res) => {
    try {
      const code = String(req.body.code || "").trim().toUpperCase();
      if (!code) return res.status(400).json({ success: false, message: "Coupon code required." });
      await promiseDb.query(
        "INSERT INTO seafood_coupons (code, discount_type, discount_value, min_order_amount, is_active) VALUES (?, ?, ?, ?, ?)",
        [
          code,
          req.body.discount_type === "flat" ? "flat" : "percentage",
          Number(req.body.discount_value || 10),
          Number(req.body.min_order_amount || 0),
          req.body.is_active !== false ? 1 : 0,
        ]
      );
      res.status(201).json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/coupons/:id", async (req, res) => {
    try {
      await promiseDb.query("DELETE FROM seafood_coupons WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.get("/discount-leads", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT * FROM seafood_discount_leads ORDER BY created_at DESC");
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // CMS Content
  adminRouter.put("/cms/:section", async (req, res) => {
    try {
      const section = String(req.params.section || "").trim();
      const payload = extractSeafoodMedia(req.body, `cms_${section}`);
      await promiseDb.query(
        `INSERT INTO seafood_cms_content (content_key, content_json) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)`,
        [section, JSON.stringify(payload)]
      );
      res.json({ success: true, section, data: payload });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // RBAC & Seafood Admin Users
  adminRouter.get("/rbac/permissions", async (req, res) => {
    try {
      const [roles] = await promiseDb.query("SELECT * FROM seafood_roles ORDER BY id ASC");
      const [permissions] = await promiseDb.query("SELECT * FROM seafood_permissions ORDER BY id ASC");
      const [mappings] = await promiseDb.query(
        `SELECT rp.role_id, r.role_key, p.perm_key
         FROM seafood_role_permissions rp
         JOIN seafood_roles r ON rp.role_id = r.id
         JOIN seafood_permissions p ON rp.permission_id = p.id`
      );
      const rolePermissions = {};
      roles.forEach((r) => {
        rolePermissions[r.role_key] = [];
      });
      mappings.forEach((m) => {
        if (!rolePermissions[m.role_key]) rolePermissions[m.role_key] = [];
        rolePermissions[m.role_key].push(m.perm_key);
      });
      res.json({ roles, permissions, rolePermissions });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/rbac/roles", async (req, res) => {
    try {
      const { role_name, permissions } = req.body;
      if (!role_name || !String(role_name).trim()) {
        return res.status(400).json({ success: false, message: "Role name is required." });
      }
      const cleanName = String(role_name).trim();
      const baseKey = cleanName
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 40) || "CUSTOM_ROLE";
      let roleKey = baseKey;
      const [dup] = await promiseDb.query("SELECT id FROM seafood_roles WHERE role_key = ? LIMIT 1", [roleKey]);
      if (dup.length > 0) roleKey = `${baseKey}_${Date.now().toString().slice(-4)}`;

      const [ins] = await promiseDb.query(
        "INSERT INTO seafood_roles (role_key, role_name) VALUES (?, ?)",
        [roleKey, cleanName]
      );
      const newRoleId = ins.insertId;

      if (Array.isArray(permissions) && permissions.length > 0) {
        const [permRows] = await promiseDb.query(
          "SELECT id, perm_key FROM seafood_permissions WHERE perm_key IN (?)",
          [permissions]
        );
        for (const p of permRows) {
          await promiseDb.query(
            "INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id) VALUES (?, ?)",
            [newRoleId, p.id]
          );
        }
      }
      res.status(201).json({ success: true, id: newRoleId, role_key: roleKey, role_name: cleanName });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/rbac/roles/:roleId", async (req, res) => {
    try {
      const { role_name } = req.body;
      if (!role_name) return res.status(400).json({ success: false, message: "role_name required." });
      await promiseDb.query("UPDATE seafood_roles SET role_name = ? WHERE id = ?", [role_name.trim(), req.params.roleId]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/rbac/roles/:roleId", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, role_key FROM seafood_roles WHERE id = ? LIMIT 1", [req.params.roleId]);
      if (rows.length === 0) return res.status(404).json({ success: false, message: "Role not found." });
      if (rows[0].role_key === "SUPER_ADMIN" || rows[0].id === 1) {
        return res.status(400).json({ success: false, message: "System Super Admin role cannot be deleted." });
      }
      const [assigned] = await promiseDb.query("SELECT COUNT(*) AS cnt FROM seafood_admin_users WHERE role_id = ?", [rows[0].id]);
      if ((assigned[0]?.cnt || 0) > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete role: ${assigned[0].cnt} staff member(s) are currently assigned to it.`,
        });
      }
      await promiseDb.query("DELETE FROM seafood_role_permissions WHERE role_id = ?", [rows[0].id]);
      await promiseDb.query("DELETE FROM seafood_roles WHERE id = ?", [rows[0].id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/rbac/roles/:roleId/permissions", async (req, res) => {
    try {
      const roleParam = req.params.roleId;
      const keys = Array.isArray(req.body.permissions) ? req.body.permissions : [];
      const [roleRows] = await promiseDb.query(
        "SELECT id FROM seafood_roles WHERE id = ? OR role_key = ? LIMIT 1",
        [Number(roleParam) || 0, roleParam]
      );
      if (roleRows.length === 0) return res.status(404).json({ success: false, message: "Role not found." });
      const numericRoleId = roleRows[0].id;

      await promiseDb.query("DELETE FROM seafood_role_permissions WHERE role_id = ?", [numericRoleId]);
      if (keys.length > 0) {
        const [permRows] = await promiseDb.query(
          "SELECT id, perm_key FROM seafood_permissions WHERE perm_key IN (?)",
          [keys]
        );
        for (const p of permRows) {
          await promiseDb.query(
            "INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id) VALUES (?, ?)",
            [numericRoleId, p.id]
          );
        }
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.get("/staff", async (req, res) => {
    try {
      const [rows] = await promiseDb.query(
        `SELECT u.id, u.staff_code, u.name, u.username, u.phone, u.role_id, r.role_key, r.role_name, u.is_active, u.created_at
         FROM seafood_admin_users u
         LEFT JOIN seafood_roles r ON u.role_id = r.id
         ORDER BY u.id ASC`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.post("/staff", async (req, res) => {
    try {
      const { name, username, password, role_id, role_key, staff_code, phone, is_active } = req.body;
      const cleanUser = String(username || "").trim().toLowerCase();
      if (!name || !cleanUser || !password) {
        return res.status(400).json({ success: false, message: "Name, username, and password are required." });
      }
      const [orgMatch] = await promiseDb.query("SELECT id FROM users WHERE LOWER(username) = ? LIMIT 1", [cleanUser]);
      if (orgMatch.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Username '${cleanUser}' is already used in Pure Organics. Use a unique Seafood username.`,
        });
      }
      const [seaMatch] = await promiseDb.query("SELECT id FROM seafood_admin_users WHERE LOWER(username) = ? LIMIT 1", [cleanUser]);
      if (seaMatch.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Username '${cleanUser}' already exists in Seafood Admin.`,
        });
      }

      let resolvedRoleId = Number(role_id || 0);
      if (!resolvedRoleId && role_key) {
        const [r] = await promiseDb.query("SELECT id FROM seafood_roles WHERE role_key = ? LIMIT 1", [role_key]);
        resolvedRoleId = r[0]?.id || 0;
      }
      if (!resolvedRoleId) {
        const [firstRole] = await promiseDb.query("SELECT id FROM seafood_roles ORDER BY id ASC LIMIT 1");
        resolvedRoleId = firstRole[0]?.id || 1;
      }

      const hash = await bcrypt.hash(String(password), 10);
      const activeFlag = is_active === undefined ? 1 : is_active ? 1 : 0;
      const [ins] = await promiseDb.query(
        "INSERT INTO seafood_admin_users (staff_code, name, username, phone, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [staff_code ? String(staff_code).trim() : null, name.trim(), cleanUser, phone ? String(phone).trim() : null, hash, resolvedRoleId, activeFlag]
      );
      res.status(201).json({ success: true, id: ins.insertId });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.put("/staff/:id", async (req, res) => {
    try {
      const { name, username, role_id, is_active, password, staff_code, phone } = req.body;
      const fields = [];
      const vals = [];
      if (staff_code !== undefined) {
        fields.push("staff_code = ?");
        vals.push(staff_code ? String(staff_code).trim() : null);
      }
      if (name !== undefined) {
        fields.push("name = ?");
        vals.push(String(name).trim());
      }
      if (username !== undefined && String(username).trim()) {
        const cleanUser = String(username).trim().toLowerCase();
        const [dup] = await promiseDb.query(
          "SELECT id FROM seafood_admin_users WHERE LOWER(username) = ? AND id <> ? LIMIT 1",
          [cleanUser, req.params.id]
        );
        if (dup.length > 0) {
          return res.status(400).json({ success: false, message: `Username '${cleanUser}' is already taken.` });
        }
        fields.push("username = ?");
        vals.push(cleanUser);
      }
      if (phone !== undefined) {
        fields.push("phone = ?");
        vals.push(phone ? String(phone).trim() : null);
      }
      if (role_id !== undefined) {
        fields.push("role_id = ?");
        vals.push(Number(role_id));
      }
      if (is_active !== undefined) {
        fields.push("is_active = ?");
        vals.push(is_active ? 1 : 0);
      }
      if (password && String(password).trim()) {
        fields.push("password_hash = ?");
        vals.push(await bcrypt.hash(String(password).trim(), 10));
      }
      if (fields.length === 0) return res.json({ success: true });
      vals.push(req.params.id);
      await promiseDb.query(`UPDATE seafood_admin_users SET ${fields.join(", ")} WHERE id = ?`, vals);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  adminRouter.delete("/staff/:id", async (req, res) => {
    try {
      const [rows] = await promiseDb.query("SELECT id, username FROM seafood_admin_users WHERE id = ? LIMIT 1", [req.params.id]);
      if (rows[0]?.username === "owner_sea") {
        return res.status(400).json({ success: false, message: "Root Seafood Owner account cannot be deleted." });
      }
      await promiseDb.query("DELETE FROM seafood_admin_users WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.use("/admin", adminRouter);
  app.use("/api/seafood", router);
};
