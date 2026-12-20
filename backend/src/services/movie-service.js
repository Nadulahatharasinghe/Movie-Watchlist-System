import { randomUUID } from "node:crypto";

const statuses = new Set(["PLANNED", "WATCHING", "WATCHED"]);
const optionalText = (value) => typeof value === "string" ? value.trim() : "";

export function validateMovie(input, { partial = false } = {}) {
  const errors = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);

  if (!partial || has("title")) {
    if (typeof input.title !== "string" || !input.title.trim()) {
      errors.title = "Movie title is required.";
    } else if (input.title.trim().length > 160) {
      errors.title = "Movie title must be 160 characters or fewer.";
    }
  }

  for (const key of ["releaseYear", "duration", "rating"]) {
    if (!has(key)) continue;
    const value = input[key];
    if (value === null || value === "") continue;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      errors[key] = `${key} must be a number.`;
      continue;
    }
    if (key === "releaseYear" && (!Number.isInteger(value) || value < 1888 || value > new Date().getFullYear() + 5)) {
      errors[key] = "Release year must be a valid four-digit year.";
    }
    if (key === "duration" && (!Number.isInteger(value) || value < 1 || value > 1000)) {
      errors[key] = "Duration must be between 1 and 1000 minutes.";
    }
    if (key === "rating" && (value < 1 || value > 10)) {
      errors[key] = "Rating must be between 1 and 10.";
    }
  }

  for (const key of ["genre", "director", "posterUrl", "description", "review"]) {
    if (has(key) && typeof input[key] !== "string") errors[key] = `${key} must be text.`;
  }
  if (has("genre") && typeof input.genre === "string" && input.genre.trim().length > 60) {
    errors.genre = "Genre must be 60 characters or fewer.";
  }
  if (has("posterUrl") && typeof input.posterUrl === "string" && input.posterUrl.trim()) {
    try {
      const url = new URL(input.posterUrl.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    } catch {
      errors.posterUrl = "Poster URL must be a valid HTTP or HTTPS URL.";
    }
  }
  if (has("status") && !statuses.has(input.status)) {
    errors.status = "Status must be PLANNED, WATCHING, or WATCHED.";
  }
  if (has("isFavorite") && typeof input.isFavorite !== "boolean") {
    errors.isFavorite = "Favorite must be true or false.";
  }
  return errors;
}

function normalizeMovie(input) {
  return {
    title: input.title.trim(),
    releaseYear: input.releaseYear === "" || input.releaseYear == null ? null : input.releaseYear,
    genre: optionalText(input.genre),
    duration: input.duration === "" || input.duration == null ? null : input.duration,
    director: optionalText(input.director),
    posterUrl: optionalText(input.posterUrl),
    description: optionalText(input.description),
    status: input.status ?? "PLANNED",
    rating: input.rating === "" || input.rating == null ? null : input.rating,
    review: optionalText(input.review),
    isFavorite: input.isFavorite ?? false
  };
}

export class MovieService {
  constructor(store) {
    this.store = store;
  }

  async list(filters = {}) {
    const movies = await this.store.readMovies();
    const query = (filters.q ?? filters.search ?? "").toLowerCase().trim();

    return movies.filter((movie) => {
      if (query && !movie.title.toLowerCase().includes(query)) return false;
      if (filters.genre && movie.genre.toLowerCase() !== filters.genre.toLowerCase()) return false;
      if (filters.status && movie.status !== filters.status) return false;
      if (filters.releaseYear && movie.releaseYear !== Number(filters.releaseYear)) return false;
      if (filters.minRating && (movie.rating == null || movie.rating < Number(filters.minRating))) return false;
      if (filters.rating && movie.rating !== Number(filters.rating)) return false;
      if (filters.favorite === "true" && !movie.isFavorite) return false;
      return true;
    }).sort((a, b) => Date.parse(b.addedDate) - Date.parse(a.addedDate));
  }

  async get(id) {
    const movies = await this.store.readMovies();
    return movies.find((movie) => movie.id === id) ?? null;
  }

  async create(input) {
    const now = new Date().toISOString();
    const movie = {
      id: randomUUID(),
      ...normalizeMovie(input),
      addedDate: now,
      watchedDate: input.status === "WATCHED" ? now : null
    };
    return this.store.update((movies) => {
      movies.unshift(movie);
      return { changed: true, value: movie };
    });
  }

  async update(id, input) {
    return this.store.update((movies) => {
      const index = movies.findIndex((movie) => movie.id === id);
      if (index === -1) return { changed: false, value: null };
      const existing = movies[index];
      const updated = { ...existing, ...normalizeMovie({ ...existing, ...input }) };
      if (updated.status === "WATCHED" && !existing.watchedDate) {
        updated.watchedDate = new Date().toISOString();
      }
      movies[index] = updated;
      return { changed: true, value: updated };
    });
  }

  async delete(id) {
    return this.store.update((movies) => {
      const index = movies.findIndex((movie) => movie.id === id);
      if (index === -1) return { changed: false, value: false };
      movies.splice(index, 1);
      return { changed: true, value: true };
    });
  }

  async statistics() {
    const movies = await this.store.readMovies();
    const watched = movies.filter((movie) => movie.status === "WATCHED");
    const rated = movies.filter((movie) => typeof movie.rating === "number");
    const genreCounts = new Map();
    for (const movie of movies) {
      const genre = movie.genre || "Uncategorized";
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
    }

    const now = new Date();
    const viewingActivity = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const count = watched.filter((movie) => {
        if (!movie.watchedDate) return false;
        const watchedDate = new Date(movie.watchedDate);
        return watchedDate.getFullYear() === year && watchedDate.getMonth() === month;
      }).length;
      return {
        month: date.toLocaleString("en", { month: "short" }),
        year,
        movies: count
      };
    });

    return {
      totals: {
        totalMovies: movies.length,
        watchedMovies: watched.length,
        watchingMovies: movies.filter((movie) => movie.status === "WATCHING").length,
        plannedMovies: movies.filter((movie) => movie.status === "PLANNED").length,
        favoriteMovies: movies.filter((movie) => movie.isFavorite).length,
        averageRating: rated.length
          ? Number((rated.reduce((total, movie) => total + movie.rating, 0) / rated.length).toFixed(1))
          : null,
        totalWatchTimeMinutes: watched.reduce((total, movie) => total + (movie.duration ?? 0), 0)
      },
      genreDistribution: [...genreCounts.entries()]
        .map(([genre, count]) => ({ genre, count }))
        .sort((a, b) => b.count - a.count),
      viewingActivity
    };
  }
}
