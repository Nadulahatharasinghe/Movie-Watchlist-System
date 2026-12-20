import { useEffect, useState } from "react";
import { Clapperboard, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getErrorMessage, getMovies } from "../services/api.js";

export default function WatchedMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMovies({ status: "WATCHED" }).then(setMovies).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  }, []);
  const rated = movies.filter((movie) => movie.rating != null);
  const average = rated.length ? (rated.reduce((total, movie) => total + movie.rating, 0) / rated.length).toFixed(1) : "—";

  return (
    <>
      <PageHeader eyebrow="THE CREDITS ROLLED" title="Watched movies" description="All the stories you’ve experienced, in one place." action={<Link className="button button-primary" to="/movies/new"><Plus size={16} /> Add movie</Link>} />
      <div className="watched-highlights">
        <div><span className="highlight-icon"><Clapperboard size={17} /></span><span><strong>{loading ? "—" : movies.length}</strong><small>Films watched</small></span></div>
        <div><span className="highlight-icon highlight-star"><Star size={17} /></span><span><strong>{loading ? "—" : average}</strong><small>Average rating</small></span></div>
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? <LoadingState label="Loading your film journal..." /> : movies.length ? (
        <>
          <div className="results-bar"><span><strong>{movies.length}</strong> films watched</span><span>Most recently added first</span></div>
          <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie.id} movie={movie} showWatchedDate />)}</div>
        </>
      ) : <EmptyState title="The opening credits are yours" description="Mark a film as watched and your completed movies will appear here." />}
    </>
  );
}
