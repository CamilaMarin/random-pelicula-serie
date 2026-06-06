export type MediaType = "movie" | "tv";
export type MediaFilter = "movie" | "tv" | "todos";

export interface Genre {
  id: number;
  name: string;
}

export interface MediaResult {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  voteAverage: number;
  year: string;
  genreIds: number[];
}

export interface Filters {
  mediaType: MediaFilter;
  genreId: number | null;
  decade: string | null; // "1990", "2000", "2010", "2020"...
}

export interface SeenEntry {
  id: number;
  mediaType: MediaType;
}
