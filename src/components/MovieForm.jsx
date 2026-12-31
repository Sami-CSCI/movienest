import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import api, { getErrorMessage } from "../api";
import genres from "../data/genres";
import ErrorBox from "./ErrorBox";
import Field, { inputClass } from "./Field";

const emptyMovie = {
  title: "",
  year: "",
  genre: "Action",
  rating: "",
  duration: "",
  director: "",
  description: "",
  color1: "#6d28d9",
  color2: "#0ea5e9",
  poster_url: "",
};

// One form for both: with a movie it edits (PUT), without one it adds (POST)
function MovieForm({ movie, onSaved, onCancel }) {
  const [form, setForm] = useState(movie || emptyMovie);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setError("");

    try {
      const res = movie
        ? await api.put(`/movies/${movie.id}`, form)
        : await api.post("/movies", form);
      onSaved(res.data);
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      setError(getErrorMessage(err));
    }
  }

  const input = (name, props) => (
    <input name={name} value={form[name]} onChange={handleChange} className={inputClass} {...props} />
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-8 rounded-xl bg-secondary p-6">
      <h2 className="text-xl font-semibold text-primary">{movie ? `Edit ${movie.title}` : "Add a movie"}</h2>
      <ErrorBox text={error} />

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label="Title" error={errors.title}>{input("title")}</Field>
        <Field label="Director" error={errors.director}>{input("director")}</Field>
        <Field label="Year" error={errors.year}>{input("year", { type: "number" })}</Field>
        <Field label="Genre" error={errors.genre}>
          <select name="genre" value={form.genre} onChange={handleChange} className={inputClass}>
            {genres.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </Field>
        <Field label="Rating (out of 10)" error={errors.rating}>{input("rating", { type: "number", step: "0.1" })}</Field>
        <Field label="Duration" error={errors.duration}>{input("duration", { placeholder: "2h 10m" })}</Field>
        <Field label="Poster colour 1" error={errors.color1}>{input("color1", { type: "color", className: "h-11 w-full" })}</Field>
        <Field label="Poster colour 2" error={errors.color2}>{input("color2", { type: "color", className: "h-11 w-full" })}</Field>
      </div>

      <div className="mt-5">
        <Field label="Poster image link (optional)" error={errors.poster_url}>{input("poster_url", { type: "url", placeholder: "https://..." })}</Field>
      </div>

      <div className="mt-5">
        <Field label="Description" error={errors.description}>
          <textarea name="description" rows="3" value={form.description} onChange={handleChange} className={inputClass} />
        </Field>
      </div>

      <div className="mt-6 flex gap-3">
        <Button type="submit">{movie ? "Save changes" : "Add movie"}</Button>
        <Button color="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

export default MovieForm;
