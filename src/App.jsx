import { useState } from 'react'
import './App.css'
import DisplayCard from './components/displaycard';

function App() {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [ban, setBan] = useState({
    artists: new Set(),
    genres: new Set()
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  
  
  const handleDiscover = async () => {
    setLoading(true);
    setError(null);

    // pool of generic search words
    const seeds = [
      // letters
      ..."abcdefghijklmnopqrstuvwxyz".split(""),
      // syllables
      "th","st","ch","sh","oo","ea","ai","ou","mi","lo","ri","ra","ka","ko","la","zo",
      // short words
      "love","night","blue","fire","moon","light","dance","heart","party","summer",
      "dream","rain","sun","star","rock","rap","piano","guitar","bass","happy","slow"
    ];
    
    const seed = seeds[Math.floor(Math.random() * seeds.length)];
    const offset = Math.floor(Math.random() * 200);

    try {
      // build URL
      const url = `https://itunes.apple.com/search?media=music&entity=musicTrack&term=${encodeURIComponent(seed)}&limit=1&offset=${offset}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Network error: ${res.status}`);
      const data = await res.json();

      // if nothing returned
      if (!data.results || data.results.length === 0) throw new Error('No track found.');

      const track = data.results[0];

      // ban check
      const banned =
        ban.artists.has(track.artistName) || ban.genres.has(track.primaryGenreName);

      if (banned) {
        console.log('Skipped banned track, fetching again...');
        // quick retry (max 5 attempts)
        for (let i = 0; i < 5; i++) {
          const newOffset = Math.floor(Math.random() * 200);
          const retryUrl = `https://itunes.apple.com/search?media=music&entity=musicTrack&term=${encodeURIComponent(seed)}&limit=1&offset=${newOffset}`;
          const retryRes = await fetch(retryUrl);
          const retryData = await retryRes.json();
          if (retryData.results && retryData.results.length > 0) {
            const newTrack = retryData.results[0];
            const stillBanned =
              ban.artists.has(newTrack.artistName) || ban.genres.has(newTrack.primaryGenreName);
            if (!stillBanned) {
              setCurrentTrack(newTrack);
              return;
            }
          }
        }
        setError('All fetched tracks are banned. Try clearing bans.');
      } else {
        setCurrentTrack(track);
      }
    } catch (err) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  const getHiResArtwork = (url) => {
    // Guard: only operate on real strings
    if (typeof url !== 'string' || url.length === 0) return '';
    return url.replace(/\/\d+x\d+bb\.(jpg|png)/i, '/600x600bb.$1');
  };

  const handleBanAdd = (type, value) => {
    setBan(prev => {
      const next = { artists: new Set(prev.artists), genres: new Set(prev.genres) };
      if (value) next[type].add(value);
      return next;
    });
  };

  const handleBanRemove = (type, value) => {
    setBan(prev => {
      const next = { artists: new Set(prev.artists), genres: new Set(prev.genres) };
      next[type].delete(value);
      return next;
    });
  };

  const handleClearBans = () => {
    setBan({ artists: new Set(), genres: new Set() });
  };

  const renderBanChips = (label, type, setObj) => {
    const items = Array.from(setObj);
    if (items.length === 0) return null;
    return (
      <div className="ban-group">
        <div className="ban-label">{label}:</div>
        <div className="chips">
          {items.map(val => (
            <button
              key={`${type}:${val}`}
              className="chip"
              onClick={() => handleBanRemove(type, val)}
              title="Remove from ban list"
            >
              {val} ✕
            </button>
          ))}
        </div>
      </div>
    );
  };

  
  return (
    <div className="app">
      <header className="header">
        <h1>Veni Vici — Music Discovery</h1>
        <p>Discover songs from the iTunes Search API. Click an attribute to ban it from future results.</p>
      </header>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={handleDiscover} disabled={loading}>
          {loading ? 'Loading…' : 'Discover'}
        </button>
        <button className="btn btn-secondary" onClick={handleClearBans} disabled={loading}>
          Clear Bans
        </button>
      </div>

      <div className="ban-list">
        {renderBanChips('Artists', 'artists', ban.artists)}
        {renderBanChips('Genres', 'genres', ban.genres)}
      </div>

      <main className="main">
        {error && <div className="error">{error}</div>}
        
        <DisplayCard
          track={currentTrack}
          onBan={handleBanAdd}
          getHiResArtwork={getHiResArtwork}
        />
        
      </main>
    </div>
  )
}

export default App
