import { useEffect, useState } from "react";
import { ArrowLeft, Clapperboard, Film, Heart, Save } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useToast } from "../components/Toast.jsx";
import { createMovie, getErrorMessage, getMovie, updateMovie } from "../services/api.js";

const blankMovie = {
  title: "",
  releaseYear: "",
  genre: "",
  duration: "",
  director: "",
  posterUrl: "",
  description: "",
  status: "PLANNED",
  rating: "",
  review: "",
  isFavorite: false
};

function toFormMovie(movie) {
  return { ...blankMovie, ...movie, releaseYear: movie.releaseYear ?? "", duration: movie.duration ?? "", rating: movie.rating ?? "" };
}

export default function MovieEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const notify = useToast();
  const [movie, setMovie] = useState(blankMovie);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    getMovie(id).then((item) => active && setMovie(toFormMovie(item))).catch((reason) => active && setError(getErrorMessage(reason))).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id, isEditing]);

  const setField = (field, value) => {
    setMovie((current) => ({ ...current, [field]: value }));
    if (field === "title" && value.trim()) setTitleError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!movie.title.trim()) {
      setTitleError("A movie title is required.");
      return;
    }
    const payload = {
      ...movie,
      title: movie.title.trim(),
      releaseYear: movie.releaseYear === "" ? null : Number(movie.releaseYear),
      duration: movie.duration === "" ? null : Number(movie.duration),
      rating: movie.rating === "" ? null : Number(movie.rating)
    };
    setSaving(true);
    setError("");
    try {
      const saved = isEditing ? await updateMovie(id, payload) : await createMovie(payload);
      notify(isEditing ? "Movie details updated." : "Movie added to your collection.");
      navigate(`/movies/${saved.id}`);
    } catch (reason) {
      const message = getErrorMessage(reason);
      setError(reason.response?.data?.details ? Object.values(reason.response.data.details).join(" ") : message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Preparing movie details..." />;

  return (
    <>
      <Link to={isEditing ? `/movies/${id}` : "/movies"} className="back-link"><ArrowLeft size={15} /> {isEditing ? "Back to movie" : "Back to collection"}</Link>
      <PageHeader eyebrow={isEditing ? "REFINE YOUR FILM JOURNAL" : "MAKE ROOM FOR A NEW STORY"} title={isEditing ? "Edit movie" : "Add a movie"} description={isEditing ? "Update the details, status, or your personal notes." : "Save a film for later, or add one you’ve already seen."} />
      {error && <div className="error-banner" role="alert">{error}</div>}
      <form className="movie-form" onSubmit={submit} noValidate>
        <div className="form-main">
          <section className="form-section">
            <div className="form-section-title"><div className="form-section-icon"><Film size={17} /></div><div><h2>The essentials</h2><p>A few details to identify your film.</p></div></div>
            <div className="form-grid">
              <label className="form-field form-span-2"><span>Movie title <em>*</em></span><input autoFocus value={movie.title} onChange={(event) => setField("title", event.target.value)} maxLength={160} placeholder="e.g. The Grand Budapest Hotel" aria-invalid={Boolean(titleError)} />{titleError && <small className="field-error">{titleError}</small>}</label>
              <label className="form-field"><span>Release year</span><input type="number" min="1888" max={new Date().getFullYear() + 5} value={movie.releaseYear} onChange={(event) => setField("releaseYear", event.target.value)} placeholder="2024" /></label>
              <label className="form-field"><span>Genre</span><input value={movie.genre} onChange={(event) => setField("genre", event.target.value)} maxLength={60} placeholder="e.g. Drama" /></label>
              <label className="form-field"><span>Duration <small>(minutes)</small></span><input type="number" min="1" max="1000" value={movie.duration} onChange={(event) => setField("duration", event.target.value)} placeholder="120" /></label>
              <label className="form-field"><span>Director <small>(optional)</small></span><input value={movie.director} onChange={(event) => setField("director", event.target.value)} placeholder="Director name" /></label>
              <label className="form-field form-span-2"><span>Poster image URL <small>(optional)</small></span><input type="url" value={movie.posterUrl} onChange={(event) => setField("posterUrl", event.target.value)} placeholder="https://example.com/movie-poster.jpg" /></label>
              <label className="form-field form-span-2"><span>Description <small>(optional)</small></span><textarea rows="4" value={movie.description} onChange={(event) => setField("description", event.target.value)} placeholder="A short synopsis or the reason you added this movie..." /></label>
            </div>
          </section>

          <section className="form-section">
            <div className="form-section-title"><div className="form-section-icon form-icon-purple"><Clapperboard size={17} /></div><div><h2>Your viewing notes</h2><p>Keep track of where you are and what you thought.</p></div></div>
            <div className="form-grid">
              <label className="form-field"><span>Viewing status</span><select value={movie.status} onChange={(event) => setField("status", event.target.value)}><option value="PLANNED">Planned</option><option value="WATCHING">Watching</option><option value="WATCHED">Watched</option></select></label>
              <label className="form-field"><span>Your rating <small>(1–10)</small></span><select value={movie.rating} onChange={(event) => setField("rating", event.target.value)}><option value="">Not rated</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} / 10</option>)}</select></label>
              <label className="form-field form-span-2"><span>Personal review <small>(optional)</small></span><textarea rows="5" maxLength="4000" value={movie.review} onChange={(event) => setField("review", event.target.value)} placeholder="What stood out? Save a thought for your future self..." /></label>
            </div>
          </section>
        </div>
        <aside className="form-aside">
          <div className="form-aside-card">
            <h3>For your shelf</h3>
            <p>A couple of small touches to keep your collection feeling like yours.</p>
            <label className={`favorite-toggle ${movie.isFavorite ? "favorite-toggle-on" : ""}`}>
              <span className="toggle-heart"><Heart size={17} fill={movie.isFavorite ? "currentColor" : "none"} /></span>
              <span><strong>Mark as favorite</strong><small>Keep this one close.</small></span>
              <input type="checkbox" checked={movie.isFavorite} onChange={(event) => setField("isFavorite", event.target.checked)} />
            </label>
            <div className="form-tip"><span>✦</span><p>Your collection is saved automatically and stays right here on this device.</p></div>
          </div>
          <div className="form-submit-card">
            <button className="button button-primary form-submit" type="submit" disabled={saving}><Save size={16} /> {saving ? "Saving movie..." : isEditing ? "Save changes" : "Add to collection"}</button>
            <Link to={isEditing ? `/movies/${id}` : "/movies"} className="cancel-link">Cancel</Link>
          </div>
        </aside>
      </form>
    </>
  );
}
