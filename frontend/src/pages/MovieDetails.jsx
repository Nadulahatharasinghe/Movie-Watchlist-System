import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Clock3, Heart, Pencil, Star, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MoviePoster, StatusBadge } from "../components/MovieCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import { useToast } from "../components/Toast.jsx";
import { getErrorMessage, getMovie, updateMovie } from "../services/api.js";

function formatDate(value) {
  if (!value) return "Not yet";
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value));
}

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [movie, setMovie] = useState(null);
  const [rating, setRating] = useState("");
  const [review, setReview] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMovie(id).then((item) => {
      if (!active) return;
      setMovie(item);
      setRating(item.rating ?? "");
      setReview(item.review || "");
    }).catch((reason) => active && setError(getErrorMessage(reason)));
    return () => { active = false; };
  }, [id]);

  const saveReview = async (event) => {
    event.preventDefault();
    setSavingReview(true);
    try {
      const updated = await updateMovie(id, { rating: rating === "" ? null : Number(rating), review });
      setMovie(updated);
      notify("Your rating and review have been saved.");
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    } finally {
      setSavingReview(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const updated = await updateMovie(id, { isFavorite: !movie.isFavorite });
      setMovie(updated);
      notify(updated.isFavorite ? "Added to favorites." : "Removed from favorites.");
    } catch (reason) {
      notify(getErrorMessage(reason), "error");
    }
  };

  if (error) return <div className="error-banner" role="alert">{error}<p><Link to="/movies" className="text-link">Back to your movies</Link></p></div>;
  if (!movie) return <LoadingState label="Opening movie details..." />;

  return (
    <div className="details-page">
      <button className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={15} /> Back to your collection</button>
      <section className="details-hero">
        <div className="details-poster"><MoviePoster movie={movie} /></div>
        <div className="details-copy">
          <div className="details-topline"><span className="eyebrow">{movie.genre || "YOUR FILM JOURNAL"}</span><StatusBadge status={movie.status} /></div>
          <h1>{movie.title}</h1>
          <div className="details-subtitle">{movie.releaseYear || "Year unknown"}{movie.duration ? ` · ${movie.duration} min` : ""}{movie.director ? ` · Directed by ${movie.director}` : ""}</div>
          <p className="details-description">{movie.description || "No synopsis added yet. Edit this movie to add a description."}</p>
          <div className="details-actions">
            <Link to={`/movies/${movie.id}/edit`} className="button button-primary"><Pencil size={16} /> Edit movie</Link>
            <button onClick={toggleFavorite} className={`button ${movie.isFavorite ? "button-favorited" : "button-secondary"}`}><Heart size={16} fill={movie.isFavorite ? "currentColor" : "none"} /> {movie.isFavorite ? "In favorites" : "Add to favorites"}</button>
          </div>
          <div className="details-meta-grid">
            <div><CalendarDays size={15} /><span><small>Added to shelf</small><strong>{formatDate(movie.addedDate)}</strong></span></div>
            <div><Clock3 size={15} /><span><small>Watched on</small><strong>{formatDate(movie.watchedDate)}</strong></span></div>
            {movie.director && <div><UserRound size={15} /><span><small>Director</small><strong>{movie.director}</strong></span></div>}
            <div><Star size={15} /><span><small>Your rating</small><strong>{movie.rating == null ? "Not rated" : `${movie.rating} / 10`}</strong></span></div>
          </div>
        </div>
      </section>

      <section className="review-panel">
        <div className="section-heading"><div><h2>Your review</h2><p>Make a note of what this film meant to you.</p></div><div className="review-star"><Star size={17} fill="currentColor" /><span>{movie.rating == null ? "—" : `${movie.rating}/10`}</span></div></div>
        <form onSubmit={saveReview}>
          <label className="rating-field"><span>Your rating</span><select value={rating} onChange={(event) => setRating(event.target.value)}><option value="">Not rated</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} / 10</option>)}</select></label>
          <label className="form-field"><span>Personal review</span><textarea rows="5" maxLength="4000" value={review} onChange={(event) => setReview(event.target.value)} placeholder="What did you think? Capture the moments, the mood, the magic..." /></label>
          <div className="form-footer"><span>{review.length}/4000 characters</span><button className="button button-primary" type="submit" disabled={savingReview}>{savingReview ? "Saving..." : "Save review"}</button></div>
        </form>
      </section>
    </div>
  );
}
