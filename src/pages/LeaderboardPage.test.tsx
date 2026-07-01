import { render, screen } from '@testing-library/react';
import LeaderboardPage from './LeaderboardPage';

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-123' } }),
}));

vi.mock('@/hooks/useLeaderboard', () => ({
  useLeaderboard: () => ({ data: [], isLoading: false }),
  useHeadToHead: () => ({ data: {} }),
}));

describe('LeaderboardPage', () => {
  it('renders heading', () => {
    render(<LeaderboardPage />);
    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
  });
});
