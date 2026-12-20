import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clapperboard, Clock3, Film, Plus, Star, Ticket, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { getErrorMessage, getMovies, getStatistics } from "../services/api.js";
import { MoviePoster, StatusBadge } from "../components/MovieCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";

function StatCard({ label, value, note, icon: Icon, tone = "blue" }) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{label}</span><div className={`stat-icon stat-icon-${tone}`}><Icon size={17} /></div></div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

export default function Dashboard() {
  const [statistics, setStatistics] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getStatistics(), getMovies()])
      .then(([stats, movies]) => {
        if (!active) return;
        setStatistics(stats);
        setRecent([...movies].sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate)).slice(0, 4));
      })
      .catch((reason) => active && setError(getErrorMessage(reason)));
    return () => { active = false; };
  }, []);

  if (error) return <div className="error-banner" role="alert">{error}<p>Check that the backend is running, then refresh this page.</p></div>;
  if (!statistics) return <LoadingState />;

  const totals = statistics.totals;
  const hours = Math.floor(totals.totalWatchTimeMinutes / 60);
  const minutes = totals.totalWatchTimeMinutes % 60;

  return (
    <>
      <PageHeader eyebrow="YOUR CINEMA, YOUR WAY" title="Good evening, film lover." description="A little snapshot of your personal movie universe." action={<Link className="button button-primary" to="/movies/new"><Plus size={16} /> Add a movie</Link>} />
      <section className="welcome-strip">
        <div className="welcome-glow" />
        <div className="welcome-copy">
          <div className="welcome-kicker"><span className="live-dot" /> YOUR NEXT GREAT WATCH</div>
          <h2>Every film has a place<br />in your story.</h2>
          <p>Keep track of what moved you, what’s next, and everything in between.</p>
          <Link className="welcome-link" to="/watchlist">Explore your watchlist <ArrowRight size={15} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-screen"><Clapperboard size={43} strokeWidth={1.2} /></div>
          <span className="art-star art-star-one">✦</span><span className="art-star art-star-two">✧</span>
        </div>
      </section>

      <div className="section-heading dashboard-section-heading"><div><h2>Your collection</h2><p>The story so far</p></div><Link className="text-link" to="/statistics">View insights <ArrowRight size={14} /></Link></div>
      <section className="stats-grid">
        <StatCard label="Total movies" value={totals.totalMovies} note="Titles in your collection" icon={Film} tone="blue" />
        <StatCard label="Watched" value={totals.watchedMovies} note="Films you’ve completed" icon={Clapperboard} tone="violet" />
        <StatCard label="Watching now" value={totals.watchingMovies} note="Currently in progress" icon={TrendingUp} tone="green" />
        <StatCard label="Planned" value={totals.plannedMovies} note="Waiting for movie night" icon={Ticket} tone="amber" />
        <StatCard label="Average rating" value={totals.averageRating == null ? "—" : `${totals.averageRating}/10`} note="Your personal score" icon={Star} tone="rose" />
        <StatCard label="Watch time" value={totals.totalWatchTimeMinutes ? `${hours}h ${minutes}m` : "0 min"} note="Time spent with the movies" icon={Clock3} tone="sky" />
      </section>

      <section className="recent-section">
        <div className="section-heading"><div><h2>Recently added</h2><p>Fresh additions to your film shelf</p></div><Link className="text-link" to="/movies">Browse all <ArrowRight size={14} /></Link></div>
        {recent.length ? (
          <div className="recent-grid">
            {recent.map((movie) => (
              <Link to={`/movies/${movie.id}`} className="recent-card" key={movie.id}>
                <MoviePoster movie={movie} />
                <div className="recent-card-info"><div><strong>{movie.title}</strong><span>{movie.releaseYear || "Year unknown"} · {movie.genre || "Uncategorized"}</span></div><StatusBadge status={movie.status} /></div>
              </Link>
            ))}
          </div>
        ) : <div className="empty-inline">Your shelf is waiting for its first movie. <Link to="/movies/new">Add one now <ArrowRight size={13} /></Link></div>}
      </section>
    </>
  );
}
