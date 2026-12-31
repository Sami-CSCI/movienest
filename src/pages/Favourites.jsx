import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import ErrorBox from "../components/ErrorBox";
import useMovies from "../useMovies";
import "./Favourites.css";

function Favourites() {
  const { movies } = useMovies();
  const [favourites, setFavourites] = useState([]);
  const [movieId, setMovieId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchFavourites() {
    try {
      const res = await api.get("/favourites");
      setFavourites(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFavourites();
  }, []);

  async function handleAddFavourite(event) {
    event.preventDefault();
    setError("");

    try {
      await api.post("/favourites", { movie_id: Number(movieId) });
      setMovieId("");
      await fetchFavourites();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleChangeStatus(item) {
    const status = item.status === "Watched" ? "To watch" : "Watched";
    setError("");

    try {
      await api.put(`/favourites/${item.id}`, { status });
      setFavourites((list) => list.map((fav) => (fav.id === item.id ? { ...fav, status } : fav)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDeleteFavourite(id) {
    setError("");

    try {
      await api.delete(`/favourites/${id}`);
      setFavourites((list) => list.filter((item) => item.id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const moviesToAdd = movies.filter((movie) => !favourites.some((item) => item.movie_id === movie.id));

  return (
    <div className="favourites-box">
      <h1>My Favourite Movies</h1>
      <p className="intro">
        Choose a movie to save it. Your list is stored in your account.
      </p>
      <ErrorBox text={error} />

      <form onSubmit={handleAddFavourite}>
        <label>
          Movie
          <select value={movieId} onChange={(event) => setMovieId(event.target.value)} required>
            <option value="">Choose a movie</option>
            {moviesToAdd.map((movie) => (
              <option key={movie.id} value={movie.id}>{movie.title}</option>
            ))}
          </select>
        </label>

        <Button type="submit" className="w-fit">Add Favourite</Button>
      </form>

      <h2>Saved Favourites ({favourites.length})</h2>

      {loading && <p>Loading...</p>}
      {!loading && favourites.length === 0 && <p>No favourites saved yet.</p>}

      <ul className="favourite-list">
        {favourites.map((item) => (
          <li key={item.id}>
            <span>
              <Link to={`/movies/${item.movie_id}`}><strong>{item.title}</strong></Link> - {item.genre}
              <span className="status">{item.status}</span>
            </span>

            <span className="actions">
              <Button size="sm" color="secondary" onClick={() => handleChangeStatus(item)}>
                {item.status === "Watched" ? "Watch again" : "Mark as watched"}
              </Button>
              <Button size="sm" color="secondary-destructive" onClick={() => handleDeleteFavourite(item.id)}>
                Delete
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Favourites;
