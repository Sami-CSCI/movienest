const mysql = require("mysql2/promise");

const config = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
};
const database = process.env.DB_NAME || "movienest_db";

const db = mysql.createPool({
  ...config,
  database,
  connectionLimit: 10,
  decimalNumbers: true,
});

module.exports = { db, config, database };
