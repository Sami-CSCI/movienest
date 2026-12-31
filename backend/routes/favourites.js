const express = require("express");
const { db } = require("../db");
const { requireLogin } = require("../middleware/auth");
const { checkId } = require("../middleware/errors");

const router = express.Router();
router.param("id", checkId);
router.use(requireLogin);

// READ my favourites, joined with the movie of each one
router.get("/", async (req, res) => {
  const [rows] = await db.query(
    `SELECT favourites.id, favourites.movie_id, favourites.status,
            movies.title, movies.genre, movies.year, movies.rating
     FROM favourites
     INNER JOIN movies ON movies.id = favourites.movie_id
     WHERE favourites.user_id = ?
     ORDER BY favourites.id DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// CREATE a favourite
router.post("/", async (req, res) => {
  const movieId = Number(req.body?.movie_id);
  if (!Number.isInteger(movieId)) return res.status(400).json({ error: "Choose a movie" });

  try {
    const [result] = await db.query("INSERT INTO favourites (user_id, movie_id) VALUES (?, ?)", [
      req.user.id,
      movieId,
    ]);
    res.status(201).json({ id: result.insertId, movie_id: movieId, status: "To watch" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "This movie is already in your favourites" });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({ error: "Movie not found" });
    }
    throw error;
  }
});

// UPDATE the status of my favourite
router.put("/:id", async (req, res) => {
  const status = req.body?.status;
  if (!["To watch", "Watched"].includes(status)) {
    return res.status(400).json({ error: "Status must be To watch or Watched" });
  }

  const [result] = await db.query("UPDATE favourites SET status = ? WHERE id = ? AND user_id = ?", [
    status,
    req.params.id,
    req.user.id,
  ]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Favourite not found" });
  res.json({ id: Number(req.params.id), status });
});

// DELETE my favourite
router.delete("/:id", async (req, res) => {
  const [result] = await db.query("DELETE FROM favourites WHERE id = ? AND user_id = ?", [
    req.params.id,
    req.user.id,
  ]);
  if (result.affectedRows === 0) return res.status(404).json({ error: "Favourite not found" });
  res.json({ message: "Favourite deleted" });
});

module.exports = router;
