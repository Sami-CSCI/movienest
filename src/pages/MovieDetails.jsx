import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import ErrorBox from "../components/ErrorBox";
import Poster from "../components/Poster";

function MovieDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMovie() {
      try {
        const res = await api.get(`/movies/${id}`);
        setMovie(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    fetchMovie();
  }, [id]);

  useEffect(() => {
    async function checkSaved() {
      if (!user) return setSaved(false);

      try {
        const res = await api.get("/favourites");
        setSaved(res.data.some((item) => item.movie_id === Number(id)));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    checkSaved();
  }, [id, user]);

  if (loading) return <p className="py-20 text-center text-tertiary">Loading...</p>;

  if (!movie) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold text-primary">{error}</h1>
        <Button href="#/movies" className="mt-6">Back to movies</Button>
      </div>
    );
  }

  async function handleSave() {
    if (!user) return navigate("/login", { state: { from: `/movies/${id}` } });
    setError("");

    try {
      await api.post("/favourites", { movie_id: movie.id });
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="grid gap-10 md:grid-cols-[280px_1fr]">
      <div className="mx-auto w-full max-w-[280px]">
        <Poster title={movie.title} year={movie.year} colors={[movie.color1, movie.color2]} />
      </div>

      <div>
        <Button href="#/movies" color="link-gray" size="sm">← All movies</Button>
        <h1 className="mt-4 text-3xl font-bold text-primary md:text-4xl">{movie.title}</h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge color="brand">{movie.genre}</Badge>
          <Badge color="gray">{movie.year}</Badge>
          <Badge color="gray">{movie.duration}</Badge>
          <Badge color="warning">★ {movie.rating.toFixed(1)}</Badge>
        </div>

        <p className="mt-6 max-w-xl text-lg text-tertiary">{movie.description}</p>
        <p className="mt-4 text-secondary">
          <span className="font-semibold">Director:</span> {movie.director}
        </p>
        <ErrorBox text={error} />

        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={handleSave} isDisabled={saved}>
            {saved ? "Saved to favourites" : "Add to favourites"}
          </Button>
          <Button size="lg" color="secondary" href="#/favourites">
            View favourites
          </Button>
        </div>
      </div>
    </div>
  );
}

export default MovieDetails;
