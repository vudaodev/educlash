import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SendChallengeFlow } from './SendChallengeFlow';

const { mockUserSearch, mockSend } = vi.hoisted(() => ({
  mockUserSearch: vi.fn(),
  mockSend: vi.fn(),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-123' } }),
}));

vi.mock('@/hooks/useChallenges', () => ({
  useUserSearch: () => mockUserSearch(),
  useSendChallenge: () => ({
    mutate: mockSend,
    isPending: false,
    isSuccess: false,
  }),
}));

vi.mock('@/hooks/useMaterials', () => ({
  useMaterials: () => ({
    data: [{ id: 'mat-1', title: 'Lecture 1' }],
    isLoading: false,
  }),
}));

function renderFlow() {
  const onOpenChange = vi.fn();
  render(<SendChallengeFlow open onOpenChange={onOpenChange} />);
  return { onOpenChange };
}

describe('SendChallengeFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserSearch.mockReturnValue({ data: undefined, isLoading: false });
  });

  it('renders a search input for finding players', () => {
    renderFlow();
    expect(
      screen.getByPlaceholderText(/search by username/i)
    ).toBeInTheDocument();
  });

  it('shows matching users from the search', () => {
    mockUserSearch.mockReturnValue({
      data: [{ id: 'user-456', username: 'alice', avatar_url: null, xp: 100 }],
      isLoading: false,
    });

    renderFlow();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('advances to material selection after picking a user', async () => {
    const user = userEvent.setup();
    mockUserSearch.mockReturnValue({
      data: [{ id: 'user-456', username: 'alice', avatar_url: null, xp: 100 }],
      isLoading: false,
    });

    renderFlow();
    await user.click(screen.getByText('alice'));

    expect(screen.getByText('Lecture 1')).toBeInTheDocument();
  });
});
