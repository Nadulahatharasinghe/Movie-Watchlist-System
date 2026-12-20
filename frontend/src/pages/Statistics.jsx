import { useEffect, useState } from "react";
import { BarChart3, Clock3, Film, Star } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getErrorMessage, getStatistics } from "../services/api.js";

const chartColors = ["#60a5fa", "#8b5cf6", "#34d399", "#f59e0b", "#f472b6", "#22d3ee", "#a3e635"];
const tooltipStyle = { background: "#111c30", border: "1px solid #263449", borderRadius: 12, color: "#f8fafc" };

function InsightCard({ icon: Icon, label, value, note }) {
  return <div className="insight-card"><span className="insight-icon"><Icon size={17} /></span><span className="insight-copy"><small>{label}</small><strong>{value}</strong><em>{note}</em></span></div>;
}

export default function Statistics() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStatistics().then(setStats).catch((reason) => setError(getErrorMessage(reason)));
  }, []);

  if (error) return <div className="error-banner" role="alert">{error}<p>Check that the backend is running, then refresh this page.</p></div>;
  if (!stats) return <LoadingState label="Gathering your movie statistics..." />;

  const totals = stats.totals;
  const hours = Math.floor(totals.totalWatchTimeMinutes / 60);
  const minutes = totals.totalWatchTimeMinutes % 60;
  const ratedLabel = totals.averageRating == null ? "No ratings yet" : `${totals.averageRating} / 10 average`;

  return (
    <>
      <PageHeader eyebrow="YOUR YEAR IN FILM" title="Collection insights" description="A closer look at your viewing habits, all calculated from your own library." />
      <section className="insight-grid">
        <InsightCard icon={Film} label="Collection size" value={totals.totalMovies} note={`${totals.watchedMovies} watched so far`} />
        <InsightCard icon={Clock3} label="Total watch time" value={hours ? `${hours}h ${minutes}m` : `${minutes} min`} note="Across completed movies" />
        <InsightCard icon={Star} label="Your average rating" value={totals.averageRating == null ? "—" : totals.averageRating} note={ratedLabel} />
        <InsightCard icon={BarChart3} label="Genres explored" value={stats.genreDistribution.length} note="Across your collection" />
      </section>
      <section className="charts-grid">
        <div className="chart-card">
          <div className="chart-heading"><div><h2>Genre mix</h2><p>What kinds of stories fill your shelf</p></div><span className="chart-heading-icon"><BarChart3 size={17} /></span></div>
          {stats.genreDistribution.length ? (
            <div className="genre-chart-wrap">
              <div className="genre-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={stats.genreDistribution} dataKey="count" nameKey="genre" innerRadius="68%" outerRadius="92%" paddingAngle={4} stroke="none">{stats.genreDistribution.map((entry, index) => <Cell key={entry.genre} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [`${value} ${value === 1 ? "movie" : "movies"}`, name]} /></PieChart></ResponsiveContainer><div className="donut-label"><strong>{totals.totalMovies}</strong><small>movies</small></div></div>
              <div className="genre-legend">{stats.genreDistribution.map((entry, index) => <div key={entry.genre}><span className="legend-dot" style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span>{entry.genre}</span><strong>{entry.count}</strong></div>)}</div>
            </div>
          ) : <div className="chart-empty">Add movies to see your genre mix.</div>}
        </div>
        <div className="chart-card activity-card">
          <div className="chart-heading"><div><h2>Viewing activity</h2><p>Movies marked watched by month</p></div><span className="chart-heading-icon"><Clock3 size={17} /></span></div>
          <div className="activity-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.viewingActivity} margin={{ top: 12, right: 4, left: -20, bottom: 0 }}><CartesianGrid stroke="#263449" strokeDasharray="4 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(96,165,250,.08)" }} formatter={(value) => [value, value === 1 ? "Movie watched" : "Movies watched"]} /><Bar dataKey="movies" fill="#60a5fa" radius={[6, 6, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer></div>
        </div>
      </section>
      <section className="collection-breakdown">
        <div className="section-heading"><div><h2>Your collection at a glance</h2><p>A snapshot of where every film stands.</p></div></div>
        <div className="breakdown-row">
          <Breakdown label="Watched" count={totals.watchedMovies} total={totals.totalMovies} color="breakdown-blue" />
          <Breakdown label="Watching" count={totals.watchingMovies} total={totals.totalMovies} color="breakdown-purple" />
          <Breakdown label="Planned" count={totals.plannedMovies} total={totals.totalMovies} color="breakdown-amber" />
        </div>
      </section>
    </>
  );
}

function Breakdown({ label, count, total, color }) {
  const percentage = total ? Math.round((count / total) * 100) : 0;
  return <div className="breakdown-item"><div className="breakdown-heading"><span>{label}</span><strong>{count} <small>({percentage}%)</small></strong></div><div className="progress-track"><div className={`progress-fill ${color}`} style={{ width: `${percentage}%` }} /></div></div>;
}
