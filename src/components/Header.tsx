
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../services/store';
import { searchItems } from '../services/jellyfin';
import { Navbar, Container, Nav, Button, Form, InputGroup, Spinner } from 'react-bootstrap';

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s: any) => s.user);
  const logout = useAuthStore((s: any) => s.logout);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // Dummy-Avatar (Initialen)
  const avatar = user ? user.Name?.slice(0, 2).toUpperCase() : '';
  // Suche Songs erst ab 3 Zeichen, immer nur ein Request gleichzeitig, ignoriere alte Antworten
  const searchRequestId = useRef(0);
  useEffect(() => {
    if (!user || search.trim().length < 3) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    const currentId = ++searchRequestId.current;
    searchItems(user.accessToken, search.trim()).then((items) => {
      if (searchRequestId.current === currentId) {
        setResults(items);
        setShowDropdown(true);
      }
    }).finally(() => {
      if (searchRequestId.current === currentId) setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, user]);

  // Dropdown schließen bei Klick außerhalb
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    if (showDropdown) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showDropdown]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="md" className="shadow sticky-top px-2" style={{ minHeight: 72, zIndex: 100 }}>
      <Container fluid className="px-4">
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-3 fw-bold" style={{ fontSize: 32, color: '#fff', letterSpacing: 1 }}>
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#3f51b5"/><path d="M7 17V7l10 5-10 5z" fill="#fff"/></svg>
          <span style={{ fontWeight: 800 }}>{t('header.brand')}</span>
        </Navbar.Brand>
        <div style={{ position: 'relative', flex: 1, maxWidth: 420 }} className="d-none d-md-flex mx-auto">
          <Form onSubmit={e => { e.preventDefault(); setShowDropdown(true); }} style={{ width: '100%' }}>
            <InputGroup>
              <Form.Control
                type="search"
                placeholder={t('header.searchPlaceholder')}
                className="rounded-pill bg-dark text-light border-0 px-4"
                style={{ fontSize: 18 }}
                value={search}
                onChange={e => setSearch(e.target.value)}
                onFocus={() => search && setShowDropdown(true)}
                autoComplete="off"
              />
              <Button variant="primary" className="rounded-pill px-4" type="submit">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" stroke="#fff" strokeWidth="2"/><path d="M20 20l-3-3" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
              </Button>
            </InputGroup>
          </Form>
          {showDropdown && (search.trim() || loading) && (
            <div ref={dropdownRef} style={{ position: 'absolute', top: 48, left: 0, right: 0, background: '#232a36', borderRadius: 16, boxShadow: '0 8px 32px #0008', zIndex: 200, maxHeight: 420, overflowY: 'auto', padding: 0 }}>
              {loading ? (
                <div role="status" aria-live="polite" className="text-center py-3 text-light"><Spinner animation="border" variant="light" /></div>
              ) : results.length === 0 ? (
                <div className="text-center py-3 text-light">{t('common.noResults')}</div>
              ) : (
                results.map((item, idx) => {
                  const artist = item._type === 'song'
                    ? (item.Artists && item.Artists.length > 0 ? item.Artists[0] : (item.AlbumArtist || item.AlbumArtists?.[0] || ''))
                    : '';
                  const hasLyrics = item._type !== 'song' || item.HasLyrics !== false;
                  return (
                    <div
                      key={item.Id + '-' + item._type}
                      className="d-flex align-items-center gap-3 px-4 py-2 search-result-row"
                      style={{
                        cursor: item._type === 'song' ? (hasLyrics ? 'pointer' : 'not-allowed') : 'pointer',
                        borderBottom: idx < results.length - 1 ? '1px solid #333' : 'none',
                        color: '#fff',
                        opacity: item._type === 'song' && !hasLyrics ? 0.5 : 1,
                        pointerEvents: item._type === 'song' && !hasLyrics ? 'none' : 'auto',
                        transition: 'background 0.2s'
                      }}
                      onClick={() => {
                        if (item._type === 'song' && !hasLyrics) return;
                        setShowDropdown(false);
                        setSearch('');
                        if (item._type === 'song') {
                          navigate('/');
                          setTimeout(() => {
                            window.dispatchEvent(new CustomEvent('select-song', { detail: { songId: item.Id, songData: item } }));
                          }, 100);
                        }
                      }}
                      onMouseDown={e => e.preventDefault()}
                    >
                      {item.ImageTags && item.ImageTags.Primary ? (
                        <img src={`${import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096'}/Items/${item.Id}/Images/Primary?tag=${item.ImageTags.Primary}&quality=60&fillHeight=48`} alt={item.Name} style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 8, background: '#181c24' }} />
                      ) : (
                        <div style={{ width: 38, height: 38, borderRadius: 8, background: '#181c24', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#3f51b5"/><path d="M7 17V7l10 5-10 5z" fill="#fff"/></svg>
                        </div>
                      )}
                      <div className="flex-grow-1 d-flex align-items-center gap-2">
                        <div className="fw-bold" style={{ fontSize: 17 }}>{item.Name}</div>
                        <span className={`badge rounded-pill ms-1 ${item._type === 'playlist' ? 'bg-primary' : 'bg-secondary'}`} style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, minWidth: 56, textAlign: 'center' }}>
                          {item._type === 'playlist' ? t('header.playlist') : t('header.song')}
                        </span>
                        {item._type === 'song' && !hasLyrics && (
                          <span className="badge bg-secondary ms-2" style={{ fontSize: 12, fontWeight: 600 }}>{t('player.noLyrics')}</span>
                        )}
                      </div>
                      <div className="text-secondary ms-2" style={{ fontSize: 13, minWidth: 80, textAlign: 'right' }}>
                        {item._type === 'song' && artist ? artist : item._type === 'playlist' ? '' : ''}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
        <Nav className="ms-auto align-items-center gap-3">
          {user ? (
            <>
              <Nav.Link as={Link} to="/profile" className="fw-semibold text-light fs-5">{t('header.profile')}</Nav.Link>
              <div className="d-flex align-items-center gap-2">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: 44, height: 44, fontSize: 20 }}>{avatar}</div>
                <Button variant="outline-light" size="sm" onClick={handleLogout} className="px-4 rounded-pill ms-2">{t('header.logout')}</Button>
              </div>
            </>
          ) : (
            <Nav.Link as={Link} to="/login" className="fw-semibold text-primary fs-5">{t('header.login')}</Nav.Link>
          )}
        </Nav>
      </Container>
    </Navbar>
  );
};
