import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PlayPage from './PlayPage';

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-123' } }),
}));

vi.mock('@/hooks/useChallenges', () => ({
  useUserSearch: () => ({ data: undefined, isLoading: false }),
}));

vi.mock('@/hooks/useFriends', () => ({
  useFriends: () => ({ data: [] }),
  useSendFriendRequest: () => ({ mutate: vi.fn(), isPending: false }),
}));

// Heavy children render their own dialogs/queries; stub them for this smoke test.
vi.mock('@/components/UploadMaterialModal', () => ({ UploadMaterialModal: () => null }));
vi.mock('@/components/CreateQuizModal', () => ({ CreateQuizModal: () => null }));
vi.mock('@/components/SendChallengeFlow', () => ({ SendChallengeFlow: () => null }));
vi.mock('@/components/PendingChallenges', () => ({ PendingChallenges: () => null }));
vi.mock('@/components/FolderView', () => ({ FolderView: () => null }));

describe('PlayPage', () => {
  it('renders the challenge and search entry points', () => {
    render(
      <MemoryRouter>
        <PlayPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Challenge a Friend')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search users/i)).toBeInTheDocument();
  });
});
