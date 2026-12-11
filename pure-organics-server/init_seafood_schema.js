const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const mysql = require("mysql2/promise");

async function initSeafoodSchema() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "pure_organics",
    charset: "utf8mb4",
    multipleStatements: true,
  });

  try {
    const sqlPath = path.join(__dirname, "seafood_schema.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");
    await conn.query(sql);

    const [tables] = await conn.query("SHOW TABLES LIKE 'seafood_%'");
    const [[prodCount]] = await conn.query("SELECT COUNT(*) AS cnt FROM seafood_products");
    const [[catCount]] = await conn.query("SELECT COUNT(*) AS cnt FROM seafood_categories");
    const [[adminCount]] = await conn.query("SELECT COUNT(*) AS cnt FROM seafood_admin_users");
    const [[permCount]] = await conn.query("SELECT COUNT(*) AS cnt FROM seafood_permissions");
    const [[rpCount]] = await conn.query("SELECT COUNT(*) AS cnt FROM seafood_role_permissions");

    console.log("Verified seafood_* tables:", tables.length);
    console.log(
      "Counts -> categories:",
      catCount.cnt,
      "products:",
      prodCount.cnt,
      "admins:",
      adminCount.cnt,
      "permissions:",
      permCount.cnt,
      "role_permissions:",
      rpCount.cnt
    );
  } finally {
    await conn.end();
  }
}

initSeafoodSchema().catch((err) => {
  console.error("Seafood schema init failed:", err.code, err.sqlMessage || err.message);
  process.exit(1);
});
