import { useState, useRef } from 'react'

const IA_SEARCH = 'https://archive.org/advancedsearch.php'
const IA_META   = 'https://archive.org/metadata'

async function fetchTracks(genre) {
  const params = new URLSearchParams()
  // Search subject tags across both netlabels (CC electronic) and audio_music (broad genres)
  params.set('q', `subject:(${genre}) collection:(netlabels OR audio_music) mediatype:audio`)
  params.append('fl[]', 'identifier')
  params.append('fl[]', 'title')
  params.append('fl[]', 'creator')
  params.set('rows', '8')
  params.append('sort[]', 'downloads desc')
  params.set('output', 'json')

  const res = await fetch(`${IA_SEARCH}?${params}`)
  if (!res.ok) throw new Error('search failed')
  const data = await res.json()
  return data.response.docs
}

async function resolveAudioUrl(identifier) {
  const res = await fetch(`${IA_META}/${identifier}`)
  if (!res.ok) throw new Error('metadata failed')
  const data = await res.json()

  const file =
    data.files?.find(f => /\.mp3$/i.test(f.name) && f.source === 'original') ??
    data.files?.find(f => /\.mp3$/i.test(f.name)) ??
    data.files?.find(f => /\.(ogg|opus)$/i.test(f.name))

  if (!file) throw new Error('no audio file')

  // Encode each path segment individually — encodeURIComponent on the full name
  // would turn directory separators into %2F, producing a broken URL.
  const encodedName = file.name.split('/').map(encodeURIComponent).join('/')
  return `https://archive.org/download/${identifier}/${encodedName}`
}

export default function MusicSearch() {
  const [query, setQuery]         = useState('')
  const [tracks, setTracks]       = useState([])
  const [status, setStatus]       = useState('idle') // idle | searching | done | error
  const [playingId, setPlayingId] = useState(null)
  const [loadingId, setLoadingId] = useState(null)
  const [failedIds, setFailedIds] = useState(new Set())
  const audioRef = useRef(null)

  async function handleSearch() {
    const q = query.trim()
    if (!q) return
    setStatus('searching')
    setTracks([])
    setFailedIds(new Set())
    audioRef.current?.pause()
    setPlayingId(null)
    try {
      const results = await fetchTracks(q)
      setTracks(results)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  async function handleSelect(track) {
    if (failedIds.has(track.identifier)) return

    if (playingId === track.identifier) {
      audioRef.current?.pause()
      setPlayingId(null)
      return
    }

    setLoadingId(track.identifier)
    try {
      const url = await resolveAudioUrl(track.identifier)
      const audio = audioRef.current
      audio.pause()
      audio.src = url
      await audio.play()
      setPlayingId(track.identifier)
    } catch {
      setFailedIds(prev => new Set([...prev, track.identifier]))
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-icon green">♪</div>
        <h2>Study Music</h2>
      </div>

      <div className="music-search-row">
        <input
          type="text"
          className="music-input"
          placeholder="Search a genre — lo-fi, ambient, jazz, classical…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button
          className="btn-primary"
          onClick={handleSearch}
          disabled={status === 'searching' || !query.trim()}
        >
          {status === 'searching' ? 'Searching…' : 'Search'}
        </button>
      </div>

      <p className="music-source-note">
        Royalty-free tracks via{' '}
        <a href="https://archive.org/details/audio_music" target="_blank" rel="noreferrer">
          Internet Archive
        </a>
      </p>

      {status === 'error' && (
        <p className="music-status-msg music-error">Search failed — please try again.</p>
      )}
      {status === 'done' && tracks.length === 0 && (
        <p className="music-status-msg">No tracks found. Try a different genre.</p>
      )}

      {tracks.length > 0 && (
        <ul className="track-list">
          {tracks.map(track => {
            const isPlaying  = playingId === track.identifier
            const isLoading  = loadingId === track.identifier
            const isFailed   = failedIds.has(track.identifier)
            return (
              <li
                key={track.identifier}
                className={`track-item${isPlaying ? ' playing' : ''}${isLoading ? ' loading' : ''}${isFailed ? ' failed' : ''}`}
                onClick={() => !isLoading && !isFailed && handleSelect(track)}
              >
                <div className="track-btn" aria-label={isPlaying ? 'Pause' : 'Play'}>
                  {isLoading ? (
                    <span className="track-spinner" />
                  ) : isFailed ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 0a6 6 0 100 12A6 6 0 006 0zm.75 9H5.25V7.5h1.5V9zm0-3H5.25V3h1.5v3z"/>
                    </svg>
                  ) : isPlaying ? (
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
                      <rect x="0" y="0" width="4" height="14" rx="1.5"/>
                      <rect x="8" y="0" width="4" height="14" rx="1.5"/>
                    </svg>
                  ) : (
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
                      <path d="M1 1l10 6-10 6V1z"/>
                    </svg>
                  )}
                </div>
                <div className="track-info">
                  <span className="track-title">{track.title || track.identifier}</span>
                  {track.creator && (
                    <span className="track-creator">{track.creator}</span>
                  )}
                </div>
                {isPlaying && <span className="track-playing-badge">Playing</span>}
                {isFailed  && <span className="track-unavailable-badge">Unavailable</span>}
              </li>
            )
          })}
        </ul>
      )}

      <audio ref={audioRef} onEnded={() => setPlayingId(null)} />
    </div>
  )
}
