// har movie ka clickable card
import { getMoviePrice, getPosterPlaceholder, getPosterUrl } from './omdb';
import { Link } from './router';

export default function MovieCard({
  movie,
  inWatchlist,
  cartQty = 0,
  onAdd,
  onRemove,
  onAddToCart,
}) {
  const poster = getPosterUrl(movie);
  const price = getMoviePrice(movie);

  function handleWatchlistClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (inWatchlist) {
      onRemove(movie);
    } else {
      onAdd(movie);
    }
  }

  function handleCartClick(e) {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart(movie);
  }

  return (
    <Link to={`/movie/${movie.imdbID}`} state={{ movie }} className="card">
      <img
        src={poster}
        alt={movie.Title}
        loading="lazy"
        onError={e => {
          e.target.onerror = null;
          e.target.src = getPosterPlaceholder(movie.Title);
        }}
      />
      <div className="card-info">
        <p className="card-title">{movie.Title}</p>
        <p className="card-year">
          {movie.Year} • ${price.toFixed(2)}
        </p>
        <div className="card-actions">
          <button
            type="button"
            className={`card-btn ${inWatchlist ? 'in' : ''}`}
            onClick={handleWatchlistClick}
          >
            {inWatchlist ? 'Remove' : '+ Watchlist'}
          </button>
          <button
            type="button"
            className={`card-cart-btn ${cartQty > 0 ? 'in' : ''}`}
            onClick={handleCartClick}
          >
            {cartQty > 0 ? `In Cart (${cartQty}) +` : '+ Add to Cart'}
          </button>
        </div>
      </div>
    </Link>
  );
}
