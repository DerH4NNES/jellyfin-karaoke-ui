import React, { useEffect, useState } from 'react';
import { useSongStore, useAuthStore } from '../services/store';
import { KaraokePlayer } from '../components/KaraokePlayer';
import { useQueueStore } from '../services/queueStore';
import { Card, Button, Row, Col, Form, Spinner } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { getFavoriteSongs, markSongFavorite, unmarkSongFavorite, getRecentlyPlayedSongs } from '../services/jellyfin';

export const SongListPage: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const songs = useSongStore((s) => s.songs);
  const fetchSongs = useSongStore((s) => s.fetchSongs);
  const [selectedSong, setSelectedSong] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [loadingFav, setLoadingFav] = useState(false);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [errorFav, setErrorFav] = useState<string | null>(null);
  const [errorRecent, setErrorRecent] = useState<string | null>(null);
  const queue = useQueueStore((s) => s.queue);
  const addToQueue = useQueueStore((s) => s.addToQueue);
  const nextSong = useQueueStore((s) => s.nextSong);
  const current = useQueueStore((s) => s.current);

  useEffect(() => {
    if (user?.accessToken && user.userId) {
      fetchSongs(user.accessToken);
      setLoadingFav(true);
      setLoadingRecent(true);
      setErrorFav(null);
      setErrorRecent(null);
      getFavoriteSongs(user.accessToken, user.userId)
        .then(favs => setFavorites(Array.isArray(favs) ? favs : []))
        .catch(() => setErrorFav(t('common.errorLoading')))
        .finally(() => setLoadingFav(false));
      getRecentlyPlayedSongs(user.accessToken, user.userId)
        .then(rec => setRecent(Array.isArray(rec) ? rec : []))
        .catch(() => setErrorRecent(t('common.errorLoading')))
        .finally(() => setLoadingRecent(false));
    }
  }, [user, fetchSongs, t]);

  if (!user) return <div>{t('common.pleaseLogin')}</div>;

  const handleToggleFavorite = async (song: any) => {
    if (!user?.accessToken || !user.userId) return;
    if (song.UserData?.IsFavorite) {
      await unmarkSongFavorite(user.accessToken, user.userId, song.Id);
      setFavorites(favorites.filter((s) => s.Id !== song.Id));
    } else {
      await markSongFavorite(user.accessToken, user.userId, song.Id);
      setFavorites([...favorites, { ...song, UserData: { ...song.UserData, IsFavorite: true } }]);
    }
    // Optional: Songs-List updaten, falls UserData genutzt wird
  };

  return (
    <div className="py-5" style={{ background: '#232323', minHeight: '100vh' }}>
      <div className="container">
        {/* Favoriten */}
        <div className="mb-5">
          <h3 className="fw-bold mb-3" style={{ color: '#fff' }}>{t('common.favorites')}</h3>
          {loadingFav ? (
            <div role="status" aria-live="polite"><Spinner animation="border" variant="light" /></div>
          ) : errorFav ? (
            <div role="alert" className="alert alert-danger">{errorFav}</div>
          ) : (
            <Row className="g-4">
              {favorites.length === 0 && <div className="text-light">{t('common.noResults')}</div>}
              {favorites.map((song: any) => (
                <Col key={song.Id} xs={12} sm={6} md={4} lg={3} xl={2} className="d-flex align-items-stretch">
                  <Card className="song-card border-0 shadow-sm d-flex flex-column align-items-center justify-content-center position-relative group" style={{ cursor: 'pointer', height: 220, width: '100%', background: '#232a36', margin: '0 auto', overflow: 'visible', minWidth: 180, maxWidth: 220, minHeight: 220, maxHeight: 220 }}>
                    <div className="d-flex flex-column align-items-center justify-content-center w-100 h-100 position-relative">
                      <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 position-relative overflow-hidden" style={{ width: 80, height: 80, background: '#3f51b5', boxShadow: '0 0 0 8px #3f51b544' }}>
                        {song.ImageTags && song.ImageTags.Primary ? (
                          <img src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${song.Id}/Images/Primary?tag=${song.ImageTags.Primary}&quality=90&fillHeight=160`} alt={song.Name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', filter: 'brightness(0.95)' }} />
                        ) : (
                          <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                        )}
                        <Button
                          variant={song.UserData?.IsFavorite ? 'danger' : 'outline-light'}
                          className="position-absolute top-0 end-0 m-1 rounded-circle"
                          style={{ width: 36, height: 36, zIndex: 3, fontSize: 18, padding: 0 }}
                          onClick={e => { e.stopPropagation(); handleToggleFavorite(song); }}
                          aria-label={song.UserData?.IsFavorite ? t('common.removeFavorite') : t('common.addFavorite')}
                        >
                          {song.UserData?.IsFavorite ? '65' : '61'}
                        </Button>
                      </div>
                      <Card.Text className="fs-5 fw-semibold mb-0 text-center" style={{ wordBreak: 'break-word', color: '#fff', maxWidth: 200 }}>{song.Name}</Card.Text>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
        {/* Zuletzt gespielt */}
        <div className="mb-5">
          <h3 className="fw-bold mb-3" style={{ color: '#fff' }}>{t('common.recentlyPlayed')}</h3>
          {loadingRecent ? (
            <div role="status" aria-live="polite"><Spinner animation="border" variant="light" /></div>
          ) : errorRecent ? (
            <div role="alert" className="alert alert-danger">{errorRecent}</div>
          ) : (
            <Row className="g-4">
              {recent.length === 0 && <div className="text-light">{t('common.noResults')}</div>}
              {recent.map((song: any) => (
                <Col key={song.Id} xs={12} sm={6} md={4} lg={3} xl={2} className="d-flex align-items-stretch">
                  <Card className="song-card border-0 shadow-sm d-flex flex-column align-items-center justify-content-center position-relative group" style={{ cursor: 'pointer', height: 220, width: '100%', background: '#232a36', margin: '0 auto', overflow: 'visible', minWidth: 180, maxWidth: 220, minHeight: 220, maxHeight: 220 }}>
                    <div className="d-flex flex-column align-items-center justify-content-center w-100 h-100 position-relative">
                      <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 position-relative overflow-hidden" style={{ width: 80, height: 80, background: '#3f51b5', boxShadow: '0 0 0 8px #3f51b544' }}>
                        {song.ImageTags && song.ImageTags.Primary ? (
                          <img src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${song.Id}/Images/Primary?tag=${song.ImageTags.Primary}&quality=90&fillHeight=160`} alt={song.Name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', filter: 'brightness(0.95)' }} />
                        ) : (
                          <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                        )}
                      </div>
                      <Card.Text className="fs-5 fw-semibold mb-0 text-center" style={{ wordBreak: 'break-word', color: '#fff', maxWidth: 200 }}>{song.Name}</Card.Text>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between mb-4 gap-3">
          <h2 className="display-4 fw-bold mb-0" style={{ color: '#fff', letterSpacing: 1 }}>{t('playlist.songs')}</h2>
          <Form.Control
            type="search"
            placeholder={t('playlist.searchPlaceholder')}
            className="rounded-pill bg-dark text-light border-0 px-4"
            style={{ maxWidth: 320, fontSize: 18 }}
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoComplete="off"
          />
        </div>
        <Row className="g-4">
          {songs.filter((song: any) => song.Name?.toLowerCase().includes(search.toLowerCase())).map((song: any) => {
            const hasLyrics = song.HasLyrics !== false;
            return (
              <Col key={song.Id} xs={12} sm={6} md={4} lg={3} xl={2} className="d-flex align-items-stretch">
                <Card
                  className={`song-card border-0 shadow-sm d-flex flex-column align-items-center justify-content-center position-relative group ${selectedSong === song.Id ? 'active' : ''}`}
                  style={{ cursor: hasLyrics ? 'pointer' : 'not-allowed', opacity: hasLyrics ? 1 : 0.5, height: 220, width: '100%', background: '#232a36', margin: '0 auto', overflow: 'visible', minWidth: 180, maxWidth: 220, minHeight: 220, maxHeight: 220, pointerEvents: hasLyrics ? 'auto' : 'none' }}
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
                        <Button
                          variant="primary"
                          className="position-absolute top-50 start-50 translate-middle shadow-lg opacity-0 group-hover:opacity-100"
                          style={{ borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, transition: 'opacity 0.2s, transform 0.2s', zIndex: 2, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                          tabIndex={-1}
                          aria-label={t('playlist.songs') + ': ' + song.Name}
                          onClick={e => { e.stopPropagation(); addToQueue(song.Id); }}
                        >
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M9 8l7 4-7 4V8z" fill="#3f51b5"/></svg>
                        </Button>
                      )}
                    </div>
                    <Card.Text className="fs-5 fw-semibold mb-0 text-center" style={{ wordBreak: 'break-word', color: '#fff', maxWidth: 200 }}>{song.Name}</Card.Text>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
        <div className="mt-5">
          <h3 className="fw-bold mb-3" style={{ color: '#fff' }}>{t('playlist.songs')} {t('common.queue')}</h3>
          <ol style={{ color: '#fff' }}>
            {queue.map((id) => {
              const song = songs.find((s: any) => s.Id === id);
              return <li key={id}>{song ? song.Name : id}</li>;
            })}
          </ol>
          {queue.length > 0 && (
            <Button onClick={nextSong} variant="primary" className="mt-2 rounded-pill px-4">{t('common.nextSong')}</Button>
          )}
        </div>
        {(current || selectedSong) && (
          <div className="mt-5">
            <KaraokePlayer songId={current || selectedSong!} />
          </div>
        )}
      </div>
    </div>
  );
};
