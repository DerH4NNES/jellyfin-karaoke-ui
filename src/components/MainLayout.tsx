import React from 'react';
import { Container, Card } from 'react-bootstrap';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #181c24 0%, #232a36 100%)', color: '#f3f6fa' }}>
    <Container className="py-4">
      <Card className="shadow-lg border-0 rounded-4" style={{ minHeight: '80vh', background: 'rgba(30,34,44,0.98)', color: '#f3f6fa' }}>
        <Card.Body>{children}</Card.Body>
      </Card>
    </Container>
    <style>{`
      body { background: #181c24 !important; }
      .playlist-cover { background: #232a36; border-radius: 1.2rem; box-shadow: 0 4px 24px #0002; }
      .playlist-card:hover, .song-card:hover { box-shadow: 0 8px 32px #3f51b5aa; transform: scale(1.04); z-index: 2; }
      .playlist-card, .song-card { background: #232a36; color: #f3f6fa; border-radius: 1.2rem; transition: box-shadow 0.2s, transform 0.2s; }
      .playlist-card.active, .song-card.active, .song-card.bg-primary { background: linear-gradient(135deg, #3f51b5 0%, #232a36 100%) !important; color: #fff !important; }
      .scroll-x { overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; }
      .scroll-x::-webkit-scrollbar { height: 8px; background: #232a36; }
      .scroll-x::-webkit-scrollbar-thumb { background: #3f51b5; border-radius: 4px; }
    `}</style>
  </div>
);
