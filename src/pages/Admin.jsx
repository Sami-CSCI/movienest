import { useEffect, useState } from "react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import ErrorBox from "../components/ErrorBox";
import MovieForm from "../components/MovieForm";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";

const tabs = ["Movies", "Users", "Messages"];
const rowClass = "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between";

function Admin() {
  const { user } = useAuth();
  const [tab, setTab] = useState("Movies");
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAll() {
      try {
        const [moviesRes, usersRes, messagesRes] = await Promise.all([
          api.get("/movies"),
          api.get("/users"),
          api.get("/messages"),
        ]);
        setMovies(moviesRes.data);
        setUsers(usersRes.data);
        setMessages(messagesRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    fetchAll();
  }, []);

  // Sends the request, then updates the screen only if the server accepted it
  async function run(request, updateScreen) {
    setError("");

    try {
      await request();
      updateScreen();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function handleMovieSaved(saved) {
    setMovies((list) =>
      list.some((item) => item.id === saved.id)
        ? list.map((item) => (item.id === saved.id ? saved : item))
        : [...list, saved]
    );
    setEditing(null);
  }

  function deleteMovie(movie) {
    if (!window.confirm(`Delete ${movie.title}? It is also removed from everyone's favourites.`)) return;
    run(
      () => api.delete(`/movies/${movie.id}`),
      () => {
        setMovies((list) => list.filter((item) => item.id !== movie.id));
        setEditing(null);
      }
    );
  }

  function changeRole(item) {
    const role = item.role === "admin" ? "user" : "admin";
    run(
      () => api.put(`/users/${item.id}/role`, { role }),
      () => setUsers((list) => list.map((other) => (other.id === item.id ? { ...other, role } : other)))
    );
  }

  function deleteUser(item) {
    if (!window.confirm(`Delete the account of ${item.name}?`)) return;
    run(
      () => api.delete(`/users/${item.id}`),
      () => setUsers((list) => list.filter((other) => other.id !== item.id))
    );
  }

  function markAsRead(item) {
    run(
      () => api.put(`/messages/${item.id}/read`),
      () => setMessages((list) => list.map((other) => (other.id === item.id ? { ...other, is_read: 1 } : other)))
    );
  }

  function deleteMessage(item) {
    if (!window.confirm("Delete this message?")) return;
    run(
      () => api.delete(`/messages/${item.id}`),
      () => setMessages((list) => list.filter((other) => other.id !== item.id))
    );
  }

  return (
    <div>
      <PageHeader label="Admin" title="Admin dashboard" text="Manage the movies, the users and the messages." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Movies" value={movies.length} />
        <StatCard label="Users" value={users.length} />
        <StatCard label="Unread messages" value={messages.filter((item) => !item.is_read).length} />
      </div>

      <div className="my-8 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <Button key={item} size="sm" color={tab === item ? "primary" : "secondary"} onClick={() => setTab(item)}>
            {item}
          </Button>
        ))}
      </div>
      <ErrorBox text={error} />

      {tab === "Movies" && (
        <section>
          {editing ? (
            <MovieForm
              key={editing.id || "new"}
              movie={editing.id ? editing : null}
              onSaved={handleMovieSaved}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <Button onClick={() => setEditing({})}>Add a movie</Button>
          )}
          <ul className="mt-4 divide-y divide-secondary">
            {movies.map((movie) => (
              <li key={movie.id} className={rowClass}>
                <div>
                  <p className="font-semibold text-primary">{movie.title}</p>
                  <p className="text-sm text-tertiary">{movie.genre}, {movie.year}, ★ {movie.rating.toFixed(1)}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    color="secondary"
                    onClick={() => {
                      setEditing(movie);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Edit
                  </Button>
                  <Button size="sm" color="secondary-destructive" onClick={() => deleteMovie(movie)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "Users" && (
        <ul className="divide-y divide-secondary">
          {users.map((item) => (
            <li key={item.id} className={rowClass}>
              <div>
                <p className="flex items-center gap-2 font-semibold text-primary">
                  {item.name}
                  <Badge size="sm" color={item.role === "admin" ? "brand" : "gray"}>{item.role}</Badge>
                </p>
                <p className="text-sm text-tertiary">{item.email}, {item.favourites} favourites</p>
              </div>
              {item.id === user.id ? (
                <p className="text-sm text-tertiary">This is you</p>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" color="secondary" onClick={() => changeRole(item)}>
                    {item.role === "admin" ? "Make user" : "Make admin"}
                  </Button>
                  <Button size="sm" color="secondary-destructive" onClick={() => deleteUser(item)}>Delete</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {tab === "Messages" && (
        <ul className="divide-y divide-secondary">
          {messages.length === 0 && <li className="py-4 text-tertiary">No messages yet.</li>}
          {messages.map((item) => (
            <li key={item.id} className={rowClass}>
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-semibold text-primary">
                  {item.subject}
                  {!item.is_read && <Badge size="sm" color="warning">New</Badge>}
                </p>
                <p className="text-sm text-tertiary">{item.name}, {item.email}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-secondary">{item.message}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {!item.is_read && (
                  <Button size="sm" color="secondary" onClick={() => markAsRead(item)}>Mark as read</Button>
                )}
                <Button size="sm" color="secondary-destructive" onClick={() => deleteMessage(item)}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Admin;
