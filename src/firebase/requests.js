import { db } from "../config/firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";

const requestsCollection = collection(db, "requests");

// Add new request
export const addRequest = async (requestData) => {
  const docRef = await addDoc(requestsCollection, {
    ...requestData,
    status: "open",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

// Get all requests (for admin or sitter browsing)
export const getAllRequests = async () => {
  const snapshot = await getDocs(query(requestsCollection, orderBy("createdAt", "desc")));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// Get requests by owner
export const getRequestsByOwner = async (ownerId) => {
  try {
    const q = query(
      requestsCollection,
      where("ownerId", "==", ownerId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.warn("getRequestsByOwner fallback (no index):", error?.message || error);
    // fallback: query only by ownerId and sort locally
    const q = query(requestsCollection, where("ownerId", "==", ownerId));
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return results.sort((a, b) => {
      const aTime = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt).getTime();
      const bTime = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });
  }
};


// Get single request by ID
export const getRequestById = async (id) => {
  const docRef = doc(db, "requests", id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};

// Delete request by ID
export const deleteRequestById = async (id) => {
  const docRef = doc(db, "requests", id);
  await deleteDoc(docRef);
};
