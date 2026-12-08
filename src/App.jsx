import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import CartPage from './CartPage';
import CatalogPage from './CatalogPage';
import './index.css';
import MovieCard from './MovieCard';
import MovieDetailsPage from './MovieDetailsPage';
import { getMoviePrice, searchMovies } from './omdb';
import { Link, useRoute } from './router';
import { useLocalStorage } from './useLocalStorage';

const ThemeContext = createContext();

// watchlist manage karna
function watchlistReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      if (state.some(item => item.imdbID === action.movie.imdbID)) {
        return state;
      }
      return [...state, action.movie];
    case 'REMOVE':
      return state.filter(item => item.imdbID !== action.movie.imdbID);
    default:
      return state;
  }
}

// cart manage karna
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const price = getMoviePrice(action.movie);
      const existing = state.find(item => item.imdbID === action.movie.imdbID);
      if (existing) {
        return state.map(item =>
          item.imdbID === action.movie.imdbID
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...state, { ...action.movie, price, quantity: 1 }];
    }
    case 'UPDATE_QTY': {
      if (action.quantity <= 0) {
        return state.filter(item => item.imdbID !== action.imdbID);
      }
      return state.map(item =>
        item.imdbID === action.imdbID
          ? { ...item, quantity: action.quantity }
          : item
      );
    }
    case 'REMOVE':
      return state.filter(item => item.imdbID !== action.imdbID);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

function MainApp() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const route = useRoute();

  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const searchInputRef = useRef(null);

  const [savedWatchlist, setSavedWatchlist] = useLocalStorage('watchlist', []);
  const [watchlist, dispatch] = useReducer(watchlistReducer, savedWatchlist);

  const [savedCart, setSavedCart] = useLocalStorage('cart', []);
  const [cart, dispatchCart] = useReducer(cartReducer, savedCart);

  useEffect(() => {
    setSavedWatchlist(watchlist);
  }, [watchlist]);

  useEffect(() => {
    setSavedCart(cart);
  }, [cart]);

  useEffect(() => {
    if (route.page === 'search' && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [route.page]);

  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      setError('');
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const results = await searchMovies(query);
        setMovies(results);
      } catch (err) {
        setMovies([]);
        setError(err?.message || 'Failed to fetch movies');
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const sortedWatchlist = useMemo(() => {
    const copy = [...watchlist];
    if (sortBy === 'title') {
      return copy.sort((a, b) => a.Title.localeCompare(b.Title));
    }
    if (sortBy === 'year') {
      return copy.sort((a, b) => parseInt(b.Year, 10) - parseInt(a.Year, 10));
    }
    return copy;
  }, [watchlist, sortBy]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function isInWatchlist(id) {
    return watchlist.some(m => m.imdbID === id);
  }

  function getCartQty(id) {
    return cart.find(item => item.imdbID === id)?.quantity || 0;
  }

  function addMovie(movie) {
    dispatch({ type: 'ADD', movie });
  }

  function removeMovie(movie) {
    dispatch({ type: 'REMOVE', movie });
  }

  function addToCart(movie) {
    dispatchCart({ type: 'ADD', movie });
  }

  function updateCartQty(imdbID, quantity) {
    dispatchCart({ type: 'UPDATE_QTY', imdbID, quantity });
  }

  function removeFromCart(imdbID) {
    dispatchCart({ type: 'REMOVE', imdbID });
  }

  function clearCart() {
    dispatchCart({ type: 'CLEAR' });
  }

  return (
    <div className={`app ${theme}`}>
      <header>
        <h1>
          <Link to="/" className="brand-link">Movie Search</Link>
        </h1>
        <div className="header-right">
          <Link to="/catalog" className="header-link">Catalog</Link>
          <Link to="/watchlist" className="watchlist-count">
            Watchlist ({watchlist.length})
          </Link>
          <Link to="/cart" className="cart-nav-link">
            Cart ({cartCount})
          </Link>
          <button type="button" className="theme-btn" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </header>

      <main>
        <div className="tabs">
          <Link to="/" className={route.page === 'search' ? 'active' : ''}>
            Search
          </Link>
          <Link to="/catalog" className={route.page === 'catalog' ? 'active' : ''}>
            Catalog
          </Link>
          <Link to="/watchlist" className={route.page === 'watchlist' ? 'active' : ''}>
            Watchlist ({watchlist.length})
          </Link>
          <Link to="/cart" className={route.page === 'cart' ? 'active' : ''}>
            Cart ({cartCount})
          </Link>
        </div>

        {route.page === 'details' && (
          <MovieDetailsPage
            imdbID={route.imdbID}
            initialMovie={route.navState?.movie || null}
            watchlist={watchlist}
            isInWatchlist={isInWatchlist}
            cartQty={getCartQty(route.imdbID)}
            onAdd={addMovie}
            onRemove={removeMovie}
            onAddToCart={addToCart}
          />
        )}

        {route.page === 'catalog' && (
          <CatalogPage
            activeGenre={route.genre}
            initialQuery={route.query}
            isInWatchlist={isInWatchlist}
            getCartQty={getCartQty}
            onAdd={addMovie}
            onRemove={removeMovie}
            onAddToCart={addToCart}
          />
        )}

        {route.page === 'cart' && (
          <CartPage
            cart={cart}
            onUpdateQty={updateCartQty}
            onRemoveFromCart={removeFromCart}
            onClearCart={clearCart}
          />
        )}

        {route.page === 'watchlist' && (
          <>
            <div className="watchlist-header">
              <h2>Saved Movies ({watchlist.length})</h2>
              <div className="sort-btns">
                <span>Sort by:</span>
                <button
                  type="button"
                  className={sortBy === 'default' ? 'active' : ''}
                  onClick={() => setSortBy('default')}
                >
                  Default
                </button>
                <button
                  type="button"
                  className={sortBy === 'year' ? 'active' : ''}
                  onClick={() => setSortBy('year')}
                >
                  Year
                </button>
                <button
                  type="button"
                  className={sortBy === 'title' ? 'active' : ''}
                  onClick={() => setSortBy('title')}
                >
                  Title
                </button>
              </div>
            </div>

            {watchlist.length === 0 ? (
              <p className="empty">Your watchlist is empty.</p>
            ) : (
              <div className="grid">
                {sortedWatchlist.map(movie => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    inWatchlist={true}
                    cartQty={getCartQty(movie.imdbID)}
                    onAdd={addMovie}
                    onRemove={removeMovie}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {route.page === 'search' && (
          <>
            <div className="search-wrap">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search for a movie..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>

            {loading && <p className="status">Loading...</p>}
            {!loading && error && <p className="status">{error}</p>}
            {!loading && !error && !query.trim() && (
              <p className="status">Type a movie name to search.</p>
            )}

            {/* movies ko grid me show karna */}
            {!loading && !error && movies.length > 0 && (
              <div className="grid">
                {movies.map(movie => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    inWatchlist={isInWatchlist(movie.imdbID)}
                    cartQty={getCartQty(movie.imdbID)}
                    onAdd={addMovie}
                    onRemove={removeMovie}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState('dark');

  function toggleTheme() {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <MainApp />
    </ThemeContext.Provider>
  );
}
