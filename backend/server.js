require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const setupDatabase = require("./setup");
const { notFound, errorHandler } = require("./middleware/errors");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();

app.use(cors({ origin: (process.env.FRONTEND_URL || "http://localhost:5173").split(",") }));
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "MovieNest API is running" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/movies", require("./routes/movies"));
app.use("/api/favourites", require("./routes/favourites"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/users", require("./routes/users"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

setupDatabase()
  .then(() => {
    app.listen(PORT, (error) => {
      if (error) {
        console.error(`Could not start on port ${PORT}:`, error.message);
        process.exit(1);
      }
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not set up MySQL:", error.message || error.code);
    process.exit(1);
  });
