const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const cache = new Map();

//  API Calls
// agar movie poster vavailable nahi hai to placeholder image show karna
export function getPosterPlaceholder(title = 'No Poster') {
  const label = String(title)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 32);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
    <rect width="300" height="450" fill="#1a1c29"/>
    <rect x="20" y="20" width="260" height="410" rx="10" fill="none" stroke="#343850" stroke-width="2"/>
    <text x="150" y="205" text-anchor="middle" fill="#6c63ff" font-family="system-ui, sans-serif" font-size="40">🎬</text>
    <text x="150" y="255" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="15" font-weight="600">${label}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

//  valid poster url return karna
export function getPosterUrl(movie) {
  if (movie?.Poster && movie.Poster !== 'N/A') {
    return movie.Poster;
  }
  return getPosterPlaceholder(movie?.Title);
}

const PRICE_TIERS = [9.99, 11.99, 12.99, 14.99];

export function getMoviePrice(movie) {
  if (typeof movie?.price === 'number' && movie.price > 0) {
    return movie.price;
  }
  const id = String(movie?.imdbID || '0');
  const lastDigit = parseInt(id.slice(-1), 10);
  const idx = Number.isNaN(lastDigit) ? 0 : lastDigit % PRICE_TIERS.length;
  return PRICE_TIERS[idx];
}

//  fetch movie deatils from omdb api
export async function fetchMovieDetails(imdbID) {
  if (!imdbID) return null;
  if (cache.has(imdbID)) return cache.get(imdbID);
  if (!API_KEY) return null;

  const res = await fetch(
    `https://www.omdbapi.com/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`
  );
  const data = await res.json();
  if (data.Response === 'True') {
    cache.set(imdbID, data);
    return data;
  }
  return null;
}

//  omdb se search karke list return karna 
export async function searchMovies(query) {
  if (!API_KEY) {
    throw new Error('OMDb API key missing');
  }
  const res = await fetch(
    `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie`
  );
  const data = await res.json();
  if (data.Response === 'True') {
    return data.Search;
  }
  throw new Error(data.Error === 'Movie not found!' ? 'No movies found' : 'Something went wrong');
}
