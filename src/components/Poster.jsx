import { useState } from "react";

// Shows the poster image. Without one (or if it fails to load) it shows a coloured card.
function Poster({ movie }) {
  const [failedUrl, setFailedUrl] = useState("");

  if (movie.poster_url && movie.poster_url !== failedUrl) {
    return (
      <img
        src={movie.poster_url}
        alt={`Poster of ${movie.title}`}
        onError={() => setFailedUrl(movie.poster_url)}
        className="aspect-[2/3] w-full rounded-xl bg-secondary object-cover shadow-md"
      />
    );
  }

  return (
    <div
      className="flex aspect-[2/3] w-full flex-col justify-end rounded-xl p-4 text-white shadow-md"
      style={{ background: `linear-gradient(160deg, ${movie.color1}, ${movie.color2})` }}
    >
      <p className="text-xs font-medium opacity-80">{movie.year}</p>
      <p className="text-lg font-bold leading-tight">{movie.title}</p>
    </div>
  );
}

export default Poster;
