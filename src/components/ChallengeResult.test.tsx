import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ChallengeResult } from './ChallengeResult';

const baseProps = {
  winnerId: 'user-123',
  currentUserId: 'user-123',
  myScore: 80,
  opponentScore: 60,
  myTime: 120,
  opponentTime: 150,
  opponentName: 'bob',
  xpEarned: 25,
};

function renderResult(props = baseProps) {
  return render(
    <MemoryRouter>
      <ChallengeResult {...props} />
    </MemoryRouter>
  );
}

describe('ChallengeResult', () => {
  it('displays both players scores', () => {
    renderResult();
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('shows the winner banner for the current user', () => {
    renderResult();
    expect(screen.getByText(/you won/i)).toBeInTheDocument();
  });

  it('shows a losing banner when the opponent won', () => {
    renderResult({ ...baseProps, winnerId: 'user-456' });
    expect(screen.getByText(/you lost/i)).toBeInTheDocument();
  });

  it('shows XP earned', () => {
    renderResult();
    expect(screen.getByText(/\+25 XP/i)).toBeInTheDocument();
  });

  it('shows a back-to-play CTA', () => {
    renderResult();
    expect(
      screen.getByRole('button', { name: /back to play/i })
    ).toBeInTheDocument();
  });
});
