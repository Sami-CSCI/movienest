const express = require("express");
const { db } = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");
const { checkId } = require("../middleware/errors");
const { validateMessage, hasErrors } = require("../utils/validate");
const sendEmail = require("../utils/email");

const router = express.Router();
router.param("id", checkId);

// CREATE a message (contact form, open to everyone)
router.post("/", async (req, res) => {
  const { data, errors } = validateMessage(req.body);
  if (hasErrors(errors)) return res.status(400).json({ error: "Please check the form", errors });

  await db.query("INSERT INTO messages SET ?", [data]);
  if (process.env.ADMIN_EMAIL) {
    sendEmail(
      process.env.ADMIN_EMAIL,
      `New message: ${data.subject}`,
      `From ${data.name} (${data.email})\n\n${data.message}`
    );
  }
  res.status(201).json({ message: "Message sent" });
});

// Everything below is for admins only
router.use(requireLogin, requireAdmin);

// READ all messages
router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM messages ORDER BY id DESC");
  res.json(rows);
});

// UPDATE: mark a message as read
router.put("/:id/read", async (req, res) => {
  const [result] = await db.query("UPDATE messages SET is_read = TRUE WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Message not found" });
  res.json({ message: "Marked as read" });
});

// DELETE a message
router.delete("/:id", async (req, res) => {
  const [result] = await db.query("DELETE FROM messages WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Message not found" });
  res.json({ message: "Message deleted" });
});

module.exports = router;
