import type { Filters, Genre, MediaResult, MediaType } from "./types";

const BASE_URL = "https://api.themoviedb.org/3";
const TOKEN = import.meta.env.VITE_TMDB_TOKEN as string | undefined;

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!TOKEN) {
    throw new Error(
      "Falta configurar VITE_TMDB_TOKEN. Copia .env.example a .env.local y agrega tu token de TMDB.",
    );
  }
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`TMDB respondió ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchGenres(mediaType: "movie" | "tv"): Promise<Genre[]> {
  const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/${mediaType}/list`);
  return data.genres;
}

function mapResult(raw: any, mediaType: MediaType): MediaResult {
  return {
    id: raw.id,
    mediaType,
    title: mediaType === "movie" ? raw.title : raw.name,
    overview: raw.overview,
    posterPath: raw.poster_path,
    voteAverage: raw.vote_average,
    year: (mediaType === "movie" ? raw.release_date : raw.first_air_date)?.slice(0, 4) ?? "—",
    genreIds: raw.genre_ids ?? [],
  };
}

const MAX_TMDB_PAGES = 500;

/**
 * Elige un título al azar respetando los filtros. Como TMDB pagina los
 * resultados de /discover, primero pedimos la página 1 para saber cuántas
 * páginas hay en total, elegimos una página al azar dentro de ese total, y
 * de ahí sacamos un ítem al azar — así no siempre caen los mismos títulos
 * "populares" de la primera página.
 */
export async function discoverRandom(
  mediaType: MediaType,
  filters: Filters,
): Promise<MediaResult | null> {
  const dateField = mediaType === "movie" ? "primary_release_date" : "first_air_date";
  const params: Record<string, string> = {
    sort_by: "popularity.desc",
    include_adult: "false",
    page: "1",
  };
  if (filters.genreId) params.with_genres = String(filters.genreId);
  if (filters.decade) {
    params[`${dateField}.gte`] = `${filters.decade}-01-01`;
    params[`${dateField}.lte`] = `${Number(filters.decade) + 9}-12-31`;
  }

  const first = await tmdbFetch<{ total_pages: number; results: any[] }>(
    `/discover/${mediaType}`,
    params,
  );
  if (!first.total_pages || first.total_pages === 0) return null;

  const totalPages = Math.min(first.total_pages, MAX_TMDB_PAGES);
  const randomPage = Math.floor(Math.random() * totalPages) + 1;

  const page =
    randomPage === 1
      ? first
      : await tmdbFetch<{ results: any[] }>(`/discover/${mediaType}`, {
          ...params,
          page: String(randomPage),
        });

  if (!page.results || page.results.length === 0) return null;
  const raw = page.results[Math.floor(Math.random() * page.results.length)];
  return mapResult(raw, mediaType);
}

export async function fetchTrailerUrl(
  mediaType: MediaType,
  id: number,
): Promise<string | null> {
  const data = await tmdbFetch<{ results: any[] }>(`/${mediaType}/${id}/videos`);
  const trailer = data.results.find(
    (v) => v.site === "YouTube" && v.type === "Trailer",
  );
  return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
}

export function posterUrl(path: string | null, size: "w342" | "w500" = "w342") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
