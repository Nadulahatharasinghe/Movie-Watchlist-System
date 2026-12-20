import { useEffect, useState } from "react";
import { Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../components/Toast.jsx";
import { getErrorMessage, getMovies, updateMovie } from "../services/api.js";

export default function Favorites() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const notify = useToast();

  const load = () => {
    setLoading(true);
    getMovies({ favorite: true }).then(setMovies).catch((reason) => setError(getErrorMessage(reason))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const removeFavorite = async (movie) => {
    try {
      await updateMovie(movie.id, { isFavorite: false });
      setMovies((current) => current.filter((item) => item.id !== movie.id));
      notify("Removed from favorites.");
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    }
  };

  return (
    <>
      <PageHeader eyebrow="THE ONES THAT STAY WITH YOU" title="Your favorites" description="The stories you’d watch all over again." action={<Link className="button button-secondary" to="/movies"><Heart size={16} /> Explore movies</Link>} />
      {error && <div className="error-banner" role="alert">{error}</div>}
      {loading ? <LoadingState label="Finding your favorites..." /> : movies.length ? (
        <>
          <div className="results-bar"><span><strong>{movies.length}</strong> saved favorites</span><span><Heart size={14} /> Handpicked by you</span></div>
          <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie.id} movie={movie} onFavorite={removeFavorite} />)}</div>
        </>
      ) : <EmptyState title="No favorites just yet" description="Tap the heart on any movie to keep your all-time picks close." action={false} />}
    </>
  );
}
