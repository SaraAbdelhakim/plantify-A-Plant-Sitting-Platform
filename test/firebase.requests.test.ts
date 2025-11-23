import { describe, it, expect, vi, beforeEach } from 'vitest';

// Hoisted Firestore mocks so they exist before vi.mock runs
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
  const collRef = { __type: 'collection(requests)' };
  return {
    __collRef: collRef,
    addDoc: vi.fn(),
    getDocs: vi.fn(),
    getDoc: vi.fn(),
    doc: vi.fn((db: any, col: string, id: string) => ({ __type: `doc(${col}/${id})`, id })),
    query: vi.fn((...args: any[]) => ({ __type: 'query', args })),
    where: vi.fn((...args: any[]) => ({ __type: 'where', args })),
    orderBy: vi.fn((...args: any[]) => ({ __type: 'orderBy', args })),
    serverTimestamp: vi.fn(() => '__SERVER_TS__'),
    deleteDoc: vi.fn(),
  };
});

// mock firebase config/db (value not important)
vi.mock('../src/config/firebase', () => ({ db: {} }));

// mock Firestore API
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

// import AFTER mocks
import {
  addRequest,
  getAllRequests,
  getRequestsByOwner,
  getRequestById,
  deleteRequestById,
} from '../src/firebase/requests';

beforeEach(() => vi.clearAllMocks());

describe('firebase/requests', () => {
  it('addRequest: writes request, default status="open", sets createdAt, returns id', async () => {
    addDoc.mockResolvedValue({ id: 'R-1' });

    const id = await addRequest({ ownerId: 'o1', sitterId: 's1', note: 'please water daily' });

    expect(addDoc).toHaveBeenCalledTimes(1);
    // first arg is the collection ref, second is payload
    const payload = addDoc.mock.calls[0][1];
    expect(payload).toEqual(
      expect.objectContaining({
        ownerId: 'o1',
        sitterId: 's1',
        note: 'please water daily',
        status: 'open',
        createdAt: '__SERVER_TS__',
      }),
    );
    expect(id).toBe('R-1');
  });

  it('getAllRequests: queries ordered by createdAt desc and maps docs', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [row('a', { x: 1 }), row('b', { x: 2 })],
    });

    const list = await getAllRequests();

    expect(query).toHaveBeenCalledWith(__collRef, expect.objectContaining({ __type: 'orderBy' }));
    expect(orderBy).toHaveBeenCalledWith('createdAt', 'desc');
    expect(list).toEqual([{ id: 'a', x: 1 }, { id: 'b', x: 2 }]);
  });

  it('getRequestsByOwner: filters by ownerId and orders by createdAt desc', async () => {
    const row = (id: string, data: any) => ({ id, data: () => data });
    getDocs.mockResolvedValue({
      docs: [row('1', { ownerId: 'o1', note: 'A' }), row('2', { ownerId: 'o1', note: 'B' })],
    });

    const list = await getRequestsByOwner('o1');

    // verify query was built with where(ownerId ==) AND orderBy(createdAt, 'desc')
    expect(where).toHaveBeenCalledWith('ownerId', '==', 'o1');
    expect(orderBy).toHaveBeenCalledWith('createdAt', 'desc');
    expect(list).toEqual([
      { id: '1', ownerId: 'o1', note: 'A' },
      { id: '2', ownerId: 'o1', note: 'B' },
    ]);
  });

  it('getRequestById: returns null if not exists, else maps doc', async () => {
    // not exists
    getDoc.mockResolvedValueOnce({ exists: () => false });
    const notFound = await getRequestById('R-404');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'requests', 'R-404');
    expect(notFound).toBeNull();

    // exists
    getDoc.mockResolvedValueOnce({
      exists: () => true,
      id: 'R-10',
      data: () => ({ ownerId: 'o1', sitterId: 's1' }),
    });
    const found = await getRequestById('R-10');
    expect(found).toEqual({ id: 'R-10', ownerId: 'o1', sitterId: 's1' });
  });

  it('deleteRequestById: deletes the document ref', async () => {
    await deleteRequestById('R-99');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'requests', 'R-99');
    expect(deleteDoc).toHaveBeenCalledWith(expect.objectContaining({ __type: 'doc(requests/R-99)' }));
  });
});
