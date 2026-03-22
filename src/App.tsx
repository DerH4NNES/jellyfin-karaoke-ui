import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { LoginPage } from './pages/LoginPage';
import { useAuthStore } from './services/store';
import { Header } from './components/Header';
import { MainLayout } from './components/MainLayout';
import { ProfilePage } from './pages/ProfilePage';
import { PlaylistListPage } from './pages/PlaylistListPage';

const App: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  return (
    <BrowserRouter>
      <Header />
      <MainLayout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={user ? <PlaylistListPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/profile"
            element={user ? <ProfilePage /> : <Navigate to="/login" />}
          />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
};

export default App;
