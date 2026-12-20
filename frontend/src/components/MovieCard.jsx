import { useState } from "react";
import { CalendarDays, Clock3, Heart, Pencil, Star, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const posterTones = ["tone-blue", "tone-violet", "tone-rose", "tone-amber", "tone-teal", "tone-slate"];

function toneFor(title) {
  return [...title].reduce((sum, character) => sum + character.charCodeAt(0), 0) % posterTones.length;
}

export function MoviePoster({ movie, compact = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`movie-poster ${compact ? "movie-poster-compact" : ""}`}>
      {movie.posterUrl && !failed ? (
        <img src={movie.posterUrl} alt={`${movie.title} poster`} onError={() => setFailed(true)} />
      ) : (
        <div className={`poster-art ${posterTones[toneFor(movie.title || "movie")]}`}>
          <span className="poster-mark">FILM<br />NO. {String((movie.releaseYear || 0) % 100).padStart(2, "0")}</span>
          <span className="poster-title">{movie.title}</span>
          <span className="poster-year">{movie.releaseYear || "A NEW STORY"}</span>
        </div>
      )}
      {!compact && <div className="poster-grain" />}
    </div>
  );
}

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${status?.toLowerCase()}`}>{status?.toLowerCase() === "watching" ? "Watching" : status?.toLowerCase() === "watched" ? "Watched" : "Planned"}</span>;
}

export default function MovieCard({ movie, onFavorite, onDelete, showWatchedDate = false }) {
  return (
    <article className="movie-card">
      <div className="movie-card-art">
        <Link to={`/movies/${movie.id}`} aria-label={`View ${movie.title} details`}>
          <MoviePoster movie={movie} />
        </Link>
        {onFavorite && (
          <button className={`favorite-button ${movie.isFavorite ? "is-favorite" : ""}`} onClick={() => onFavorite(movie)} aria-label={movie.isFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}>
            <Heart size={17} fill={movie.isFavorite ? "currentColor" : "none"} />
          </button>
        )}
        {movie.rating != null && <span className="poster-rating"><Star size={12} fill="currentColor" /> {movie.rating}</span>}
      </div>
      <div className="movie-card-content">
        <div className="movie-card-heading">
          <div>
            <Link to={`/movies/${movie.id}`} className="movie-card-title">{movie.title}</Link>
            <div className="movie-card-meta">{movie.releaseYear || "Year unknown"} <span>·</span> {movie.genre || "Uncategorized"}</div>
          </div>
          <StatusBadge status={movie.status} />
        </div>
        {showWatchedDate && movie.watchedDate && (
          <div className="watched-date-line"><CalendarDays size={12} /> Watched {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(movie.watchedDate))}</div>
        )}
        <div className="movie-card-footer">
          <span className="movie-duration"><Clock3 size={13} /> {movie.duration ? `${movie.duration} min` : "Runtime —"}</span>
          <div className="card-actions">
            <Link className="icon-button" to={`/movies/${movie.id}/edit`} aria-label={`Edit ${movie.title}`}><Pencil size={15} /></Link>
            {onDelete && <button className="icon-button delete-action" onClick={() => onDelete(movie)} aria-label={`Delete ${movie.title}`}><Trash2 size={15} /></button>}
          </div>
        </div>
      </div>
    </article>
  );
}
