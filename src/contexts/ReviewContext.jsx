import React, { createContext, useContext, useState } from "react";
import {
  addReview,
  getReviewsByUser,
  getReviewsByReviewer,
  getReviewByBooking,
} from "../firebase/reviews";
import { updateUserStats } from "../firebase/users"; 
import { getUserBookings } from "../firebase/bookings"; 

const ReviewContext = createContext();

export const useReview = () => useContext(ReviewContext);

export const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  // Add a new review
  const createReview = async (reviewData) => {
    try {
      setLoading(true);
      const newReview = await addReview(reviewData);
      setReviews((prev) => [...prev, newReview]);

      await updateReviewedUserStats(reviewData.reviewedUserId);

      return newReview;
    } catch (error) {
      console.error("Error creating review:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Fetch reviews written about a sitter (reviewed user)
  const fetchReviewsByUser = async (userId) => {
    try {
      setLoading(true);
      const userReviews = await getReviewsByUser(userId);
      setReviews(userReviews);
      return userReviews;
    } catch (error) {
      console.error("Error fetching reviews by user:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Fetch reviews written by a reviewer (owner)
  const fetchReviewsByReviewer = async (reviewerId) => {
    try {
      setLoading(true);
      const reviewerReviews = await getReviewsByReviewer(reviewerId);
      setReviews(reviewerReviews);
      return reviewerReviews;
    } catch (error) {
      console.error("Error fetching reviews by reviewer:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Check if a review already exists for a booking
  const fetchReviewByBooking = async (bookingId) => {
    try {
      return await getReviewByBooking(bookingId);
    } catch (error) {
      console.error("Error fetching review by booking:", error);
      throw error;
    }
  };

  const updateReviewedUserStats = async (userId) => {
    try {
      // Fetch reviews
      const userReviews = await getReviewsByUser(userId);
      const totalReviews = userReviews.length;
      const averageRating = totalReviews
        ? userReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        : 0;

      // Fetch bookings where the user acted as sitter
      const bookings = await getUserBookings(userId);
      const activeBookings = bookings.filter((b) => b.status === "accepted" || b.status === "in-progress").length;
      const plantsSat = bookings.filter((b) => b.status === "completed").length;

      // Update user stats in Firestore
      await updateUserStats(userId, {
        activeBookings,
        plantsSat,
        totalReviews,
        averageRating: averageRating.toFixed(2),
      });
    } catch (error) {
      console.error("Error updating user stats:", error);
    }
  };

  return (
    <ReviewContext.Provider
      value={{
        reviews,
        loading,
        createReview,
        fetchReviewsByUser,
        fetchReviewsByReviewer,
        fetchReviewByBooking,
        updateReviewedUserStats,
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
};

export const useReviewContext = () => useContext(ReviewContext);
