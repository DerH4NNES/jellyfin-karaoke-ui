import { render, screen } from '@testing-library/react';
import { SongListPage } from './SongListPage';
import { useSongStore, useAuthStore } from '../services/store';

jest.mock('../services/store');

const mockSongs = [
  { Id: '1', Name: 'Song 1' },
  { Id: '2', Name: 'Song 2' },
];

(useSongStore as jest.Mock).mockReturnValue({
  songs: mockSongs,
  fetchSongs: jest.fn(),
});
(useAuthStore as jest.Mock).mockReturnValue({ user: { accessToken: 'token', userId: 'u1' } });

describe('SongListPage', () => {
  it('zeigt Songs an', () => {
    render(<SongListPage />);
    expect(screen.getByText('Song 1')).toBeInTheDocument();
    expect(screen.getByText('Song 2')).toBeInTheDocument();
  });
});
