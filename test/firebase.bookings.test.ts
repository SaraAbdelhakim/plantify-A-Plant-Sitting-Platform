import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Hoisted Firestore mocks (exist before vi.mock executes)
const {
  __collRef,
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
} = vi.hoisted(() => {
  const calls: any[] = [];
  const collRef = { __type: 'collection(bookings)' };
  const addDoc = vi.fn();
  const getDocs = vi.fn();
  const getDoc = vi.fn();
  const doc = vi.fn((db: any, col: string, id: string) => ({ __type: `doc(${col}/${id})`, id }));
  const query = vi.fn((...args: any[]) => ({ __type: 'query', args }));
  const where = vi.fn((...args: any[]) => ({ __type: 'where', args }));
  const orderBy = vi.fn((...args: any[]) => ({ __type: 'orderBy', args }));
  const serverTimestamp = vi.fn(() => '__SERVER_TS__');
  const deleteDoc = vi.fn();

  return {
    __collRef: collRef,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    orderBy,
    serverTimestamp,
    deleteDoc,
  };
});

// Mock config/firebase to supply db (the value doesn’t matter here)
vi.mock('../src/config/firebase', () => ({ db: {} }));

// Mock Firestore core API
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(() => __collRef),
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
}));

import {
  createBooking,
  getAllBookings,
  getUserBookings,
  getBookingById,
  deleteBookingById,
} from '../src/firebase/bookings';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('firebase/bookings', () => {
  it('createBooking: writes booking, default status=pending and sets createdAt', async () => {
    addDoc.mockResolvedValue({ id: 'B-1' });

    const id = await createBooking({ ownerId: 'o1', sitterId: 's1' });

    expect(addDoc).toHaveBeenCalledTimes(1);
    const payload = addDoc.mock.calls[0][1];
    expect(payload).toEqual(
      expect.objectContaining({
        ownerId: 'o1',
        sitterId: 's1',
        status: 'pending',
        createdAt: '__SERVER_TS__',
      }),
    );
    expect(id).toBe('B-1');
  });

  it('getAllBookings: maps docs with id and data()', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [row('a', { x: 1 }), row('b', { x: 2 })],
    });

    const list = await getAllBookings();
    expect(query).toHaveBeenCalled();
    expect(orderBy).toHaveBeenCalledWith('createdAt', 'desc');
    expect(list).toEqual([{ id: 'a', x: 1 }, { id: 'b', x: 2 }]);
  });

  it('getUserBookings: filters where owner or sitter matches userId', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [
        row('1', { ownerId: 'u1', sitterId: 'u2' }),
        row('2', { ownerId: 'u3', sitterId: 'u1' }),
        row('3', { ownerId: 'u3', sitterId: 'u4' }),
      ],
    });

    const mine = await getUserBookings('u1');
    // should include 1 (owner u1) and 2 (sitter u1)
    expect(mine.map(b => b.id)).toEqual(['1', '2']);
  });

  it('getBookingById: returns null when doc does not exist', async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    const res = await getBookingById('not-there');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'bookings', 'not-there');
    expect(res).toBeNull();
  });

  it('getBookingById: returns mapped doc when exists', async () => {
    getDoc.mockResolvedValue({
      exists: () => true,
      id: 'B-5',
      data: () => ({ ownerId: 'o1' }),
    });
    const res = await getBookingById('B-5');
    expect(res).toEqual({ id: 'B-5', ownerId: 'o1' });
  });

  it('deleteBookingById: calls deleteDoc with the right ref', async () => {
    await deleteBookingById('B-9');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'bookings', 'B-9');
    expect(deleteDoc).toHaveBeenCalledWith(expect.objectContaining({ __type: 'doc(bookings/B-9)' }));
  });
});
