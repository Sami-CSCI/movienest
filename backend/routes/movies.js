const express = require("express");
const { db } = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");
const { checkId } = require("../middleware/errors");
const { validateMovie, hasErrors } = require("../utils/validate");

const router = express.Router();
router.param("id", checkId);

// READ all movies
router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM movies ORDER BY id");
  res.json(rows);
});

// READ one movie
router.get("/:id", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM movies WHERE id = ?", [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "Movie not found" });
  res.json(rows[0]);
});

// CREATE a movie (admin)
router.post("/", requireLogin, requireAdmin, async (req, res) => {
  const { data, errors } = validateMovie(req.body);
  if (hasErrors(errors)) return res.status(400).json({ error: "Please check the form", errors });

  const [result] = await db.query("INSERT INTO movies SET ?", [data]);
  res.status(201).json({ id: result.insertId, ...data });
});

// UPDATE a movie (admin)
router.put("/:id", requireLogin, requireAdmin, async (req, res) => {
  const { data, errors } = validateMovie(req.body);
  if (hasErrors(errors)) return res.status(400).json({ error: "Please check the form", errors });

  const [result] = await db.query("UPDATE movies SET ? WHERE id = ?", [data, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Movie not found" });
  res.json({ id: Number(req.params.id), ...data });
});

// DELETE a movie (admin)
router.delete("/:id", requireLogin, requireAdmin, async (req, res) => {
  const [result] = await db.query("DELETE FROM movies WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Movie not found" });
  res.json({ message: "Movie deleted" });
});

module.exports = router;
