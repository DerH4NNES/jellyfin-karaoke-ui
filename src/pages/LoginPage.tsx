
export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError('Login fehlgeschlagen');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2eafc 100%)' }}>
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Card style={{ minWidth: 370, background: 'rgba(255,255,255,0.92)', borderRadius: 18, boxShadow: '0 8px 32px rgba(60,60,120,0.12)' }}>
          <Card.Body>
            <div className="text-center mb-3">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#3f51b5"/><path d="M7 17V7l10 5-10 5z" fill="#fff"/></svg>
            </div>
            <Card.Title className="mb-4 text-center fw-bold" style={{ fontSize: 26 }}>Jellyfin Karaoke Login</Card.Title>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="username">
                <Form.Label>Benutzername</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Benutzername"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  size="lg"
                  autoFocus
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="password">
                <Form.Label>Passwort</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Passwort"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  size="lg"
                />
              </Form.Group>
              {error && <Alert variant="danger">{error}</Alert>}
              <Button variant="primary" type="submit" className="w-100 py-2 fs-5 rounded-3 mt-2 shadow-sm">Login</Button>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

import React, { useState } from 'react';
import { useAuthStore } from '../services/store';
import { useNavigate } from 'react-router-dom';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
