# Random película / serie

Filtra por tipo, género o década y deja que el azar elija qué ver, usando
datos reales de TMDB (póster, sinopsis, rating, trailer).

## Funcionalidad

- Botón "Sorpréndeme" — trae un título al azar respetando los filtros
- Filtros: película / serie / todos, género, década
- Trailer de YouTube cuando está disponible
- "Marcar como vista" — persistido en el navegador, para llevar registro
  de lo que ya viste (no excluye del random en esta v1, pero queda
  guardado como base para esa función más adelante)

## Configurar tu API key de TMDB

1. Crea una cuenta gratis en themoviedb.org
2. Ve a Configuración → API → copia el "API Read Access Token" (no el
   "API Key" clásico — este proyecto usa el token moderno tipo Bearer)
3. Copia `.env.example` a `.env.local` y pega tu token ahí:
   ```
   VITE_TMDB_TOKEN=tu_token_aquí
   ```
4. `.env.local` nunca se sube al repo (está en `.gitignore`)

## Desarrollo local

```bash
npm install
npm run dev
```

## Deploy a GitHub Pages

1. Antes de nada: en tu repo de GitHub, ve a Settings → Secrets and
   variables → Actions → "New repository secret", y crea uno llamado
   `VITE_TMDB_TOKEN` con tu token (el workflow lo necesita para compilar
   el proyecto con tu key, ya que GitHub Pages no puede leer tu
   `.env.local`, que nunca se sube).
2. Settings → Pages → Source: GitHub Actions.
3. Push a `main`.
4. Si el repo no se llama `random-pelicula-serie`, ajusta `base` en
   `vite.config.ts`.

## Notas técnicas

- TMDB pagina los resultados de `/discover`; para que el random no caiga
  siempre en los mismos títulos "populares" de la primera página, primero
  se pide la página 1 para saber el total de páginas, se elige una al
  azar dentro de ese total, y de ahí se saca el ítem.
- Cuando el filtro es "Todos" (película o serie), el género queda
  deshabilitado a propósito: los IDs de género no siempre coinciden entre
  películas y series, así que mezclarlos con un filtro fijo podía dar
  resultados inconsistentes.
