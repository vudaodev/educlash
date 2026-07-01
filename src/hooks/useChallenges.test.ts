import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useChallenges, useSendChallenge, useAcceptChallenge } from './useChallenges';

const mockUser = { id: 'user-123' };
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: mockUser }),
}));

const { mockSelect, mockInsert, mockUpdate, mockRpc } = vi.hoisted(() => ({
  mockSelect: vi.fn(),
  mockInsert: vi.fn(),
  mockUpdate: vi.fn(),
  mockRpc: vi.fn(),
}));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: mockSelect,
      insert: mockInsert,
      update: mockUpdate,
    }),
    rpc: mockRpc,
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe('useChallenges', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches incoming challenges for the current user', async () => {
    const challenges = [
      {
        id: 'ch-1',
        challenger_id: 'user-456',
        challenged_id: 'user-123',
        quiz_id: 'quiz-1',
        status: 'pending',
        created_at: '2026-02-20T10:00:00Z',
        expires_at: '2026-02-21T10:00:00Z',
      },
    ];
    mockSelect.mockReturnValue({
      or: () => ({
        neq: () => ({
          order: () => Promise.resolve({ data: challenges, error: null }),
        }),
      }),
    });

    const { result } = renderHook(() => useChallenges(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBeDefined();
    expect(result.current.data!.length).toBeGreaterThan(0);
  });

  it('fetches outgoing challenges sent by the current user', async () => {
    const challenges = [
      {
        id: 'ch-2',
        challenger_id: 'user-123',
        challenged_id: 'user-789',
        quiz_id: 'quiz-2',
        status: 'pending',
        created_at: '2026-02-20T10:00:00Z',
        expires_at: '2026-02-21T10:00:00Z',
      },
    ];
    mockSelect.mockReturnValue({
      or: () => ({
        neq: () => ({
          order: () => Promise.resolve({ data: challenges, error: null }),
        }),
      }),
    });

    const { result } = renderHook(() => useChallenges(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBeDefined();
  });

  it('excludes expired challenges via the status filter', async () => {
    // Expired challenges are filtered server-side with .neq('status', 'expired').
    const neqSpy = vi.fn().mockReturnValue({
      order: () => Promise.resolve({ data: [], error: null }),
    });
    mockSelect.mockReturnValue({
      or: () => ({ neq: neqSpy }),
    });

    const { result } = renderHook(() => useChallenges(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(neqSpy).toHaveBeenCalledWith('status', 'expired');
  });

  it('handles supabase error', async () => {
    mockSelect.mockReturnValue({
      or: () => ({
        neq: () => ({
          order: () =>
            Promise.resolve({ data: null, error: { message: 'DB error' } }),
        }),
      }),
    });

    const { result } = renderHook(() => useChallenges(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useSendChallenge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends a challenge via mutation', async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: () =>
          Promise.resolve({
            data: {
              id: 'ch-new',
              challenger_id: 'user-123',
              challenged_id: 'user-456',
              quiz_id: 'quiz-1',
              status: 'pending',
              created_at: '2026-02-21T00:00:00Z',
              expires_at: '2026-02-22T00:00:00Z',
            },
            error: null,
          }),
      }),
    });

    const { result } = renderHook(() => useSendChallenge(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      quizId: 'quiz-1',
      challengedId: 'user-456',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(mockInsert).toHaveBeenCalled();
  });

  it('surfaces an error when the insert fails', async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: () =>
          Promise.resolve({ data: null, error: { message: 'insert failed' } }),
      }),
    });

    const { result } = renderHook(() => useSendChallenge(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ quizId: 'quiz-1', challengedId: 'user-456' });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});

describe('useAcceptChallenge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('accepts a pending challenge via mutation', async () => {
    mockUpdate.mockReturnValue({
      eq: () => ({
        select: () => ({
          single: () =>
            Promise.resolve({
              data: {
                id: 'ch-1',
                status: 'accepted',
              },
              error: null,
            }),
        }),
      }),
    });

    const { result } = renderHook(() => useAcceptChallenge(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ challengeId: 'ch-1' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
