import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/contexts/ReviewContext', () => ({
  useReviewContext: () => ({ createReview: vi.fn(), fetchReviewByBooking: vi.fn() }),
}));
vi.mock('../src/contexts/BookingContext', () => ({
  useBookingContext: () => ({ bookings: [], fetchBookings: vi.fn() }),
}));
vi.mock('../src/contexts/AuthContext', () => ({
  useAuth: () => ({ currentUser: { uid: 'u1' } }),
}));

import LeaveReviewModal from '../src/components/leaveReviewModal/LeaveReviewModal';

describe('LeaveReviewModal', () => {
  it('shows review UI when isOpen is true', () => {
    render(
      <LeaveReviewModal
        isOpen
        onClose={() => {}}
        sitter={{ id: 's1', name: 'Jane' }}
        requestId="req-1"
        plantId="plant-1"
      />
    );

    expect(screen.getByRole('heading', { name: /leave a review/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/your review/i)).toBeInTheDocument();
  });
});
