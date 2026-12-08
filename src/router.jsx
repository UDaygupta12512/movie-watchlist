import { useEffect, useState } from 'react';

export function parseRoute(pathname, search) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search || '');

  if (path === '/catalog') {
    return {
      page: 'catalog',
      genre: params.get('genre') || 'All',
      query: params.get('q') || '',
    };
  }

  if (path === '/watchlist') {
    return { page: 'watchlist' };
  }

  if (path === '/cart') {
    return { page: 'cart' };
  }

  if (path.startsWith('/movie/')) {
    const imdbID = decodeURIComponent(path.slice('/movie/'.length).split('/')[0] || '');
    if (imdbID) {
      return { page: 'details', imdbID };
    }
  }

  return { page: 'search' };
}

export function navigate(to, state = null) {
  const current = window.location.pathname + window.location.search;
  if (current !== to) {
    window.history.pushState(state, '', to);
    window.dispatchEvent(new PopStateEvent('popstate', { state }));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useRoute() {
  const [route, setRoute] = useState(() => ({
    ...parseRoute(window.location.pathname, window.location.search),
    navState: window.history.state,
  }));

  useEffect(() => {
    function onPopState(e) {
      setRoute({
        ...parseRoute(window.location.pathname, window.location.search),
        navState: e?.state ?? window.history.state,
      });
    }

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return route;
}

export function Link({ to, state = null, className = '', children, onClick, ...rest }) {
  function handleClick(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    navigate(to, state);
  }

  return (
    <a href={to} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
