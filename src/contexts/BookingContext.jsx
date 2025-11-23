import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import {
  createBooking,
  getAllBookings,
  getUserBookings,
  deleteBookingById,
} from "../firebase/bookings";
import { getUserById, updateUserStats } from "../firebase/users";
import { getReviewsByUser } from "../firebase/reviews";

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to calculate and update all stats for a user
  const updateBookingStats = async (userId) => {
    try {
      const user = await getUserById(userId);
      if (!user) return;

      // Bookings-related stats
      const allBookings = await getUserBookings(userId);
      const activeBookings = allBookings.filter(
        (b) => b.status === "accepted" || b.status === "in-progress"
      ).length;
      const plantsSat = allBookings.filter((b) => b.status === "completed").length;

      // Reviews-related stats
      const reviews = await getReviewsByUser(userId);
      const totalReviews = reviews.length;
      const averageRating =
        totalReviews > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
          : 0;

      // Merge with existing stats
      const newStats = {
        ...user.stats,
        activeBookings,
        plantsSat,
        totalReviews,
        averageRating: averageRating.toFixed(2),
      };

      await updateUserStats(userId, newStats);
    } catch (error) {
      console.error("Error updating booking stats:", error);
    }
  };

  // Fetch all bookings
  const fetchAllBookings = async () => {
    setLoading(true);
    try {
      const data = await getAllBookings();
      setBookings(data || []);
    } catch (error) {
      console.error("Error fetching all bookings:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user bookings
  const fetchUserBookings = async () => {
    if (!currentUser) {
      setBookings([]);
      return;
    }
    setLoading(true);
    try {
      const data = await getUserBookings(currentUser.uid);
      setBookings(data || []);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Create booking
  const createBookingContext = async (bookingData) => {
    try {
      const id = await createBooking({ ...bookingData });
      setBookings((prev) => [{ id, ...bookingData }, ...prev]);
      // Update stats for both sitter and owner
      if (bookingData.sitterId) await updateBookingStats(bookingData.sitterId);
      return id;
    } catch (error) {
      console.error("Error creating booking:", error);
      return null;
    }
  };

  // Delete booking
  const deleteBooking = async (bookingId) => {
    try {
      const bookingToDelete = bookings.find((b) => b.id === bookingId);
      await deleteBookingById(bookingId);
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      if (bookingToDelete) {
        if (bookingToDelete.sitterId) await updateBookingStats(bookingToDelete.sitterId);
      }
    } catch (error) {
      console.error("Error deleting booking:", error);
    }
  };

  // Fetch user bookings on load
  useEffect(() => {
    if (currentUser?.uid) {
      fetchUserBookings();
    }
  }, [currentUser]);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        fetchAllBookings,
        fetchUserBookings,
        createBooking: createBookingContext,
        deleteBooking,
        updateBookingStats,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookingContext = () => useContext(BookingContext);
