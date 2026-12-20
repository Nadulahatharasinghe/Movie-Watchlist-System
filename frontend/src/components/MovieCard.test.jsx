import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import MovieCard from "./MovieCard.jsx";

const movie = {
  id: "film-1",
  title: "A Quiet Place",
  releaseYear: 2018,
  genre: "Thriller",
  duration: 90,
  status: "PLANNED",
  rating: null,
  posterUrl: "",
  isFavorite: false
};

describe("MovieCard", () => {
  it("shows movie details and delegates favorite actions", () => {
    const onFavorite = vi.fn();
    render(<MemoryRouter><MovieCard movie={movie} onFavorite={onFavorite} /></MemoryRouter>);

    expect(screen.getByRole("link", { name: "A Quiet Place" })).toBeInTheDocument();
    expect(screen.getByText("90 min")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add A Quiet Place to favorites" }));
    expect(onFavorite).toHaveBeenCalledWith(movie);
  });
});
