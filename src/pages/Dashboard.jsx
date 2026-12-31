import { useEffect, useState } from "react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import ErrorBox from "../components/ErrorBox";
import Field, { inputClass } from "../components/Field";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";

function Dashboard() {
  const { user, setUser } = useAuth();
  const [favourites, setFavourites] = useState([]);
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function fetchFavourites() {
      try {
        const res = await api.get("/favourites");
        setFavourites(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    fetchFavourites();
  }, []);

  async function handleSaveName(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const res = await api.put("/auth/me", { name });
      setUser(res.data);
      setName(res.data.name);
      setSuccess("Your name has been updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const toWatch = favourites.filter((item) => item.status === "To watch");

  return (
    <div>
      <PageHeader label="My dashboard" title={`Hi, ${user.name}`} text="Here is a quick look at your movie list." />
      <ErrorBox text={error} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Favourites" value={favourites.length} />
        <StatCard label="To watch" value={toWatch.length} />
        <StatCard label="Watched" value={favourites.length - toWatch.length} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-secondary p-6">
          <h2 className="text-xl font-semibold text-primary">Watch next</h2>
          {toWatch.length === 0 ? (
            <p className="mt-3 text-tertiary">Nothing to watch yet. Add a movie you like.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {toWatch.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3">
                  <span className="font-medium text-secondary">{item.title}</span>
                  <Badge color="brand" size="sm">{item.genre}</Badge>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="#/movies">Browse movies</Button>
            <Button color="secondary" href="#/favourites">My favourites</Button>
          </div>
        </section>

        <section className="rounded-xl bg-secondary p-6">
          <h2 className="text-xl font-semibold text-primary">My account</h2>
          <p className="mt-3 text-tertiary">{user.email}</p>
          <form onSubmit={handleSaveName} className="mt-4 flex flex-col gap-4">
            <Field label="Name">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </Field>
            <Button type="submit" className="w-fit">Save name</Button>
          </form>
          {success && <p className="mt-4 text-sm font-medium text-success-primary">{success}</p>}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
