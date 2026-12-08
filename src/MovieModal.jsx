import { useEffect, useState } from 'react';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const FALLBACK_POSTER = 'https://placehold.co/180x270?text=No+Poster';

export default function MovieModal({ movie, inWatchlist, onClose, onAdd, onRemove }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    async function fetchDetails() {
      setLoading(true);
      try {
        const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${movie.imdbID}&plot=full`);
        const data = await res.json();
        if (data.Response === 'True') {
          setDetails(data);
        }
      } catch(err) {
        console.log(err);
      }
      setLoading(false);
    }

    fetchDetails();
  }, [movie.imdbID]);

// keyboard event handle karega 
  useEffect(() => {
    function handleKeyDown(e){
      if(e.key === 'Escape') onClose();

    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);

  }, [onClose]);
  
  
  //  availabel details ko use karo 
  const info = details || movie; 
  const poster = info.Poster !== 'N/A' ? info.Poster : FALLBACK_POSTER;

  return (
    <div className="backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>X</button>

        {loading ? (
          <div className="modal-loading">Loading...</div>
        ) : (
          <div className="modal-body">
            {/*movie poster show karna  */}
            <img
              src={poster}
              alt={info.Title}
              onError={e => {
                e.target.onerror = null;
                e.target.src = FALLBACK_POSTER;
              }}
            />
            <div className="modal-info">
              <h2>{info.Title}</h2>

              <div className="modal-meta">
                <span>{info.Year}</span>
                {info.Runtime && info.Runtime !== 'N/A' && <span>{info.Runtime}</span>}
                {info.imdbRating && info.imdbRating !== 'N/A' && <span>Rating: {info.imdbRating}</span>}
                {info.Genre && info.Genre !== 'N/A' && <span>{info.Genre}</span>}
              </div>

              {info.Plot && info.Plot !== 'N/A' && <p className="modal-plot">{info.Plot}</p>}

              <div className="modal-credits">
                {info.Director && info.Director !== 'N/A' && (
                  <p><strong>Director:</strong> {info.Director}</p>
                )}
                {info.Actors && info.Actors !== 'N/A' && (
                  <p><strong>Actors:</strong> {info.Actors}</p>
                )}
              </div>
                {/* add or remove watchlist button */}
              <button
                className={`modal-add-btn ${inWatchlist ? 'in' : ''}`}
                onClick={() => (inWatchlist ? onRemove(info) : onAdd(info))}
              >
                {inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
