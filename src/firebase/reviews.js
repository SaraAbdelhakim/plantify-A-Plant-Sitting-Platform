import { db } from "../config/firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

const reviewsCollection = collection(db, "reviews");

// Add a new review
export const addReview = async (reviewData) => {
  try {
    const docRef = await addDoc(reviewsCollection, {
      ...reviewData,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...reviewData };
  } catch (error) {
    console.error("Error adding review:", error);
    throw error;
  }
};

// Get all reviews for a specific sitter (reviewed user)
export const getReviewsByUser = async (userId) => {
  try {
    const q = query(reviewsCollection, where("reviewedUserId", "==", userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    throw error;
  }
};

// Get all reviews written by a specific reviewer
export const getReviewsByReviewer = async (reviewerId) => {
  try {
    const q = query(reviewsCollection, where("reviewerId", "==", reviewerId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching reviews by reviewer:", error);
    throw error;
  }
};

// Get a review by bookingId (used to check if review already exists)
export const getReviewByBooking = async (bookingId) => {
  try {
    const q = query(reviewsCollection, where("bookingId", "==", bookingId));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching review by booking:", error);
    throw error;
  }
};
