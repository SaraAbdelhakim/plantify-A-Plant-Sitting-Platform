import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/firebase/reviews', () => ({
  addReview: vi.fn().mockResolvedValue({ id: 'r1' }),
  getReviewsByUser: vi.fn(),
  getReviewsByReviewer: vi.fn(),
  getReviewByBooking: vi.fn(),
}));
vi.mock('../src/firebase/bookings', () => ({
  getUserBookings: vi.fn(),
}));
vi.mock('../src/firebase/users', () => ({
  updateUserStats: vi.fn(),
}));

import { getReviewsByUser } from '../src/firebase/reviews';
import { getUserBookings } from '../src/firebase/bookings';
import { updateUserStats } from '../src/firebase/users';
import { ReviewProvider, useReviewContext } from '../src/contexts/ReviewContext';

describe('ReviewContext: updateReviewedUserStats', () => {
  it('recalculates 2-decimal average and booking counts', async () => {
    (getReviewsByUser as any).mockResolvedValue([{ rating: 5 }, { rating: 4 }]); // 4.50
    (getUserBookings as any).mockResolvedValue([
      { status: 'accepted' },    
      { status: 'in-progress' }, 
      { status: 'completed' },
    ]);

    const wrapper = ({ children }: any) => <ReviewProvider>{children}</ReviewProvider>;
    const { result } = renderHook(() => useReviewContext(), { wrapper });

    await act(async () => {
      await result.current.updateReviewedUserStats('sitter-123');
    });

    expect(updateUserStats).toHaveBeenCalledWith('sitter-123', {
      activeBookings: 2,
      plantsSat: 1,
      totalReviews: 2,
      averageRating: '4.50',
    });
  });
});
