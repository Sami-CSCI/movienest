import { useEffect, useState } from "react";
import api, { getErrorMessage } from "./api";

// Loads all movies once, for every page that shows the list
function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMovies() {
      try {
        const res = await api.get("/movies");
        setMovies(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    fetchMovies();
  }, []);

  return { movies, setMovies, loading, error };
}

export default useMovies;
