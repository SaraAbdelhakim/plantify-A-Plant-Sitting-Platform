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

const bookingsCollection = collection(db, "bookings");

// Add new booking
export const createBooking = async (bookingData) => {
  const docRef = await addDoc(bookingsCollection, {
    ...bookingData,
    status: bookingData.status || "pending",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

// Get all bookings
export const getAllBookings = async () => {
  const snapshot = await getDocs(query(bookingsCollection, orderBy("createdAt", "desc")));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// Get bookings where the user is involved (either owner or sitter)
export const getUserBookings = async (userId) => {
  const snapshot = await getDocs(bookingsCollection);
  const allBookings = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  return allBookings.filter((b) => b.ownerId === userId || b.sitterId === userId);
};

// Get single booking by ID
export const getBookingById = async (id) => {
  const docRef = doc(db, "bookings", id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};

// Delete booking by ID
export const deleteBookingById = async (id) => {
  const docRef = doc(db, "bookings", id);
  await deleteDoc(docRef);
};
