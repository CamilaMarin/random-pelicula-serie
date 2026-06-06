import { useEffect, useState } from "react";
import type { MediaResult } from "../lib/types";
import { fetchTrailerUrl, posterUrl } from "../lib/tmdb";

interface Props {
  result: MediaResult;
  isSeen: boolean;
  onToggleSeen: () => void;
}

export default function ResultCard({ result, isSeen, onToggleSeen }: Props) {
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setTrailerUrl(null);
    fetchTrailerUrl(result.mediaType, result.id)
      .then((url) => {
        if (!cancelled) setTrailerUrl(url);
      })
      .catch(() => {
        if (!cancelled) setTrailerUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [result.id, result.mediaType]);

  const poster = posterUrl(result.posterPath, "w342");

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 border border-line bg-paper-dark p-6 sm:grid-cols-[200px_1fr]">
      <div className="aspect-[2/3] w-full overflow-hidden border border-line bg-paper">
        {poster ? (
          <img src={poster} alt={result.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-ink-muted">
            Sin póster
          </div>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-medium">{result.title}</h2>
          <span className="font-mono text-xs text-ink-muted">{result.year}</span>
        </div>

        <div className="mt-1 flex items-center gap-3 font-mono text-xs text-ink-soft">
          <span>★ {result.voteAverage.toFixed(1)}</span>
          <span>{result.mediaType === "movie" ? "Película" : "Serie"}</span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          {result.overview || "Sin sinopsis disponible."}
        </p>

        <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs">
          {trailerUrl && (
            <a
              href={trailerUrl}
              target="_blank"
              rel="noreferrer"
              className="border border-line-strong px-3 py-1.5 hover:bg-paper"
            >
              Ver trailer ↗
            </a>
          )}
          <button
            onClick={onToggleSeen}
            className={`border px-3 py-1.5 ${
              isSeen ? "border-moss text-moss" : "border-line-strong text-ink-soft"
            }`}
          >
            {isSeen ? "✓ Ya la vi" : "Marcar como vista"}
          </button>
        </div>
      </div>
    </div>
  );
}
