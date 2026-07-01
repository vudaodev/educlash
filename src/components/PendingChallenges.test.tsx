import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PendingChallenges } from './PendingChallenges';

const { mockUseChallenges } = vi.hoisted(() => ({
  mockUseChallenges: vi.fn(),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-123' } }),
}));

vi.mock('@/hooks/useChallenges', () => ({
  useChallenges: () => mockUseChallenges(),
  useAcceptChallenge: () => ({ mutate: vi.fn(), isPending: false }),
}));

function pendingChallenge() {
  return {
    id: 'ch-1',
    challenger_id: 'user-456',
    challenged_id: 'user-123',
    quiz_id: 'quiz-1',
    status: 'pending',
    created_at: '2026-02-20T10:00:00Z',
    expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    challenger: { id: 'user-456', username: 'alice', avatar_url: null, xp: 100 },
    challenged: { id: 'user-123', username: 'me', avatar_url: null, xp: 50 },
    quiz: {
      id: 'quiz-1',
      question_count: 10,
      time_limit_minutes: 5,
      mode: 'competitive',
      created_at: '2026-02-20T10:00:00Z',
    },
    quiz_attempts: [],
  };
}

function renderComponent() {
  return render(
    <MemoryRouter>
      <PendingChallenges />
    </MemoryRouter>
  );
}

describe('PendingChallenges', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders a list of pending challenges', () => {
    mockUseChallenges.mockReturnValue({
      data: [pendingChallenge()],
      isLoading: false,
    });

    renderComponent();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('shows empty state when no pending challenges', () => {
    mockUseChallenges.mockReturnValue({ data: [], isLoading: false });

    renderComponent();
    expect(screen.getByText(/no.*challenge/i)).toBeInTheDocument();
  });

  it('shows loading state', () => {
    mockUseChallenges.mockReturnValue({ data: undefined, isLoading: true });

    const { container } = renderComponent();
    expect(
      container.querySelector('[class*="animate-pulse"]')
    ).toBeInTheDocument();
  });
});
