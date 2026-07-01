import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ChallengeCard } from './ChallengeCard';
import type { Challenge } from '@/hooks/useChallenges';

const CURRENT_USER = 'user-123';

const mockChallenge: Challenge = {
  id: 'ch-1',
  challenger_id: 'user-456',
  challenged_id: CURRENT_USER,
  quiz_id: 'quiz-1',
  status: 'pending',
  created_at: '2026-02-20T10:00:00Z',
  // Future expiry so the card shows a live "time left" label.
  expires_at: new Date(Date.now() + 3_600_000).toISOString(),
  challenger: { id: 'user-456', username: 'alice', avatar_url: null, xp: 100 },
  challenged: { id: CURRENT_USER, username: 'me', avatar_url: null, xp: 50 },
  quiz: {
    id: 'quiz-1',
    question_count: 10,
    time_limit_minutes: 5,
    mode: 'competitive',
    created_at: '2026-02-20T10:00:00Z',
  },
  quiz_attempts: [],
};

function renderCard(onAccept = vi.fn()) {
  render(
    <MemoryRouter>
      <ChallengeCard
        challenge={mockChallenge}
        currentUserId={CURRENT_USER}
        onAccept={onAccept}
      />
    </MemoryRouter>
  );
  return { onAccept };
}

describe('ChallengeCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the opponent name', () => {
    renderCard();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('shows quiz info', () => {
    renderCard();
    expect(screen.getByText(/10 questions/i)).toBeInTheDocument();
    expect(screen.getByText(/5m/i)).toBeInTheDocument();
  });

  it('shows time remaining until the challenge expires', () => {
    renderCard();
    expect(screen.getByText(/left/i)).toBeInTheDocument();
  });

  it('renders an accept button', () => {
    renderCard();
    expect(screen.getByRole('button', { name: /accept/i })).toBeInTheDocument();
  });

  it('calls onAccept with challenge id when accept is clicked', async () => {
    const user = userEvent.setup();
    const { onAccept } = renderCard();
    await user.click(screen.getByRole('button', { name: /accept/i }));
    expect(onAccept).toHaveBeenCalledWith('ch-1');
  });
});
