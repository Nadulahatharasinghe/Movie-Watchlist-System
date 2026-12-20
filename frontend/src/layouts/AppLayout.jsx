import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, Clapperboard, Film, Heart, LayoutDashboard, Menu, Plus, Search, Ticket, X } from "lucide-react";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/movies", label: "All movies", icon: Film },
  { to: "/watchlist", label: "Watchlist", icon: Ticket },
  { to: "/watched", label: "Watched", icon: Clapperboard },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/statistics", label: "Statistics", icon: BarChart3 }
];

const pageTitles = {
  "/": "Overview",
  "/movies": "All movies",
  "/watchlist": "Watchlist",
  "/watched": "Watched",
  "/favorites": "Favorites",
  "/statistics": "Statistics"
};

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const title = location.pathname.startsWith("/movies/") ? "Movie details" : pageTitles[location.pathname] || "Your collection";

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Clapperboard size={20} /></div>
          <div><span className="brand-name">reelboard</span><span className="brand-caption">YOUR FILM JOURNAL</span></div>
          <button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>
        <div className="sidebar-label">LIBRARY</div>
        <nav className="sidebar-nav">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === "Favorites" && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Film size={16} /></div>
            <p>A little more cinema,<br />a little less scrolling.</p>
          </div>
          <div className="sidebar-footer"><span className="online-dot" /> Your private movie journal</div>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumb"><span>LIBRARY</span><span className="breadcrumb-divider">/</span><strong>{title}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="topbar-search" onClick={() => navigate("/movies")}><Search size={16} /><span>Explore your library</span><kbd>/</kbd></button>
            <button className="button button-primary button-small" onClick={() => navigate("/movies/new")}><Plus size={16} /><span>Add movie</span></button>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
