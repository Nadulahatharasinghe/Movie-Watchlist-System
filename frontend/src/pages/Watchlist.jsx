import { useEffect, useState } from "react";
import { ArrowRight, Clock3, Plus, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { StatusBadge } from "../components/MovieCard.jsx";
import { MoviePoster } from "../components/MovieCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../components/Toast.jsx";
import { getErrorMessage, getMovies, updateMovie } from "../services/api.js";

export default function Watchlist() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const notify = useToast();

  const load = () => {
    setLoading(true);
    getMovies().then((items) => setMovies(items.filter((movie) => movie.status !== "WATCHED"))).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const changeStatus = async (movie, status) => {
    try {
      await updateMovie(movie.id, { status });
      notify(status === "WATCHED" ? "Marked as watched. Nice one!" : "Watchlist updated.");
      load();
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    }
  };

  const planned = movies.filter((movie) => movie.status === "PLANNED");
  const watching = movies.filter((movie) => movie.status === "WATCHING");

  return (
    <>
      <PageHeader eyebrow="UP NEXT" title="Your watchlist" description="The films you’re saving for the perfect movie night." action={<Link className="button button-primary" to="/movies/new"><Plus size={16} /> Add to watchlist</Link>} />
      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? <LoadingState label="Loading your watchlist..." /> : !movies.length ? <EmptyState title="Your watchlist is clear" description="Add a film you’re excited to see, and it’ll be right here." /> : (
        <>
          {watching.length > 0 && <WatchSection title="In progress" note="Pick up where you left off" movies={watching} onStatus={changeStatus} />}
          <WatchSection title="Coming up" note="Your next movie nights" movies={planned} onStatus={changeStatus} />
        </>
      )}
    </>
  );
}

function WatchSection({ title, note, movies, onStatus }) {
  if (!movies.length) return null;
  return (
    <section className="watchlist-section">
      <div className="section-heading"><div><h2>{title}</h2><p>{note}</p></div><span className="count-chip">{movies.length} {movies.length === 1 ? "film" : "films"}</span></div>
      <div className="watchlist-grid">
        {movies.map((movie) => (
          <article className="watchlist-card" key={movie.id}>
            <Link to={`/movies/${movie.id}`} className="watchlist-poster"><MoviePoster movie={movie} compact /></Link>
            <div className="watchlist-card-body">
              <div className="watchlist-title-row"><div><Link to={`/movies/${movie.id}`} className="movie-card-title">{movie.title}</Link><div className="movie-card-meta">{movie.releaseYear || "Year unknown"} <span>·</span> {movie.genre || "Uncategorized"}</div></div><StatusBadge status={movie.status} /></div>
              {movie.description && <p className="watchlist-description">{movie.description}</p>}
              <div className="watchlist-card-bottom"><span className="movie-duration"><Clock3 size={13} /> {movie.duration ? `${movie.duration} min` : "Runtime —"}</span><button className="button button-secondary button-small" onClick={() => onStatus(movie, movie.status === "PLANNED" ? "WATCHING" : "WATCHED")}><Sparkles size={14} /> {movie.status === "PLANNED" ? "Start watching" : "Mark watched"} <ArrowRight size={13} /></button></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
