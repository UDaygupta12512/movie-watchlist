import {useState, useEffect} from 'react';
import {getCatalogMovie} from './catalogData';

import {fetchMovieDetails, getPosterPlaceholder, getPosterUrl} from './omdb';
import {Link} from './router';


export default function MovieDetailsPage({
imdbID,
initialMovie = null,
watchlist = [],
IsInWatchlist,
onAdd,
onRemove,
})
{
    let movie = initialMovie;

    if(!movie)
    {
        movie = watchlist.find(item => item.imdbID === imdbID);


    }
    if(!movie)
    {
        movie = getCatalogMovie(imdbID);
    }

    const[details, setDetails] = useState(movie);
    const[loading, setLoading] = useState(true);

    useEffect(() => {
        let ignore = false;
        setDetails(movie);
        setLoading(true);

        async function getDetails()

        {
            try {
                const moviedata = await fetchMovieDeatils(imdbID);
                if(!ignore && moviedata)
                {
                    setDetails(prev => ({...(prev || {}), ...moviedata}));
                }
catch(err)
{
    console.log(err);

}
finally
{
    if(!ignore){
        setLoading(false);
    }
}
            }

            getDetails();
            return () => {
                ignore = true;
            };

        },[imdbID]);

        if(loading && !details){
            return (
                <section className="details-page">

                    <Link to="/catalog" className="back-link">← Back to Catalog</Link>

                    <p className="status">Loading...</p>

                </section>
            );
        }

        if(!details){
            return (
                <section className="details-page">
                    <Link to="/catalog" className="back-link">← Back to Catalog</Link>

                    <div className="empty">





                        <p>Movie not found.</p>
                        <Link to="/catalog" className= "inline-link">
                            Open Movies Catalog
                        </Link>
                    </div>
</section>
            );
        }
        const poster = getPosterUrl(details);
        const inWatchlist = isInWatchlist(imdbID);
        let genres = [];

        if(details.Genre && details.Genre !== 'N/A'){
            genres = details.Genre.split(',').map(g => g.trim()).filter(Boolean);
    }
    return (
        <section className = "details-page">
            <div className="details-nav-bar">
                <div className="breadcrumbs">

<Link to="/">Search</Link>
                    <span>/</span>

                    <Link to="/catalog">Catalog</Link>
                    <span>/</span>
                    <span className ="breadcrub-current"> {details.Title}</span>
                    </div>
                    <Link to="/catalog" className="catalog-url-pill">Movies -> </Link>



                </div>

                <div className="details-card">
                    <div className="details-poster-wrap">

                        <img src = {poster} alt={details.title}
                        onError={e => {
                            e.target.onerror = null;
                            e.target.src = getPosterPlaceholder(details.Title);
                        }}
                        />
                        
            </div>




            <div className="details-info">
                <h2>{details.Title}</h2>
                <div className ="model-meta">

                    {details.Year && details.Year !== 'N/A' && <span>{details.Year}</span>)}






                    {details.Runtime && details.Runtime !== 'N/A' && <span>{details.Runtime}</span>)}
                    {details.imdbRating && details.imdbRating !== 'N/A' && <span>Rating: {details.imdbRating}</span>
                )}
                    {details.Rated && details.Rated !== 'N/A' && <span>{details.Rated}</span>)}

                </div>
 



                {genres.length > 0 &&  (div className="details-genres">
                {genres.map(genre => (
                    <Link
                    key = {genre}
                    to={'/catalog?genre=${encodeURIComponent(genre)}`}
                    className="genre-chip"
                    >
                        {genre}
                    </Link>

                ))}
                                    </div>
            )}


    {details.Plot && details.Plot !== 'N/A' && (

            <p className="modal-plot">
              {details.Plot}
            </p>

          )}


          {/* Director, actors and language */}
          <div className="modal-credits">

            {details.Director && details.Director !== 'N/A' && (
              <p>
                <strong>Director:</strong> {details.Director}
              </p>
            )}

            {details.Actors && details.Actors !== 'N/A' && (
              <p>
                <strong>Actors:</strong> {details.Actors}
              </p>
            )}

            {details.Language && details.Language !== 'N/A' && (
              <p>
                <strong>Language:</strong> {details.Language}
              </p>
            )}

          </div>


          {/* Catalog link */}
          <div className="details-url-box">

            <span className="details-url-label">
              Catalog URL:
            </span>

            <Link to="/catalog" className="details-url-link">
              {window.location.origin}/catalog
            </Link>

          </div>


          {/* Watchlist buttons */}
          <div className="details-actions">

            <button
              type="button"
              className={`modal-add-btn ${inWatchlist ? 'in' : ''}`}
              onClick={() => {

                if (inWatchlist) {
                  onRemove(details);
                } else {
                  onAdd(details);
                }

              }}
            >

              {inWatchlist
                ? 'Remove from Watchlist'
                : 'Add to Watchlist'}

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