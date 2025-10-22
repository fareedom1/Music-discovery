

const DisplayCard = ({track, onBan, getHiResArtwork}) => {
  if (!track) return <div className="placeholder">Click Discover to get a song.</div>;
  const raw = track?.artworkUrl100;
  const art = (getHiResArtwork ? getHiResArtwork(raw) : raw) || '';
  
  return (
    <div className="card">
      <div className="card-media">
        <img src={art} alt={track.trackName} />
      </div>
      <div className="card-body">
        <h3 className="card-title">{track.trackName}</h3>
        <p className="card-meta">
          Artist: <button className="link" onClick={() => onBan('artists', track.artistName)}>{track.artistName}</button>
        </p>
        <p className="card-meta">Album: {track.collectionName}</p>
        <p className="card-meta">
          Genre: <button className="link" onClick={() => onBan('genres', track.primaryGenreName)}>{track.primaryGenreName}</button>
        </p>
        <div className="card-actions">
          {track.previewUrl && (
            <audio controls src={track.previewUrl} className="audio"></audio>
          )}
          {track.trackViewUrl && (
            <a className="btn btn-link" href={track.trackViewUrl} target="_blank" rel="noreferrer">
              View on iTunes ↗
            </a>
          )}
        </div>
      </div>
    </div>
  )
};

export default DisplayCard;