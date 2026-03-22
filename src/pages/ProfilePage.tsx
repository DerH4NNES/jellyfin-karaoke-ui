import React from 'react';
import { useAuthStore } from '../services/store';

export const ProfilePage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  if (!user) return <div>Bitte einloggen.</div>;
  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 32, background: '#232323', borderRadius: 8 }}>
      <h2>Profil</h2>
      <div>User-ID: {user.userId}</div>
      <div>Token: {user.accessToken.slice(0, 8)}...</div>
    </div>
  );
};
