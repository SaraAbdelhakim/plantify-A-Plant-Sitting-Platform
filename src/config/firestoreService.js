import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  setDoc,
  query,
  where,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";
import { db } from "./firebase";

/* -------------------------------------------------------------------------- */
/*                                   USERS                                    */
/* -------------------------------------------------------------------------- */

// Create or update a user profile
export async function createOrUpdateUser(uid, userData) {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    await updateDoc(userRef, userData);
  } else {
    await setDoc(userRef, {
      ...userData,
      stats: {
        plantsSat: 0,
        activeBookings: 0,
        averageRating: 0,
        totalReviews: 0,
      },
      joinedAt: serverTimestamp(),
    });
  }
}

// Get a user by UID
export async function getUser(uid) {
  const userSnap = await getDoc(doc(db, "users", uid));
  return userSnap.exists() ? { id: userSnap.id, ...userSnap.data() } : null;
}

/* -------------------------------------------------------------------------- */
/*                                   PLANTS                                   */
/* -------------------------------------------------------------------------- */

// Add a new plant
export async function addPlant(ownerId, plantData) {
  const docRef = await addDoc(collection(db, "plants"), {
    ownerId,
    createdAt: serverTimestamp(),
    ...plantData,
  });
  return docRef.id;
}

// Get all plants for a specific owner
export async function getPlantsByOwner(ownerId) {
  const q = query(collection(db, "plants"), where("ownerId", "==", ownerId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* -------------------------------------------------------------------------- */
/*                                  REQUESTS                                  */
/* -------------------------------------------------------------------------- */

// Add a new sitting request
export async function addRequest(ownerId, requestData) {
  const docRef = await addDoc(collection(db, "requests"), {
    ownerId,
    status: "open",
    createdAt: serverTimestamp(),
    ...requestData,
  });
  return docRef.id;
}

// Get all open requests
export async function getOpenRequests() {
  const q = query(collection(db, "requests"), where("status", "==", "open"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Update request status (e.g., booked, completed)
export async function updateRequestStatus(requestId, newStatus) {
  const ref = doc(db, "requests", requestId);
  await updateDoc(ref, { status: newStatus });
}

/* -------------------------------------------------------------------------- */
/*                                  BOOKINGS                                  */
/* -------------------------------------------------------------------------- */

// Create a booking (when a sitter accepts)
export async function addBooking(bookingData) {
  const docRef = await addDoc(collection(db, "bookings"), {
    status: "confirmed",
    createdAt: serverTimestamp(),
    ...bookingData,
  });
  return docRef.id;
}

// Get all bookings for a sitter
export async function getBookingsBySitter(sitterId) {
  const q = query(collection(db, "bookings"), where("sitterId", "==", sitterId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Update booking status
export async function updateBookingStatus(bookingId, newStatus) {
  const ref = doc(db, "bookings", bookingId);
  await updateDoc(ref, { status: newStatus });
}

/* -------------------------------------------------------------------------- */
/*                                  REVIEWS                                   */
/* -------------------------------------------------------------------------- */

// Add a review and update sitter stats atomically
export async function addReviewAndUpdateStats({
  reviewerId,
  reviewedUserId,
  bookingId = null,
  rating,
  comment,
}) {
  const reviewsCol = collection(db, "reviews");
  const newReviewRef = doc(reviewsCol); // auto-id
  const reviewedUserRef = doc(db, "users", reviewedUserId);

  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(reviewedUserRef);
    if (!userSnap.exists()) throw new Error("User not found");

    const userData = userSnap.data();
    const oldCount = userData.stats?.totalReviews || 0;
    const oldAvg = userData.stats?.averageRating || 0;
    const newCount = oldCount + 1;
    const newAvg = ((oldAvg * oldCount) + rating) / newCount;

    transaction.set(newReviewRef, {
      reviewerId,
      reviewedUserId,
      bookingId,
      rating,
      comment,
      createdAt: serverTimestamp(),
    });

    transaction.update(reviewedUserRef, {
      "stats.totalReviews": newCount,
      "stats.averageRating": newAvg,
    });
  });

  console.log("Review added and stats updated!");
}

// Get all reviews for a user
export async function getReviewsForUser(userId) {
  const q = query(collection(db, "reviews"), where("reviewedUserId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}
