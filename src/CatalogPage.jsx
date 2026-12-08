import { useEffect, useState } from 'react';
import { CATALOG_GENRES, CATALOG_MOVIES } from './catalogData';
import MovieCard from './MovieCard';
import { fetchMovieDetails } from './omdb';
import { Link, navigate } from './router';

export default function CatalogPage({
  activeGenre = 'All',
  initialQuery = '',
  isInWatchlist,
  getCartQty,
  onAdd,
  onRemove,
  onAddToCart,
}) {
  const [movies, setMovies] = useState(CATALOG_MOVIES);
  const [filterText, setFilterText] = useState(initialQuery);

  useEffect(() => {
    setFilterText(initialQuery);
  }, [initialQuery]);

  // fetch posters and latest details from OMDb
  useEffect(() => {
    let ignore = false;

    async function loadPosters() {
      const results = await Promise.allSettled(
        CATALOG_MOVIES.map(item => fetchMovieDetails(item.imdbID))
      );
      if (ignore) return;

      setMovies(prev =>
        prev.map((item, i) =>
          results[i].status === 'fulfilled' && results[i].value
            ? { ...item, ...results[i].value, price: item.price }
            : item
        )
      );
    }

    loadPosters();
    return () => {
      ignore = true;
    };
  }, []);

  function handleGenreClick(e, genre) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();

    const params = new URLSearchParams();
    if (genre !== 'All') params.set('genre', genre);
    if (filterText.trim()) params.set('q', filterText.trim());
    const qs = params.toString();
    navigate(qs ? `/catalog?${qs}` : '/catalog');
  }

  // For matching the filter text with movie title, genre, or director
  const text = filterText.trim().toLowerCase();
  const visibleMovies = movies.filter(movie => {
    const genreMatch =
      activeGenre === 'All' ||
      movie.Genre?.toLowerCase().includes(activeGenre.toLowerCase());

    const searchMatch =
      !text ||
      movie.Title.toLowerCase().includes(text) ||
      movie.Genre?.toLowerCase().includes(text) ||
      movie.Director?.toLowerCase().includes(text);

    return genreMatch && searchMatch;
  });

  return (
    <section className="catalog-page">
      <div className="catalog-header">
        <h2>Movies Catalog</h2>
        <span className="catalog-count">{visibleMovies.length} movies</span>
      </div>

      <div className="search-wrap">
        <input
          type="text"
          placeholder="Filter by title, genre, or director..."
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
        />
      </div>

      <div className="genre-bar">
        {CATALOG_GENRES.map(genre => {
          const href = genre === 'All' ? '/catalog' : `/catalog?genre=${encodeURIComponent(genre)}`;
          const active = activeGenre.toLowerCase() === genre.toLowerCase();
          return (
            <Link
              key={genre}
              to={href}
              className={`genre-pill ${active ? 'active' : ''}`}
              onClick={e => handleGenreClick(e, genre)}
            >
              {genre}
            </Link>
          );
        })}
      </div>

      {visibleMovies.length === 0 ? (
        <div className="empty">
          <p>No movies match this filter.</p>
          <Link to="/catalog" className="inline-link" onClick={() => setFilterText('')}>
            Show all movies
          </Link>
        </div>
      ) : (
        <div className="grid">
          {visibleMovies.map(movie => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              inWatchlist={isInWatchlist(movie.imdbID)}
              cartQty={getCartQty(movie.imdbID)}
              onAdd={onAdd}
              onRemove={onRemove}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
