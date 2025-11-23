import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sign up with email and password
  const signup = async (email, password, additionalData = {}) => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile in Firestore
      await createUserProfile(user.uid, {
        email: user.email,
        fullName: additionalData.displayName || '',
        location: additionalData.location || { city: '', country: '', formatted: '' },
        bio: additionalData.bio || '',
        profilePic: additionalData.profilePic || '',
        stats: additionalData.stats || {
          plantsSat: 0,
          activeBookings: 0,
          averageRating: 0,
          totalReviews: 0
        }
      });
      
      return user;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  // Sign in with email and password
  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

  // Sign out
  const logout = () => signOut(auth);

  // Reset password
  const resetPassword = (email) => sendPasswordResetEmail(auth, email);

  // Google sign in
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    // After Google sign in, create/update user profile in Firestore
    const user = result.user;
    const existingProfile = await getUserProfile(user.uid);
    if (!existingProfile) {
      await createUserProfile(user.uid, {
        email: user.email,
        fullName: user.displayName || '',
        location: '',
        bio: '',
        profilePic: user.photoURL || '',
        stats: {
          plantsSat: 0,
          activeBookings: 0,
          averageRating: 0,
          totalReviews: 0
        }
      });
    }
  };

  // Create user profile in Firestore
  const createUserProfile = async (userId, userData) => {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        id: userId,
        fullName: userData.fullName || '',
        email: userData.email || '',
        location: userData.location || '',
        bio: userData.bio || '',
        profilePic: userData.profilePic || '',
        joinedAt: serverTimestamp(),
        stats: userData.stats || {
          plantsSat: 0,
          activeBookings: 0,
          averageRating: 0,
          totalReviews: 0
        }
      });
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  };
  const getUserById = (id) => {
    return users.find((user) => user.id === id);
  };

  // Get user profile from Firestore
  const getUserProfile = async (userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const snapshot = await getDoc(userRef);
      return snapshot.exists() ? snapshot.data() : null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    logout,
    loading,
    resetPassword,
    signInWithGoogle,
    createUserProfile,
    getUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);