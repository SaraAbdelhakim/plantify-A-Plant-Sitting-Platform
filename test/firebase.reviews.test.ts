import { describe, it, expect, vi, beforeEach } from 'vitest';

// ---- Hoisted Firestore mocks (must exist before vi.mock runs)
const {
  __collRef,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} = vi.hoisted(() => {
  const collRef = { __type: 'collection(reviews)' };
  return {
    __collRef: collRef,
    addDoc: vi.fn(),
    getDocs: vi.fn(),
    query: vi.fn((...args: any[]) => ({ __type: 'query', args })),
    where: vi.fn((...args: any[]) => ({ __type: 'where', args })),
    serverTimestamp: vi.fn(() => '__SERVER_TS__'),
  };
});

// mock firebase config/db (value itself is irrelevant for unit tests)
vi.mock('../src/config/firebase', () => ({ db: {} }));

// mock Firestore API used by reviews.js
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => __collRef),
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
}));

// import AFTER mocks
import {
  addReview,
  getReviewsByUser,
  getReviewsByReviewer,
  getReviewByBooking,
} from '../src/firebase/reviews';

beforeEach(() => vi.clearAllMocks());

describe('firebase/reviews', () => {
  it('addReview: writes review with createdAt and returns {id, ...reviewData}', async () => {
    addDoc.mockResolvedValue({ id: 'RV-1' });

    const reviewData = {
      reviewedUserId: 's1',
      reviewerId: 'u1',
      bookingId: 'B-10',
      rating: 5,
      comment: 'Great!',
    };

    const res = await addReview(reviewData);

    // Firestore payload should include createdAt timestamp
    expect(addDoc).toHaveBeenCalledTimes(1);
    const payload = addDoc.mock.calls[0][1];
    expect(payload).toEqual(
      expect.objectContaining({
        ...reviewData,
        createdAt: '__SERVER_TS__',
      }),
    );

    // Function returns { id, ...reviewData } (no createdAt in return)
    expect(res).toEqual({ id: 'RV-1', ...reviewData });
  });

  it('getReviewsByUser: queries by reviewedUserId and maps docs', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [
        row('a', { reviewedUserId: 's1', rating: 4 }),
        row('b', { reviewedUserId: 's1', rating: 5 }),
      ],
    });

    const list = await getReviewsByUser('s1');

    // ensure proper filter used
    expect(where).toHaveBeenCalledWith('reviewedUserId', '==', 's1');
    expect(list).toEqual([
      { id: 'a', reviewedUserId: 's1', rating: 4 },
      { id: 'b', reviewedUserId: 's1', rating: 5 },
    ]);
  });

  it('getReviewsByReviewer: queries by reviewerId and maps docs', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [row('x', { reviewerId: 'u1', rating: 3 })],
    });

    const list = await getReviewsByReviewer('u1');

    expect(where).toHaveBeenCalledWith('reviewerId', '==', 'u1');
    expect(list).toEqual([{ id: 'x', reviewerId: 'u1', rating: 3 }]);
  });

  it('getReviewByBooking: returns null if none, else first matching doc', async () => {
    // none
    getDocs.mockResolvedValueOnce({ docs: [], empty: true });
    const none = await getReviewByBooking('B-7');
    expect(where).toHaveBeenCalledWith('bookingId', '==', 'B-7');
    expect(none).toBeNull();

    // one+ (return the first)
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValueOnce({
      docs: [row('r1', { bookingId: 'B-7', rating: 5 }), row('r2', { bookingId: 'B-7', rating: 4 })],
      empty: false,
    });

    const one = await getReviewByBooking('B-7');
    expect(one).toEqual({ id: 'r1', bookingId: 'B-7', rating: 5 });
  });
});
