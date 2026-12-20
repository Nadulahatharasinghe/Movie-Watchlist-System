import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout.jsx";
import LoadingState from "./components/LoadingState.jsx";

const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const AllMovies = lazy(() => import("./pages/AllMovies.jsx"));
const Watchlist = lazy(() => import("./pages/Watchlist.jsx"));
const WatchedMovies = lazy(() => import("./pages/WatchedMovies.jsx"));
const Favorites = lazy(() => import("./pages/Favorites.jsx"));
const MovieDetails = lazy(() => import("./pages/MovieDetails.jsx"));
const MovieEditor = lazy(() => import("./pages/MovieEditor.jsx"));
const Statistics = lazy(() => import("./pages/Statistics.jsx"));

export default function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="movies" element={<AllMovies />} />
          <Route path="movies/new" element={<MovieEditor />} />
          <Route path="movies/:id" element={<MovieDetails />} />
          <Route path="movies/:id/edit" element={<MovieEditor />} />
          <Route path="watchlist" element={<Watchlist />} />
          <Route path="watched" element={<WatchedMovies />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="*" element={<AllMovies />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
