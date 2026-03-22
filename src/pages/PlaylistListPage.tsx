import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Card, Button, Spinner } from 'react-bootstrap';
import { useAuthStore } from '../services/store';
import { getPlaylists, getPlaylistSongs } from '../services/jellyfin';
import { KaraokePlayer } from '../components/KaraokePlayer';

export const PlaylistListPage: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [songs, setSongs] = useState<any[]>([]);
  const [selectedSong, setSelectedSong] = useState<string | null>(null);
  const [songSearch, setSongSearch] = useState('');
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [errorPlaylists, setErrorPlaylists] = useState<string | null>(null);
  const [loadingSongs, setLoadingSongs] = useState(false);
  const [errorSongs, setErrorSongs] = useState<string | null>(null);

  useEffect(() => {
    if (user?.accessToken) {
      setLoadingPlaylists(true);
      setErrorPlaylists(null);
      getPlaylists(user.accessToken)
        .then((pls) => setPlaylists(pls || []))
        .catch(() => setErrorPlaylists(t('common.errorLoading')))
        .finally(() => setLoadingPlaylists(false));
    }
  }, [user, t]);

  // Globale Suche: Playlist/Song-Auswahl per Event
  useEffect(() => {
    function handleSelectPlaylist(e: any) {
      const playlistId = e.detail?.playlistId;
      if (!playlistId) return;
      const pl = playlists.find((p) => p.Id === playlistId);
      if (pl) handleSelect(pl);
    }
    function handleSelectSong(e: any) {
      const songId = e.detail?.songId;
      if (!songId) return;
      // Immer: Song als Einzelkarte anzeigen, Playlists ignorieren
      setSelected(null);
      setSongs([{ Id: songId, Name: 'Song', ImageTags: {}, ...e.detail.songData }]);
      setSelectedSong(songId);
    }
    window.addEventListener('select-playlist', handleSelectPlaylist);
    window.addEventListener('select-song', handleSelectSong);
    return () => {
      window.removeEventListener('select-playlist', handleSelectPlaylist);
      window.removeEventListener('select-song', handleSelectSong);
    };
  }, [playlists, selected]);

  const handleSelect = async (playlist: any) => {
    setSelected(playlist);
    if (!user) return;
    setLoadingSongs(true);
    setErrorSongs(null);
    try {
      const items = await getPlaylistSongs(playlist.Id, user.accessToken);
      setSongs(items || []);
    } catch {
      setErrorSongs(t('common.errorLoading'));
    } finally {
      setLoadingSongs(false);
    }
  };

  if (!user) return <Container className="py-5"><Card body className="text-center">{t('common.pleaseLogin')}</Card></Container>;

  // Spezialfall: Einzelner Song ohne Playlist (aus Suche)
  const isSingleSong = !selected && songs.length === 1 && selectedSong === songs[0]?.Id;

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-2 fw-bold mb-2" style={{ letterSpacing: 1, color: '#fff', fontWeight: 800 }}>{t('playlist.yourPlaylists')}</h1>
        <div className="fs-4 fw-light" style={{ color: '#bfc8e6' }}>{t('playlist.choosePlaylist')}</div>
      </div>
      {!selected && !isSingleSong ? (
        <div className="mx-auto" style={{ maxWidth: 1800 }}>
          {loadingPlaylists ? (
            <div role="status" aria-live="polite" className="text-center my-5"><Spinner animation="border" variant="light" /></div>
          ) : errorPlaylists ? (
            <div role="alert" className="alert alert-danger text-center my-5">{errorPlaylists}</div>
          ) : (
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-5 justify-content-center">
              {playlists.map((pl) => (
                <div key={pl.Id} className="col d-flex align-items-stretch">
                  <Card
                    className="playlist-card h-100 border-0 text-center p-3 d-flex flex-column align-items-center justify-content-center position-relative group"
                    style={{ cursor: 'pointer', minHeight: 260, background: '#232a36', margin: '0 auto', maxWidth: 240, overflow: 'visible' }}
                    onClick={() => handleSelect(pl)}
                  >
                    <div className="playlist-cover d-flex align-items-center justify-content-center mb-4 mx-auto overflow-hidden position-relative" style={{ width: 130, height: 130, boxShadow: '0 8px 32px #0004' }}>
                      {pl.ImageTags && pl.ImageTags.Primary ? (
                        <img
                          src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${pl.Id}/Images/Primary?tag=${pl.ImageTags.Primary}&quality=90&fillHeight=260`}
                          alt={pl.Name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '1.2rem', filter: 'brightness(0.95)' }}
                        />
                      ) : (
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#3f51b5"/><path d="M7 17V7l10 5-10 5z" fill="#fff"/></svg>
                      )}
                      <button
                        className="position-absolute top-50 start-50 translate-middle btn btn-primary shadow-lg opacity-0 group-hover:opacity-100"
                        style={{ borderRadius: '50%', width: 54, height: 54, border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, transition: 'opacity 0.2s, transform 0.2s', zIndex: 2, boxShadow: '0 4px 16px #3f51b5aa' }}
                        tabIndex={-1}
                        aria-label={`Abspielen: ${pl.Name}`}
                      >
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                      </button>
                    </div>
                    <Card.Body className="p-0 w-100">
                      <Card.Title className="fs-5 fw-semibold mb-0 text-truncate" style={{ color: '#fff', maxWidth: 200 }}>{pl.Name}</Card.Title>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : isSingleSong ? (
        <div className="mx-auto" style={{ maxWidth: 400 }}>
          <Card className="song-card border-0 shadow-sm d-flex flex-column align-items-center justify-content-center position-relative group" style={{ height: 220, width: 180, background: '#232a36', margin: '0 auto', minWidth: 180, maxWidth: 180, minHeight: 220, maxHeight: 220 }}>
            <div className="d-flex flex-column align-items-center justify-content-center w-100 h-100 position-relative">
              <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 position-relative overflow-hidden" style={{ width: 80, height: 80, minWidth: 80, minHeight: 80, maxWidth: 80, maxHeight: 80, background: '#3f51b5', boxShadow: '0 0 0 8px #3f51b544' }}>
                {songs[0].ImageTags && songs[0].ImageTags.Primary ? (
                  <img
                    src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${songs[0].Id}/Images/Primary?tag=${songs[0].ImageTags.Primary}&quality=90&fillHeight=160`}
                    alt={songs[0].Name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', filter: 'brightness(0.95)' }}
                  />
                ) : (
                  <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                )}
              </div>
              <Card.Text className="fs-5 fw-semibold mb-0 text-center" style={{ wordBreak: 'break-word', color: '#fff', maxWidth: 200 }}>{songs[0].Name}</Card.Text>
            </div>
          </Card>
          <div className="mt-5">
            <KaraokePlayer songId={songs[0].Id} />
          </div>
        </div>
      ) : (
        <div className="mx-auto" style={{ maxWidth: 1600 }}>
          <div className="d-flex align-items-center mb-5 gap-4 flex-wrap">
            <Button variant="outline-light" className="me-3 rounded-circle border-0" style={{ width: 54, height: 54, background: '#232a36' }} onClick={() => setSelected(null)}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Button>
            <h3 className="mb-0 fw-bold" style={{ color: '#fff', fontSize: 34 }}>{selected.Name} <span className="fw-normal" style={{ color: '#bfc8e6' }}> {t('playlist.songs')}</span></h3>
            <div className="ms-auto d-flex gap-3 align-items-center flex-wrap">
              <input
                type="text"
                className="form-control bg-dark text-light border-0 rounded-pill px-4"
                style={{ minWidth: 220, fontSize: 18 }}
                placeholder={t('playlist.searchPlaceholder')}
                value={songSearch}
                onChange={e => setSongSearch(e.target.value)}
              />
            </div>
          </div>
          {loadingSongs ? (
            <div role="status" aria-live="polite" className="text-center my-5"><Spinner animation="border" variant="light" /></div>
          ) : errorSongs ? (
            <div role="alert" className="alert alert-danger text-center my-5">{errorSongs}</div>
          ) : (
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-5 justify-content-center">
              {songs
                .filter(song => song.Name?.toLowerCase().includes(songSearch.toLowerCase()))
                .map((song) => {
                  const hasLyrics = song.HasLyrics !== false;
                  return (
                    <div className="col d-flex align-items-stretch" key={song.Id}>
                      <Card
                        className={`song-card border-0 shadow-sm d-flex flex-column align-items-center justify-content-center position-relative group ${selectedSong === song.Id ? 'active' : ''}`}
                        style={{ cursor: hasLyrics ? 'pointer' : 'not-allowed', opacity: hasLyrics ? 1 : 0.5, height: 220, width: 180, position: 'relative', background: '#232a36', margin: '0 auto', overflow: 'visible', minWidth: 180, maxWidth: 180, minHeight: 220, maxHeight: 220, pointerEvents: hasLyrics ? 'auto' : 'none' }}
                        onClick={hasLyrics ? () => setSelectedSong(song.Id) : undefined}
                      >
                        <div className="d-flex flex-column align-items-center justify-content-center w-100 h-100 position-relative">
                          <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 position-relative overflow-hidden" style={{ width: 80, height: 80, minWidth: 80, minHeight: 80, maxWidth: 80, maxHeight: 80, background: selectedSong === song.Id ? '#3f51b5' : '#232a36', boxShadow: selectedSong === song.Id ? '0 0 0 8px #3f51b544' : '0 0 0 2px #3f51b522' }}>
                            {song.ImageTags && song.ImageTags.Primary ? (
                              <img
                                src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${song.Id}/Images/Primary?tag=${song.ImageTags.Primary}&quality=90&fillHeight=160`}
                                alt={song.Name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', filter: 'brightness(0.95)' }}
                              />
                            ) : (
                              <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                            )}
                            {!hasLyrics && (
                              <span className="badge bg-secondary position-absolute top-0 start-0 m-2">{t('song.noLyrics')}</span>
                            )}
                            {hasLyrics && (
                              <button
                                className="position-absolute top-50 start-50 translate-middle btn btn-primary shadow-lg opacity-0 group-hover:opacity-100"
                                style={{ borderRadius: '50%', width: 54, height: 54, border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, transition: 'opacity 0.2s, transform 0.2s', zIndex: 2, boxShadow: '0 4px 16px #3f51b5aa', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                                tabIndex={-1}
                                aria-label={`Abspielen: ${song.Name}`}
                                onClick={e => { e.stopPropagation(); setSelectedSong(song.Id); }}
                              >
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                              </button>
                            )}
                          </div>
                          <Card.Text className="fs-5 fw-semibold mb-0 text-center" style={{ wordBreak: 'break-word', color: '#fff', maxWidth: 200 }}>{song.Name}</Card.Text>
                        </div>
                      </Card>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </Container>
  );
};
