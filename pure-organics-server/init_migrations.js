const mysql = require("mysql2");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Selva@123",
  database: process.env.DB_NAME || "pure_organics",
});

async function run() {
  console.log("Starting migrations & seed checks...");

  // 1. Ensure columns on orders
  const [cols] = await db.promise().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders'");
  const existingCols = cols.map(c => c.COLUMN_NAME.toLowerCase());
  
  if (!existingCols.includes("district")) {
    await db.promise().query("ALTER TABLE orders ADD COLUMN district VARCHAR(100) DEFAULT NULL");
    console.log("Added column district to orders");
  }
  if (!existingCols.includes("delivery_partner")) {
    await db.promise().query("ALTER TABLE orders ADD COLUMN delivery_partner VARCHAR(100) DEFAULT 'ST Courier Express'");
    console.log("Added column delivery_partner to orders");
  }
  try {
    await db.promise().query("ALTER TABLE orders MODIFY COLUMN status ENUM('Placed','Packed','Shipped','Delivered','Cancelled','Dispatched') DEFAULT 'Placed'");
  } catch (e) {}

  // 1b. Ensure image_scale column on products
  try {
    const [prodCols] = await db.promise().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products'");
    const existingProdCols = prodCols.map(c => c.COLUMN_NAME.toLowerCase());
    if (!existingProdCols.includes("image_scale")) {
      await db.promise().query("ALTER TABLE products ADD COLUMN image_scale DECIMAL(3,2) DEFAULT 1.00");
      console.log("Added column image_scale to products");
    }
  } catch (e) {}

  // 2. Ensure returns & return_items tables
  await db.promise().query(`
    CREATE TABLE IF NOT EXISTS returns (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      user_id INT NULL,
      customer_name VARCHAR(150) NULL,
      customer_phone VARCHAR(20) NULL,
      customer_email VARCHAR(150) NULL,
      reason VARCHAR(255) NOT NULL,
      description TEXT,
      proof_images LONGTEXT,
      return_type ENUM('Refund', 'Replacement') NOT NULL DEFAULT 'Refund',
      status ENUM('Requested', 'Approved', 'Rejected', 'Pickup Scheduled', 'Item Received', 'Inspection Passed', 'Inspection Failed', 'Refund Processed') NOT NULL DEFAULT 'Requested',
      rejection_reason TEXT NULL,
      pickup_partner VARCHAR(100) NULL,
      pickup_tracking_id VARCHAR(100) NULL,
      qc_notes TEXT NULL,
      qc_passed TINYINT(1) NULL,
      refund_method ENUM('Store Credit', 'Payment Gateway', 'Bank Transfer') NULL,
      bank_details JSON NULL,
      refund_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      refund_ref VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_order (order_id),
      INDEX idx_phone (customer_phone),
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await db.promise().query(`
    CREATE TABLE IF NOT EXISTS return_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      return_id INT NOT NULL,
      order_item_id INT NULL,
      inventory_id INT NULL,
      product_name VARCHAR(255) NOT NULL,
      variant_name VARCHAR(100) DEFAULT 'Standard',
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      total_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_return (return_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 3. Ensure carts & cart_items tables
  await db.promise().query(`
    CREATE TABLE IF NOT EXISTS carts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(100) NOT NULL UNIQUE,
      user_id INT NULL,
      guest_name VARCHAR(100) NULL,
      guest_email VARCHAR(150) NULL,
      guest_phone VARCHAR(20) NULL,
      status ENUM('Active', 'Abandoned', 'Converted', 'Cleared') NOT NULL DEFAULT 'Active',
      total_value DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      admin_notes TEXT NULL,
      reminder_sent_at TIMESTAMP NULL,
      reminder_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_status (status),
      INDEX idx_user (user_id),
      INDEX idx_phone (guest_phone),
      INDEX idx_updated (updated_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await db.promise().query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      cart_id INT NOT NULL,
      product_id INT NULL,
      variant_id INT NULL,
      product_name VARCHAR(255) NOT NULL,
      variant_name VARCHAR(100) DEFAULT 'Standard',
      quantity INT NOT NULL DEFAULT 1,
      price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_cart (cart_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 4. Initial orders check (clean state - no mock seed)
  console.log("Orders table ready for live customer orders.");

  // 5. Returns table ready
  console.log("Returns table ready for live claims.");

  // 6. Carts and abandoned carts table ready
  console.log("Carts table ready for live abandoned cart tracking.");

  console.log("Migrations & seed verification completed successfully!");
  db.end();
}

run().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
