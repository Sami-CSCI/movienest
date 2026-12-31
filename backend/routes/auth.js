const express = require("express");
const bcrypt = require("bcryptjs");
const { db } = require("../db");
const { createToken, requireLogin } = require("../middleware/auth");
const { clean, checkText, validateSignup, hasErrors } = require("../utils/validate");
const sendEmail = require("../utils/email");

const router = express.Router();

// SIGN UP
router.post("/signup", async (req, res) => {
  const { data, errors } = validateSignup(req.body);
  if (hasErrors(errors)) return res.status(400).json({ error: "Please check the form", errors });

  const passwordHash = await bcrypt.hash(data.password, 10);

  let result;
  try {
    [result] = await db.query("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
      data.name,
      data.email,
      passwordHash,
    ]);
  } catch (error) {
    if (error.code !== "ER_DUP_ENTRY") throw error;
    return res.status(409).json({
      error: "Please check the form",
      errors: { email: "This email already has an account" },
    });
  }

  const user = { id: result.insertId, name: data.name, email: data.email, role: "user" };
  sendEmail(user.email, "Welcome to MovieNest", `Hi ${user.name}, your MovieNest account is ready.`);
  res.status(201).json({ token: createToken(user), user });
});

// LOG IN
router.post("/login", async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }

  res.json({
    token: createToken(user),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// READ my account
router.get("/me", requireLogin, (req, res) => {
  res.json(req.user);
});

// UPDATE my name
router.put("/me", requireLogin, async (req, res) => {
  const name = clean(req.body?.name);
  const errors = {};
  checkText(errors, "name", name, "Name", 100);
  if (hasErrors(errors)) return res.status(400).json({ error: errors.name, errors });

  await db.query("UPDATE users SET name = ? WHERE id = ?", [name, req.user.id]);
  res.json({ ...req.user, name });
});

module.exports = router;
