import { db } from "../config/firebase";
import { collection, doc, getDoc, getDocs, updateDoc } from "firebase/firestore";

const usersCollection = collection(db, "users");

// Get all users
export const getAllUsers = async () => {
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

// Get user by ID
export const getUserById = async (id) => {
  try {
    const docRef = doc(usersCollection, id);
    const snapshot = await getDoc(docRef);
    return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
};

// Update user stats
export const updateUserStats = async (userId, stats) => {
  if (!userId) return;

  try {
    const userRef = doc(usersCollection, userId);
    await updateDoc(userRef, {
      stats: {
        ...stats,
      },
    });
    console.log("User stats updated successfully!");
  } catch (error) {
    console.error("Error updating user stats:", error);
  }
};

// Update user profile (generic partial update)
export const updateUserProfile = async (userId, updatedData) => {
  if (!userId || !updatedData) return;

  try {
    const userRef = doc(usersCollection, userId);
    await updateDoc(userRef, updatedData);
    console.log("User profile updated successfully!");
  } catch (error) {
    console.error("Error updating user profile:", error);
  }
};

// Update user location (structured city/country/formatted)
export const updateUserLocation = async (userId, location) => {
  if (!userId || !location) return;

  try {
    const userRef = doc(usersCollection, userId);
    await updateDoc(userRef, { location });
    console.log("User location updated successfully!");
  } catch (error) {
    console.error("Error updating user location:", error);
  }
};