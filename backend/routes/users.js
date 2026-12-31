const express = require("express");
const { db } = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");
const { checkId } = require("../middleware/errors");

const router = express.Router();
router.param("id", checkId);
router.use(requireLogin, requireAdmin);

// An admin cannot change or delete their own account, so one admin always stays
function notMyself(req, res, next) {
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: "You cannot do this to your own account" });
  }
  next();
}

// READ all users, with how many favourites each one has
router.get("/", async (req, res) => {
  const [rows] = await db.query(
    `SELECT users.id, users.name, users.email, users.role, users.created_at,
            COUNT(favourites.id) AS favourites
     FROM users
     LEFT JOIN favourites ON favourites.user_id = users.id
     GROUP BY users.id
     ORDER BY users.id`
  );
  res.json(rows);
});

// UPDATE the role of a user
router.put("/:id/role", notMyself, async (req, res) => {
  const role = req.body?.role;
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ error: "Role must be user or admin" });
  }

  const [result] = await db.query("UPDATE users SET role = ? WHERE id = ?", [role, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
  res.json({ id: Number(req.params.id), role });
});

// DELETE a user (their favourites are deleted too, see ON DELETE CASCADE)
router.delete("/:id", notMyself, async (req, res) => {
  const [result] = await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
  res.json({ message: "User deleted" });
});

module.exports = router;
