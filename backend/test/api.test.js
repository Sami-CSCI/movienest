// Run with "npm test". Uses its own database (movienest_test), never the real one.
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const { spawn } = require("node:child_process");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

process.env.DB_NAME = "movienest_test";
const { db } = require("../db");
const setupDatabase = require("../setup");

const URL = "http://localhost:5055";
const admin = { email: "admin@test.com", password: "admin-pass-1" };
const movie = {
  title: "Up", year: 2009, genre: "Animation", rating: 8.3, duration: "1h 36m",
  director: "Pete Docter", description: "A house flies.", color1: "#112233", color2: "#445566",
};
let server, userToken, adminToken, userId;

async function call(method, address, { token, body } = {}) {
  const res = await fetch(URL + address, {
    method,
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

before(async () => {
  Object.assign(process.env, {
    PORT: "5055", JWT_SECRET: "test-secret", ADMIN_EMAIL: admin.email, ADMIN_PASSWORD: admin.password,
    BREVO_API_KEY: "",
  });
  await setupDatabase();
  await db.query("DELETE FROM users");
  await db.query("DELETE FROM messages");
  await db.query("DROP TABLE favourites, movies");

  server = spawn(process.execPath, ["server.js"], { cwd: path.join(__dirname, ".."), env: process.env });
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (text) => String(text).includes("running") && resolve());
    server.stderr.on("data", (text) => reject(new Error(String(text))));
  });
});

after(async () => {
  server?.kill();
  await db.end();
});

test("sign up checks the data and creates a normal user", async () => {
  const bad = await call("POST", "/api/auth/signup", { body: { name: "", email: "x", password: "123" } });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.errors), ["name", "email", "password"]);

  const body = { name: "Lina", email: "lina@test.com", password: "password1", role: "admin" };
  const ok = await call("POST", "/api/auth/signup", { body });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.user.role, "user");
  userToken = ok.body.token;
  userId = ok.body.user.id;

  assert.equal((await call("POST", "/api/auth/signup", { body })).status, 409);
  const [rows] = await db.query("SELECT password_hash FROM users WHERE id = ?", [userId]);
  assert.notEqual(rows[0].password_hash, body.password);
});

test("log in", async () => {
  assert.equal((await call("POST", "/api/auth/login", { body: { email: "lina@test.com", password: "no" } })).status, 401);
  assert.equal((await call("POST", "/api/auth/login")).status, 401);
  const ok = await call("POST", "/api/auth/login", { body: admin });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.password_hash, undefined);
  adminToken = ok.body.token;
});

test("only admins can change movies", async () => {
  assert.equal((await call("GET", "/api/movies")).body.length, 8);
  assert.equal((await call("POST", "/api/movies", { body: movie })).status, 401);
  assert.equal((await call("POST", "/api/movies", { body: movie, token: userToken })).status, 403);
  assert.equal((await call("POST", "/api/movies", { body: { ...movie, rating: 11 }, token: adminToken })).status, 400);

  const made = await call("POST", "/api/movies", { body: movie, token: adminToken });
  assert.equal(made.status, 201);
  const address = `/api/movies/${made.body.id}`;
  assert.equal((await call("PUT", address, { body: { ...movie, title: "Up 2" }, token: adminToken })).status, 200);
  assert.equal((await call("GET", address)).body.title, "Up 2");
  assert.equal((await call("DELETE", address, { token: userToken })).status, 403);
  assert.equal((await call("DELETE", address, { token: adminToken })).status, 200);
  assert.equal((await call("GET", address)).status, 404);
  assert.equal((await call("GET", "/api/movies/1abc")).status, 400);
});

test("movie posters", async () => {
  const movies = (await call("GET", "/api/movies")).body;
  assert.ok(movies.every((item) => item.poster_url.startsWith("https://")));
  const bad = await call("POST", "/api/movies", { body: { ...movie, poster_url: "javascript:alert(1)" }, token: adminToken });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.poster_url);
});

test("favourites belong to one user", async () => {
  assert.equal((await call("GET", "/api/favourites")).status, 401);
  const made = await call("POST", "/api/favourites", { token: userToken, body: { movie_id: 1 } });
  assert.equal(made.status, 201);
  assert.equal((await call("POST", "/api/favourites", { token: userToken, body: { movie_id: 1 } })).status, 409);
  assert.equal((await call("POST", "/api/favourites", { token: userToken, body: { movie_id: 999 } })).status, 404);

  const address = `/api/favourites/${made.body.id}`;
  assert.equal((await call("PUT", address, { token: adminToken, body: { status: "Watched" } })).status, 404);
  assert.equal((await call("DELETE", address, { token: adminToken })).status, 404);
  assert.equal((await call("PUT", address, { token: userToken, body: { status: "Nope" } })).status, 400);
  assert.equal((await call("PUT", address, { token: userToken, body: { status: "Watched" } })).status, 200);
  const list = await call("GET", "/api/favourites", { token: userToken });
  assert.equal(list.body[0].title, "Inception");
  assert.equal(list.body[0].status, "Watched");
});

test("an admin can save and remove favourites too", async () => {
  const made = await call("POST", "/api/favourites", { token: adminToken, body: { movie_id: 2 } });
  assert.equal(made.status, 201);
  assert.equal((await call("GET", "/api/favourites", { token: adminToken })).body.length, 1);
  assert.equal((await call("DELETE", `/api/favourites/${made.body.id}`, { token: adminToken })).status, 200);
  assert.equal((await call("GET", "/api/favourites", { token: adminToken })).body.length, 0);
});

test("the admin password follows the settings", async () => {
  process.env.ADMIN_PASSWORD = "admin-pass-2";
  await setupDatabase();
  assert.equal((await call("POST", "/api/auth/login", { body: admin })).status, 401);
  assert.equal((await call("POST", "/api/auth/login", { body: { ...admin, password: "admin-pass-2" } })).status, 200);
  const [rows] = await db.query("SELECT id FROM users WHERE role = 'admin'");
  assert.equal(rows.length, 1);
});

test("contact messages", async () => {
  const body = { name: "Omar", email: "omar@test.com", subject: "Hi", message: "Add a movie" };
  assert.equal((await call("POST", "/api/messages", { body: { ...body, email: "omar" } })).status, 400);
  assert.equal((await call("POST", "/api/messages", { body })).status, 201);
  assert.equal((await call("GET", "/api/messages", { token: userToken })).status, 403);
  const [message] = (await call("GET", "/api/messages", { token: adminToken })).body;
  assert.equal((await call("PUT", `/api/messages/${message.id}/read`, { token: adminToken })).status, 200);
  assert.equal((await call("DELETE", `/api/messages/${message.id}`, { token: adminToken })).status, 200);
});

test("admins manage users, but not themselves", async () => {
  const users = (await call("GET", "/api/users", { token: adminToken })).body;
  const me = users.find((user) => user.role === "admin");
  assert.equal(users.find((user) => user.id === userId).favourites, 1);
  assert.equal((await call("DELETE", `/api/users/${me.id}`, { token: adminToken })).status, 400);
  assert.equal((await call("PUT", `/api/users/${userId}/role`, { token: adminToken, body: { role: "admin" } })).status, 200);
  assert.equal((await call("GET", "/api/users", { token: userToken })).status, 200);

  assert.equal((await call("DELETE", `/api/users/${userId}`, { token: adminToken })).status, 200);
  assert.equal((await call("GET", "/api/auth/me", { token: userToken })).status, 401);
  const [rows] = await db.query("SELECT id FROM favourites WHERE user_id = ?", [userId]);
  assert.equal(rows.length, 0);
});
