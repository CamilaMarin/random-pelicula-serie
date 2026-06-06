import type { Filters, Genre, MediaFilter } from "../lib/types";

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
  movieGenres: Genre[];
  tvGenres: Genre[];
}

const decades = ["1980", "1990", "2000", "2010", "2020"];

export default function FilterBar({ filters, onChange, movieGenres, tvGenres }: Props) {
  const genreOptions = filters.mediaType === "tv" ? tvGenres : movieGenres;
  const genreDisabled = filters.mediaType === "todos";

  function setType(mediaType: MediaFilter) {
    onChange({ ...filters, mediaType, genreId: null });
  }

  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-line pb-4 font-mono text-xs uppercase tracking-wide text-ink-soft">
      <div className="flex gap-1">
        {(["todos", "movie", "tv"] as MediaFilter[]).map((type) => (
          <button
            key={type}
            onClick={() => setType(type)}
            className={`border-b-2 px-2 py-1 normal-case ${
              filters.mediaType === type ? "border-moss text-ink" : "border-transparent"
            }`}
          >
            {type === "todos" ? "Todos" : type === "movie" ? "Películas" : "Series"}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2">
        Género
        <select
          value={filters.genreId ?? ""}
          disabled={genreDisabled}
          onChange={(e) =>
            onChange({ ...filters, genreId: e.target.value ? Number(e.target.value) : null })
          }
          className="border border-line bg-paper px-2 py-1 normal-case text-ink disabled:opacity-40"
        >
          <option value="">Cualquiera</option>
          {genreOptions.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      {genreDisabled && (
        <span className="normal-case text-ink-muted">
          (elige película o serie para filtrar por género)
        </span>
      )}

      <label className="flex items-center gap-2">
        Década
        <select
          value={filters.decade ?? ""}
          onChange={(e) => onChange({ ...filters, decade: e.target.value || null })}
          className="border border-line bg-paper px-2 py-1 normal-case text-ink"
        >
          <option value="">Cualquiera</option>
          {decades.map((d) => (
            <option key={d} value={d}>
              {d}s
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
