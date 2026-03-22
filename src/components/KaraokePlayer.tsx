import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Button, ProgressBar, Spinner } from 'react-bootstrap';
import { getSongStreamUrl, fetchLyrics } from '../services/jellyfin';
import { useAuthStore } from '../services/store';

interface KaraokePlayerProps {
  songId: string;
}

export const KaraokePlayer: React.FC<KaraokePlayerProps> = ({ songId }) => {
    const handleRestart = () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
      }
    };
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [lyrics, setLyrics] = useState<string>('');
  const [structuredLyrics, setStructuredLyrics] = useState<any>(null);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [errorLyrics, setErrorLyrics] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentLyricIdx, setCurrentLyricIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!user) return;
    setLoadingLyrics(true);
    setErrorLyrics(null);
    getSongStreamUrl(songId, user.accessToken);
    fetchLyrics(songId, user.accessToken)
      .then((result) => {
        if (typeof result === 'string') {
          setLyrics(result || '');
          setStructuredLyrics(null);
        } else if (result && Array.isArray(result.Lyrics)) {
          setStructuredLyrics(result.Lyrics);
          setLyrics('');
        } else {
          setLyrics('');
          setStructuredLyrics(null);
        }
      })
      .catch(() => {
        setErrorLyrics(t('common.errorLoading'));
        setLyrics('');
        setStructuredLyrics(null);
      })
      .finally(() => setLoadingLyrics(false));
  }, [songId, user, t]);

  const handlePlay = () => {
    audioRef.current?.play();
    setIsPlaying(true);
  };
  const handlePause = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const cur = audioRef.current.currentTime;
      setProgress(cur);
      // Update currentLyricIdx if structuredLyrics exist
      if (structuredLyrics && Array.isArray(structuredLyrics)) {
        // Finde das letzte Lyric, dessen Startzeit <= aktuelle Zeit ist
        // 6_200_000 entspricht 6,2 Sekunden → durch 1_000_000 teilen
        const idx = structuredLyrics.findLastIndex((line: any) => (line.Start / 10_000_000) <= cur);
        setCurrentLyricIdx(idx === -1 ? 0 : idx);
      }
    }
  };
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };
  // handleTimeUpdate wird nicht verwendet
  // handleLoadedMetadata wird im Audio-Element verwendet
  const handleFullscreen = () => {
    setFullscreen((f) => !f);
    setTimeout(() => {
      const el = document.getElementById('karaoke-player-card');
      if (el) {
        if (!fullscreen) {
          el.requestFullscreen?.();
        } else {
          document.exitFullscreen?.();
        }
      }
    }, 100);
  };
  return (
    <Card id="karaoke-player-card" className="karaoke-player-card mx-auto mt-4 shadow-lg border-0" style={{ maxWidth: 900, background: '#181c24', color: '#fff', borderRadius: 32, minHeight: 340, position: 'relative' }}>
      <Card.Body className="d-flex flex-column align-items-center justify-content-center p-5">
        <audio
          ref={audioRef}
          src={user ? getSongStreamUrl(songId, user.accessToken) : undefined}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          style={{ display: 'none' }}
        />
        <div className="w-100 d-flex align-items-center gap-3 mb-4">
          <Button variant="outline-light" className="rounded-circle me-2" style={{ width: 44, height: 44 }} onClick={handleRestart} aria-label={t('player.restart')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 5V2L7 7l5 5V8c3.31 0 6 2.69 6 6 0 3.31-2.69 6-6 6s-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" fill="#3f51b5"/></svg>
          </Button>
          <Button variant="light" className="rounded-circle p-0 d-flex align-items-center justify-content-center" style={{ width: 54, height: 54 }} onClick={isPlaying ? handlePause : handlePlay} aria-label={isPlaying ? t('player.pause') : t('player.play')}>
            {isPlaying ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><rect x="6" y="5" width="4" height="14" rx="2" fill="#3f51b5"/><rect x="14" y="5" width="4" height="14" rx="2" fill="#3f51b5"/></svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#3f51b5"/><path d="M9 8l7 4-7 4V8z" fill="#fff"/></svg>
            )}
          </Button>
          <div className="ms-3" style={{ minWidth: 80, color: '#bfc8e6', fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(progress)} / {formatTime(duration)}
          </div>
          <Button variant="outline-light" className="rounded-circle ms-auto" style={{ width: 44, height: 44 }} onClick={handleFullscreen} aria-label={t('player.fullscreen')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="2" stroke="#3f51b5" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="2" stroke="#3f51b5" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="2" stroke="#3f51b5" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="2" stroke="#3f51b5" strokeWidth="2"/></svg>
          </Button>
        </div>
        <ProgressBar now={duration ? (progress / duration) * 100 : 0} className="w-100 mb-4" style={{ height: 8, background: '#232a36' }} variant="primary" />
        <div className="w-100 text-center mt-4">
          {loadingLyrics ? (
            <div role="status" aria-live="polite" className="my-4"><Spinner animation="border" variant="light" /></div>
          ) : errorLyrics ? (
            <div role="alert" className="alert alert-danger my-4">{errorLyrics}</div>
          ) : structuredLyrics ? (
            <KaraokeLyricsView
              lyrics={structuredLyrics}
              currentIdx={currentLyricIdx}
              linesToShow={7}
            />
          ) : (
            <div className="display-4 fw-bold mb-3" style={{ color: '#fff', fontSize: 44, letterSpacing: 1, lineHeight: 1.2, textShadow: '0 2px 12px #3f51b5aa' }}>
              {lyrics || t('player.noLyrics')}
            </div>
          )}
        {/* ...existing code... */}
      </div>
    </Card.Body>
  </Card>
  );
};

// --- KaraokeLyricsView: Shows 7 lines, highlights current, others secondary ---
interface KaraokeLyricsViewProps {
  lyrics: any[];
  currentIdx: number;
  linesToShow?: number;
}

const KaraokeLyricsView: React.FC<KaraokeLyricsViewProps> = ({ lyrics, currentIdx, linesToShow = 7 }) => {
  const half = Math.floor(linesToShow / 2);
  let start = 0;
  let end = linesToShow;
  // Wenn wir in der Mitte oder weiter sind, zentriere die aktuelle Zeile
  if (currentIdx > half) {
    start = currentIdx - half;
    end = start + linesToShow;
  }
  if (end > lyrics.length) {
    end = lyrics.length;
    start = Math.max(0, end - linesToShow);
  }
  const visible = lyrics.slice(start, end);
  // Padding oben/unten, falls am Anfang/Ende
  const padTop = Math.max(0, linesToShow - visible.length - Math.max(0, lyrics.length - end));
  const padBot = Math.max(0, linesToShow - visible.length - Math.max(0, start));
  return (
    <div className="karaoke-lyrics mb-3" style={{ minHeight: 320, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontSize: 36, letterSpacing: 1, lineHeight: 1.2, textShadow: '0 2px 12px #3f51b5aa', whiteSpace: 'pre-line' }}>
      {Array.from({ length: padTop }).map((_, i) => (
        <div key={'pad-top-' + i} style={{ opacity: 0.3, minHeight: 36 }}>&nbsp;</div>
      ))}
      {visible.map((line, idx) => {
        const realIdx = start + idx;
        const isCurrent = realIdx === currentIdx;
        return (
          <div
            key={realIdx}
            style={{
              fontWeight: isCurrent ? 800 : 400,
              color: isCurrent ? '#fff' : '#bfc8e6',
              fontSize: isCurrent ? 44 : 32,
              opacity: isCurrent ? 1 : 0.7,
              margin: '4px 0',
              transition: 'all 0.2s',
              minHeight: 36,
            }}
            aria-current={isCurrent ? 'true' : undefined}
          >
            {line.Text}
          </div>
        );
      })}
      {Array.from({ length: padBot }).map((_, i) => (
        <div key={'pad-bot-' + i} style={{ opacity: 0.3, minHeight: 36 }}>&nbsp;</div>
      ))}
    </div>
  );
};

function formatTime(sec: number) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
