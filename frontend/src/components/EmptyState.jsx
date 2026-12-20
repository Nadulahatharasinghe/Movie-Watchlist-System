import { Clapperboard, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyState({ title = "Nothing in this collection yet", description = "Add a movie to get your watchlist rolling.", action = true }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Clapperboard size={24} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <Link className="button button-primary" to="/movies/new"><Plus size={16} /> Add a movie</Link>}
    </div>
  );
}
