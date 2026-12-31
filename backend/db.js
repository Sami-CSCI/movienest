const mysql = require("mysql2/promise");

const config = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  // Proves that we are talking to the real database (needed on Railway)
  serverPublicKey: process.env.DB_PUBLIC_KEY?.replaceAll("\\n", "\n"),
};
const database = process.env.DB_NAME || "movienest_db";

const db = mysql.createPool({
  ...config,
  database,
  connectionLimit: 10,
  decimalNumbers: true,
});

module.exports = { db, config, database };
