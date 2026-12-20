import { useEffect, useMemo, useState } from "react";
import { Filter, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../components/Toast.jsx";
import { deleteMovie, getErrorMessage, getMovies, updateMovie } from "../services/api.js";

const initialFilters = { q: "", genre: "", releaseYear: "", status: "", minRating: "" };

export default function AllMovies() {
  const [movies, setMovies] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const notify = useToast();

  useEffect(() => {
    getMovies().then(setAllMovies).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getMovies(Object.fromEntries(Object.entries(filters).filter(([, value]) => value)), { signal: controller.signal })
      .then(setMovies)
      .catch((reason) => {
        if (reason.code !== "ERR_CANCELED") setError(getErrorMessage(reason));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters]);

  const genres = useMemo(() => [...new Set(allMovies.map((movie) => movie.genre).filter(Boolean))].sort(), [allMovies]);
  const years = useMemo(() => [...new Set(allMovies.map((movie) => movie.releaseYear).filter(Boolean))].sort((a, b) => b - a), [allMovies]);
  const hasFilters = Object.values(filters).some(Boolean);

  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const toggleFavorite = async (movie) => {
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((current) => current.map((item) => item.id === movie.id ? updated : item));
      setAllMovies((current) => current.map((item) => item.id === movie.id ? updated : item));
      notify(updated.isFavorite ? "Added to favorites." : "Removed from favorites.");
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    }
  };
  const removeMovie = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    try {
      await deleteMovie(movie.id);
      setMovies((current) => current.filter((item) => item.id !== movie.id));
      setAllMovies((current) => current.filter((item) => item.id !== movie.id));
      notify("Movie deleted.");
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    }
  };

  return (
    <>
      <PageHeader eyebrow="THE WHOLE COLLECTION" title="All movies" description="Every title in your personal film universe." action={<Link className="button button-primary" to="/movies/new"><Plus size={16} /> Add movie</Link>} />
      <section className="filter-panel">
        <div className="filter-toolbar">
          <div className="search-field"><Search size={17} /><input value={filters.q} onChange={(event) => setFilter("q", event.target.value)} placeholder="Search by movie title..." aria-label="Search by movie title" /><kbd>⌘ K</kbd></div>
          <div className="filter-label"><SlidersHorizontal size={15} /> FILTERS</div>
          {hasFilters && <button className="clear-filters" onClick={() => setFilters(initialFilters)}><X size={14} /> Clear all</button>}
        </div>
        <div className="filter-controls">
          <label><span>Genre</span><select value={filters.genre} onChange={(event) => setFilter("genre", event.target.value)}><option value="">All genres</option>{genres.map((genre) => <option key={genre}>{genre}</option>)}</select></label>
          <label><span>Release year</span><select value={filters.releaseYear} onChange={(event) => setFilter("releaseYear", event.target.value)}><option value="">Any year</option>{years.map((year) => <option key={year}>{year}</option>)}</select></label>
          <label><span>Status</span><select value={filters.status} onChange={(event) => setFilter("status", event.target.value)}><option value="">All statuses</option><option value="PLANNED">Planned</option><option value="WATCHING">Watching</option><option value="WATCHED">Watched</option></select></label>
          <label><span>Rating</span><select value={filters.minRating} onChange={(event) => setFilter("minRating", event.target.value)}><option value="">Any rating</option><option value="8">8+ rated</option><option value="6">6+ rated</option><option value="4">4+ rated</option></select></label>
        </div>
      </section>
      <div className="results-bar"><span><strong>{loading ? "…" : movies.length}</strong> {movies.length === 1 ? "movie" : "movies"}{hasFilters ? " found" : " in your library"}</span><span><Filter size={14} /> Sorted by recently added</span></div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? <LoadingState label="Finding your movies..." /> : movies.length ? (
        <div className="movie-grid">
          {movies.map((movie) => <MovieCard key={movie.id} movie={movie} onFavorite={toggleFavorite} onDelete={removeMovie} />)}
        </div>
      ) : <EmptyState title={hasFilters ? "No movies match those filters" : "Your collection is a blank canvas"} description={hasFilters ? "Try changing or clearing the filters." : "Add a movie to start building your personal film library."} action={!hasFilters} />}
    </>
  );
}
