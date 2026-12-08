import { useEffect, useState } from 'react';
import { getCatalogMovie } from './catalogData';
import { fetchMovieDetails, getMoviePrice, getPosterPlaceholder, getPosterUrl } from './omdb';
import { Link } from './router';

export default function MovieDetailsPage({
  imdbID,
  initialMovie = null,
  watchlist = [],
  isInWatchlist,
  cartQty = 0,
  onAdd,
  onRemove,
  onAddToCart,
}) {
  const savedMovie =
    initialMovie ||
    watchlist.find(m => m.imdbID === imdbID) ||
    getCatalogMovie(imdbID);

  const [details, setDetails] = useState(savedMovie);
  const [loading, setLoading] = useState(true);

  // fetch and merge latest movie details from OMDb API
  useEffect(() => {
    let ignore = false;
    setDetails(savedMovie);
    setLoading(true);

    async function load() {
      try {
        const data = await fetchMovieDetails(imdbID);
        if (!ignore && data) {
          setDetails(prev => ({ ...(prev || {}), ...data, price: prev?.price }));
        }
      } catch (err) {
        console.log(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [imdbID]);

  if (loading && !details) {
    return (
      <section className="details-page">
        <Link to="/catalog" className="back-link">← Back to Catalog</Link>
        <p className="status">Loading...</p>
      </section>
    );
  }

  if (!details) {
    return (
      <section className="details-page">
        <Link to="/catalog" className="back-link">← Back to Catalog</Link>
        <div className="empty">
          <p>Movie not found.</p>
          <Link to="/catalog" className="inline-link">Open Movies Catalog</Link>
        </div>
      </section>
    );
  }

  // poster url
  const poster = getPosterUrl(details);
  const price = getMoviePrice(details);
  const inWatchlist = isInWatchlist(imdbID);
  const genres =
    details.Genre && details.Genre !== 'N/A'
      ? details.Genre.split(',').map(g => g.trim()).filter(Boolean)
      : [];

  return (
    <section className="details-page">
      <div className="details-nav-bar">
        <div className="breadcrumbs">
          <Link to="/">Search</Link>
          <span>/</span>
          <Link to="/catalog">Catalog</Link>
          <span>/</span>
          <span className="breadcrumb-current">{details.Title}</span>
        </div>
        <Link to="/catalog" className="catalog-url-pill">
          Movies Catalog →
        </Link>
      </div>

      <div className="details-card">
        <div className="details-poster-wrap">
          <img
            src={poster}
            alt={details.Title}
            onError={e => {
              e.target.onerror = null;
              e.target.src = getPosterPlaceholder(details.Title);
            }}
          />
        </div>

        <div className="details-info">
          <h2>{details.Title}</h2>

          <div className="modal-meta">
            {details.Year && <span>{details.Year}</span>}
            {details.Runtime && details.Runtime !== 'N/A' && <span>{details.Runtime}</span>}
            {details.imdbRating && details.imdbRating !== 'N/A' && (
              <span>Rating: {details.imdbRating}</span>
            )}
            {details.Rated && details.Rated !== 'N/A' && <span>{details.Rated}</span>}
            <span className="price-badge">${price.toFixed(2)}</span>
          </div>

          {genres.length > 0 && (
            <div className="details-genres">
              {genres.map(genre => (
                <Link
                  key={genre}
                  to={`/catalog?genre=${encodeURIComponent(genre)}`}
                  className="genre-chip"
                >
                  {genre}
                </Link>
              ))}
            </div>
          )}

          {details.Plot && details.Plot !== 'N/A' && (
            <p className="modal-plot">{details.Plot}</p>
          )}

          <div className="modal-credits">
            {details.Director && details.Director !== 'N/A' && (
              <p><strong>Director:</strong> {details.Director}</p>
            )}
            {details.Actors && details.Actors !== 'N/A' && (
              <p><strong>Actors:</strong> {details.Actors}</p>
            )}
            {details.Language && details.Language !== 'N/A' && (
              <p><strong>Language:</strong> {details.Language}</p>
            )}
          </div>

          <div className="details-url-box">
            <span className="details-url-label">Catalog URL:</span>
            <Link to="/catalog" className="details-url-link">
              {window.location.origin}/catalog
            </Link>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="cart-primary-btn"
              onClick={() => onAddToCart({ ...details, price })}
            >
              {cartQty > 0 ? `Add Another to Cart (${cartQty} in cart)` : `Add to Cart — $${price.toFixed(2)}`}
            </button>

            {cartQty > 0 && (
              <Link to="/cart" className="catalog-url-pill">
                Go to Cart →
              </Link>
            )}

            <button
              type="button"
              className={`modal-add-btn ${inWatchlist ? 'in' : ''}`}
              onClick={() => (inWatchlist ? onRemove(details) : onAdd(details))}
            >
              {inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            </button>

            <Link to="/catalog" className="details-secondary-btn">
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
