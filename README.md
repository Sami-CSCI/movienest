# MovieNest

MovieNest is a full stack movie website made for the CSCI426 Advanced Web Programming project.
It helps people who spend too much time choosing what to watch: browse a list of good movies, search and filter
them, save the ones you like to your account, and mark them as watched.

- **Phase 1** (React website): Sami Zorkot and Issa Hammad. The code as it was then is in the tag `phase-1`.
- **Phase 2** (Node.js server, MySQL database, accounts and dashboards): Sami Zorkot.

- Website: https://sami-csci.github.io/movienest/
- API: https://movienest-production.up.railway.app/api/movies

## Features

- Sign up and log in. Passwords are hashed with bcrypt and the login uses a JSON Web Token (JWT).
- Two roles, **user** and **admin**. The server checks the role on every protected request.
- Users and admins save movies to their own favourites, mark them as To watch or Watched, remove them, and see
  their dashboard.
- Admins add, edit and delete movies, see the registered users, change roles, delete users, and read the contact messages.
- Every movie has a poster image, with a coloured card as a backup if the image cannot load.
- Every form is validated on the server and shows clear errors.
- Optional email notifications (welcome email, new contact message) with Brevo.

## Technologies

| Part | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS 4, Untitled UI (Button and Badge) |
| Backend | Node.js, Express 5, mysql2, bcryptjs, jsonwebtoken, cors, dotenv |
| Database | MySQL (XAMPP and phpMyAdmin on a laptop) |
| Hosting | GitHub Pages (frontend), Railway (backend and MySQL) |

## Folders

```
backend/
  server.js        starts the API
  db.js            MySQL connection
  setup.js         creates the tables, starter movies and first admin
  database/        schema.sql, seed.sql and posters.sql
  middleware/      login check, admin check, error handling
  routes/          auth, movies, favourites, messages, users
  utils/           validation and email
  test/            API tests
src/               React website (pages, components, api.js, AuthContext.jsx)
```

## Database

```mermaid
erDiagram
  users ||--o{ favourites : saves
  movies ||--o{ favourites : "is saved in"
  users { int id PK
    varchar name
    varchar email UK
    varchar password_hash
    enum role }
  movies { int id PK
    varchar title
    smallint year
    varchar genre
    decimal rating }
  favourites { int id PK
    int user_id FK
    int movie_id FK
    enum status }
  messages { int id PK
    varchar email
    varchar subject
    text message
    boolean is_read }
```

## API

| Method | Address | Who | What |
| --- | --- | --- | --- |
| POST | `/api/auth/signup`, `/api/auth/login` | Everyone | Create an account, log in |
| GET, PUT | `/api/auth/me` | Logged in | Read my account, change my name |
| GET | `/api/movies`, `/api/movies/:id` | Everyone | Read movies |
| POST, PUT, DELETE | `/api/movies`, `/api/movies/:id` | Admin | Add, edit, delete a movie |
| GET, POST, PUT, DELETE | `/api/favourites`, `/api/favourites/:id` | Logged in | My own favourites |
| POST | `/api/messages` | Everyone | Send a contact message |
| GET, PUT, DELETE | `/api/messages`, `/api/messages/:id/read`, `/api/messages/:id` | Admin | Read, mark as read, delete |
| GET, PUT, DELETE | `/api/users`, `/api/users/:id/role`, `/api/users/:id` | Admin | List users, change role, delete |

## Setup

You need Node.js 20 or newer and MySQL (for example XAMPP, with MySQL started).

1. Start the backend:

   ```bash
   git clone https://github.com/Sami-CSCI/movienest.git
   cd movienest/backend
   npm install
   cp .env.example .env
   ```

   Open `.env`, then fill in `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

   ```bash
   npm run dev
   ```

   The first start creates the database, the tables, the starter movies and the admin account.
   To change the admin password later, edit `ADMIN_PASSWORD` and restart the server.

2. Start the website in a second terminal, from the `movienest` folder:

   ```bash
   npm install
   npm run dev
   ```

   Open http://localhost:5173

To run the API tests: `cd backend`, then `npm test`. They use a separate database called `movienest_test`.

## Deployment

**Backend on Railway**

1. Create a project with a MySQL database, and add a service from this GitHub repository.
2. In the service settings, set the root directory to `/backend`.
3. Add the variables:

   | Variable | Value |
   | --- | --- |
   | `DB_HOST` | `${{MySQL.MYSQLHOST}}` |
   | `DB_PORT` | `${{MySQL.MYSQLPORT}}` |
   | `DB_USER` | `${{MySQL.MYSQLUSER}}` |
   | `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
   | `DB_NAME` | `${{MySQL.MYSQLDATABASE}}` |
   | `DB_PUBLIC_KEY` | the output of `awk '{printf "%s\\n", $0}' /var/lib/mysql/public_key.pem` in the MySQL console |
   | `FRONTEND_URL` | `https://sami-csci.github.io` |
   | `PORT` | `5000` |
   | `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | your own values |

4. In Settings, Networking, generate a public domain.

**Frontend on GitHub Pages**

1. Put in `.env.production` the address of the backend:

   ```
   VITE_API_URL=https://movienest-production.up.railway.app/api
   ```

2. Run `npm run deploy`.

## Screenshots

### Home
![Home](screenshots/home.png)

### Movies
![Movies](screenshots/movies.png)

### Movie details
![Movie details](screenshots/details.png)

### Sign up, with validation
![Sign up](screenshots/signup.png)

### Log in
![Log in](screenshots/login.png)

### User dashboard
![User dashboard](screenshots/dashboard.png)

### Favourites
![Favourites](screenshots/favourites.png)

### Admin: movies
![Admin movies](screenshots/admin-movies.png)
![Admin movie form](screenshots/admin-form.png)

### Admin: users
![Admin users](screenshots/admin-users.png)

### Admin: messages
![Admin messages](screenshots/admin-messages.png)

### Features, About and Contact
![Features](screenshots/features.png)
![About](screenshots/about.png)
![Contact](screenshots/contact.png)

### Mobile
<img src="screenshots/mobile.png" alt="Mobile" width="280" /> <img src="screenshots/mobile-menu.png" alt="Mobile menu" width="280" />

## Credits

- The components inside `src/components/base` and the files in `src/styles` and `src/utils` come from
  [Untitled UI React](https://www.untitledui.com/react) (MIT license), added with the `untitledui` CLI.
- The favourites page started from the "React Favourites Application" in the course tutorial
  *JSON, React and Local Storage*.
- The backend follows the course tutorials *CRUD with React, Node and MySQL* and *TaskFlow*.
- The movie posters are loaded from the Wikipedia article of each movie. They belong to their film studios
  and are used here only for a school project.
- Phase 2 was written with the help of an AI assistant (Claude).
