const jwt = require("jsonwebtoken");
const { db } = require("../db");

function createToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Authentication: who are you?
async function requireLogin(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Please log in first" });
  }

  const [rows] = await db.query("SELECT id, name, email, role FROM users WHERE id = ?", [payload.id]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "This account no longer exists" });
  }

  req.user = rows[0];
  next();
}

// Authorization: are you allowed to do this?
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can do this" });
  }
  next();
}

module.exports = { createToken, requireLogin, requireAdmin };
