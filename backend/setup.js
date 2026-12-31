const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
const { config, database } = require("./db");

function readSql(file) {
  return fs.readFileSync(path.join(__dirname, "database", file), "utf8");
}

// Runs every time the server starts. It only adds what is missing.
async function setupDatabase() {
  const connection = await mysql.createConnection({ ...config, multipleStatements: true });

  try {
    await connection.query("CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4", [database]);
    await connection.query("USE ??", [database]);
    await connection.query(readSql("schema.sql"));

    // Databases made before posters existed do not have this column yet
    const [posterColumn] = await connection.query("SHOW COLUMNS FROM movies LIKE 'poster_url'");
    if (posterColumn.length === 0) {
      await connection.query("ALTER TABLE movies ADD poster_url VARCHAR(500) NOT NULL DEFAULT '' AFTER color2");
      await connection.query(readSql("posters.sql"));
      console.log("Added the movie posters");
    }

    const [movies] = await connection.query("SELECT id FROM movies LIMIT 1");
    if (movies.length === 0) {
      await connection.query(readSql("seed.sql"));
      await connection.query(readSql("posters.sql"));
      console.log("Added the starter movies");
    }

    const [admins] = await connection.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (admins.length === 0 && ADMIN_EMAIL && ADMIN_PASSWORD) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await connection.query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
        [ADMIN_NAME || "Admin", ADMIN_EMAIL.toLowerCase(), passwordHash]
      );
      console.log("Created the admin account");
    }
  } finally {
    await connection.end();
  }
}

module.exports = setupDatabase;
