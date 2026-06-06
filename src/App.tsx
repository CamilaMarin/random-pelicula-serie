import { useEffect, useState } from "react";
import FilterBar from "./components/FilterBar";
import ResultCard from "./components/ResultCard";
import { useSeen } from "./hooks/useSeen";
import { discoverRandom, fetchGenres } from "./lib/tmdb";
import type { Filters, Genre, MediaResult, MediaType } from "./lib/types";

export default function App() {
  const [filters, setFilters] = useState<Filters>({
    mediaType: "todos",
    genreId: null,
    decade: null,
  });
  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTvGenres] = useState<Genre[]>([]);
  const [result, setResult] = useState<MediaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isSeen, markSeen, unmarkSeen } = useSeen();

  useEffect(() => {
    fetchGenres("movie").then(setMovieGenres).catch(() => setMovieGenres([]));
    fetchGenres("tv").then(setTvGenres).catch(() => setTvGenres([]));
  }, []);

  async function handleSurprise() {
    setLoading(true);
    setError(null);
    try {
      const chosenType: MediaType =
        filters.mediaType === "todos"
          ? Math.random() < 0.5
            ? "movie"
            : "tv"
          : filters.mediaType;

      const found = await discoverRandom(chosenType, filters);
      if (!found) {
        setError("No encontré resultados con esos filtros. Prueba con otros.");
        setResult(null);
      } else {
        setResult(found);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo salió mal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper px-6 py-10 font-body text-ink md:px-12">
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
          Herramientas / Ocio
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Random película / serie</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft">
          Filtra si quieres, y deja que el azar elija qué ver hoy.
        </p>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        movieGenres={movieGenres}
        tvGenres={tvGenres}
      />

      <button
        onClick={handleSurprise}
        disabled={loading}
        className="mt-6 border border-ink px-6 py-3 font-mono text-sm uppercase tracking-wide hover:bg-paper-dark disabled:opacity-50"
      >
        {loading ? "Buscando..." : "Sorpréndeme 🎲"}
      </button>

      {error && <p className="mt-4 font-mono text-sm text-ink-soft">{error}</p>}

      {result && (
        <ResultCard
          result={result}
          isSeen={isSeen({ id: result.id, mediaType: result.mediaType })}
          onToggleSeen={() => {
            const entry = { id: result.id, mediaType: result.mediaType };
            isSeen(entry) ? unmarkSeen(entry) : markSeen(entry);
          }}
        />
      )}
    </div>
  );
}
