import React, { useState, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Droplets,
  Sun,
  MessageCircle,
  X,
  Leaf,
  CheckCircle,
  Info,
} from "lucide-react";
import { format } from "date-fns";
import "./MyBookings.scss";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { usePlantContext } from "../../contexts/PlantContext";
import { useUserContext } from "../../contexts/UserContext";
import { createNotification } from "../../firebase/notification";
import { useNavigate } from "react-router-dom";

const getLocationText = (loc) => {
  if (!loc) return "Unknown location";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Unknown location";
};

const parseDate = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  const d = new Date(value);
  return isNaN(d) ? null : d;
};

/* ---------- Booking Card ---------- */
const BookingCard = ({ booking, onCancel, onComplete }) => {
  const { getPlantById } = usePlantContext();
  const { getUserById } = useUserContext();
  const navigate = useNavigate();

  const plant = getPlantById(booking.plantId) || {};
  const owner = getUserById(booking.ownerId) || {};

  const startDate = parseDate(booking.startDate);
  const endDate = parseDate(booking.endDate);

  const formattedStart = startDate ? format(startDate, "MMM d") : "Unknown";
  const formattedEnd = endDate ? format(endDate, "MMM d, yyyy") : "Unknown";
  const ownerLocationText = getLocationText(owner.location);

  const goToDetails = () => {
    if (plant?.id) navigate(`/plantDetails/${plant.id}`);
    else alert("Plant details not available");
  };

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <img
          src={plant.image || "/img/default-plant.jpg"}
          alt={plant.name || "Plant"}
          className="plant-image"
        />
        <div className="status-badge" data-status={booking.status}>
          {booking.status === "accepted" && <Leaf size={14} />}
          {booking.status === "completed" && <CheckCircle size={14} />}
          {booking.status === "cancelled" && <X size={14} />}
          <span>
            {booking.status === "accepted"
              ? "Upcoming"
              : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="booking-card-content">
        <div className="plant-header">
          <div>
            <h3 className="plant-name">{plant.name || "Unknown Plant"}</h3>
            <p className="plant-type">{plant.type || "Unknown Type"}</p>
          </div>
        </div>

        <div className="date-section">
          <Calendar size={18} className="section-icon" />
          <div className="date-content">
            <span className="date-label">Care Period</span>
            <span className="date-range">
              {formattedStart} - {formattedEnd}
            </span>
          </div>
        </div>

        <div className="location-section">
          <MapPin size={18} className="section-icon" />
          <div className="location-content">
            <span className="location-label">Location</span>
            <span className="location-text">{ownerLocationText}</span>
          </div>
        </div>

        <div className="care-info">
          <div className="care-item">
            <div className="care-icon water">
              <Droplets size={16} />
            </div>
            <div className="care-details">
              <span className="care-label">Watering</span>
              <span className="care-value">{plant.watering || "N/A"}</span>
            </div>
          </div>
          <div className="care-item">
            <div className="care-icon sunlight">
              <Sun size={16} />
            </div>
            <div className="care-details">
              <span className="care-label">Sunlight</span>
              <span className="care-value">{plant.sunlight || "N/A"}</span>
            </div>
          </div>
        </div>

        <div className="owner-info">
          <img
            src={owner.profilePic || "/img/default-user.png"}
            alt={owner.fullName || "Owner"}
            className="owner-avatar"
          />
          <div className="owner-details">
            <p className="owner-name">{owner.fullName || "Unknown"}</p>
            <p className="owner-area">{ownerLocationText}</p>
          </div>
        </div>

        <div className="booking-actions">
          <button className="action-button primary" onClick={() => navigate(`/profile/${owner.id || booking.ownerId}`)}>
            <MessageCircle size={16} />
            <span>Contact</span>
          </button>

          <button className="action-button info" onClick={goToDetails}>
            <Info size={16} />
            <span>Details</span>
          </button>
        </div>

        {booking.status === "accepted" && (
          <div className="secondary-actions">
            <button
              className="action-button complete"
              onClick={() => onComplete(booking.id)}
            >
              <CheckCircle size={16} />
              <span>Mark Complete</span>
            </button>

            <button
              className="action-button danger"
              onClick={() => onCancel(booking.id)}
            >
              <X size={16} />
              <span>Cancel</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- MyBookings Page ---------- */
const MyBookings = () => {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const fetchBookings = async () => {
      if (!currentUser?.uid) return;

      const q = query(
        collection(db, "bookings"),
        where("sitterId", "==", currentUser.uid),
        where("status", "in", ["accepted", "completed", "cancelled"])
      );

      const snap = await getDocs(q);
      const data = snap.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setBookings(data);
    };
    fetchBookings();
  }, [currentUser]);

  const handleCancel = async (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        const booking = bookings.find((b) => b.id === bookingId);
        if (!booking) return;

        const bookingRef = doc(db, "bookings", bookingId);
        await updateDoc(bookingRef, { status: "cancelled" });

        if (booking.requestId) {
          const requestRef = doc(db, "requests", booking.requestId);
          await updateDoc(requestRef, { status: "cancelled" });
        }

        // Notify the owner about the cancellation
        await createNotification(booking.ownerId, {
          type: "booking_cancelled",
          title: "Booking cancelled",
          message: "The sitter cancelled the booking.",
          link: `/myRequests`,
          data: {
            bookingId: booking.id,
            sitterId: booking.sitterId,
            requestId: booking.requestId,
          },
        });

        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: "cancelled" } : b
          )
        );
      } catch (error) {
        console.error("Error cancelling booking:", error);
      }
    }
  };

  const handleComplete = async (bookingId) => {
    if (window.confirm("Mark this booking as completed?")) {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) return;

      const completedAt = new Date();

      const bookingRef = doc(db, "bookings", bookingId);
      await updateDoc(bookingRef, { status: "completed", completedAt });

      if (booking.requestId) {
        const requestRef = doc(db, "requests", booking.requestId);
        await updateDoc(requestRef, { status: "completed" });
      }

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: "completed", completedAt } : b
        )
      );

      // Notify the owner about the completion
      await createNotification(booking.ownerId, {
        type: "booking_completed",
        title: "Booking completed",
        message: "Your booking is completed. Please leave a review for the sitter.",
        link: `/myRequests`,
        data: {
          bookingId: booking.id,
          sitterId: booking.sitterId,
          requestId: booking.requestId,
        },
      });
    }
  };

  const filteredBookings =
    activeFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === activeFilter);

  const getFilterCount = (filter) => {
    if (filter === "all") return bookings.length;
    return bookings.filter((b) => b.status === filter).length;
  };

  return (
    <div className="my-bookings-container">
      <div className="page-header">
        <div className="header-icon">
          <Leaf size={48} />
        </div>
        <h1>My Bookings</h1>
        <p>These are the plants you're currently sitting or have already taken care of.</p>
      </div>

      <div className="filters">
        {["all", "accepted", "completed", "cancelled"].map((filter) => (
          <button
            key={filter}
            className={`filter-button ${activeFilter === filter ? "active" : ""}`}
            onClick={() => setActiveFilter(filter)}
          >
            <span className="filter-label">
              {filter === "accepted" ? "Upcoming" : filter.charAt(0).toUpperCase() + filter.slice(1)}
            </span>
            <span className="filter-count">{getFilterCount(filter)}</span>
          </button>
        ))}
      </div>

      <div className="bookings-grid">
        {filteredBookings.length > 0 ? (
          filteredBookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onCancel={handleCancel}
              onComplete={handleComplete}
            />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Leaf size={64} />
            </div>
            <h3>No bookings found</h3>
            <p>
              {activeFilter === "all"
                ? "You don't have any bookings yet. Start sitting plants to see them here!"
                : `You don't have any ${activeFilter === "accepted" ? "upcoming" : activeFilter} bookings.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
