import React, { useState, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Droplets,
  Sun,
  Clock,
  Check,
  X,
  Filter,
  Leaf,
  Info,
  AlertCircle,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import "./BookingRequests.scss";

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

const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value?.toDate === "function") return value.toDate();
  if (typeof value === "string" || typeof value === "number") return new Date(value);
  return null;
};

const getLocationText = (loc) => {
  if (!loc) return "Unknown location";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Unknown location";
};

/* ---------- Request Card ---------- */
const RequestCard = ({ booking, onAccept, onDecline }) => {
  const { getPlantById } = usePlantContext();
  const { getUserById } = useUserContext();
  const plant = getPlantById(booking.plantId) || {};
  const owner = getUserById(booking.ownerId) || {};
  const navigate = useNavigate();

  const createdAt = toDate(booking.createdAt);
  const startDate = toDate(booking.startDate);
  const endDate = toDate(booking.endDate);

  const ownerLocationText = getLocationText(owner.location);

  const goToDetails = () => {
    if (plant?.id) navigate(`/plantDetails/${plant.id}`);
    else alert("Plant details not available");
  };

  return (
    <div className="request-card">
      <div className="request-card-header">
        <img
          src={plant.image || "/img/default-plant.jpg"}
          alt={plant.name || "Plant"}
          className="plant-image"
        />
        {createdAt && (
          <div className="request-time">
            <Clock size={14} />
            <span>{formatDistanceToNow(createdAt)} ago</span>
          </div>
        )}
        <div className="new-badge">
          <AlertCircle size={14} />
          <span>New Request</span>
        </div>
      </div>

      <div className="request-card-content">
        <div className="plant-header">
          <div>
            <h3 className="plant-name">{plant.name || "Unknown Plant"}</h3>
            <p className="plant-type">{plant.type || "Unknown Type"}</p>
          </div>
          <div className="plant-icon">
            <Leaf size={24} />
          </div>
        </div>

        <div className="date-section">
          <Calendar size={18} className="section-icon" />
          <div className="date-content">
            <span className="date-label">Care Period</span>
            {startDate && endDate && (
              <span className="date-range">
                {format(startDate, "MMM d")} - {format(endDate, "MMM d, yyyy")}
              </span>
            )}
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
          {plant.watering && (
            <div className="care-item">
              <div className="care-icon water">
                <Droplets size={16} />
              </div>
              <div className="care-details">
                <span className="care-label">Watering</span>
                <span className="care-value">{plant.watering}</span>
              </div>
            </div>
          )}
          {plant.sunlight && (
            <div className="care-item">
              <div className="care-icon sunlight">
                <Sun size={16} />
              </div>
              <div className="care-details">
                <span className="care-label">Sunlight</span>
                <span className="care-value">{plant.sunlight}</span>
              </div>
            </div>
          )}
        </div>

        <div className="owner-info">
          <img
            src={owner.profilePic || "/img/default-avatar.jpg"}
            alt={owner.fullName || "Owner"}
            className="owner-avatar"
          />
          <div className="owner-details">
            <p className="owner-name">{owner.fullName || "Unknown"}</p>
            <p className="owner-area">{ownerLocationText}</p>
          </div>
        </div>

        <div className="request-actions">
          <button
            className="action-button accept"
            onClick={() => onAccept(booking)}
          >
            <Check size={16} />
            <span>Accept</span>
          </button>
          <button
            className="action-button decline"
            onClick={() => onDecline(booking)}
          >
            <X size={16} />
            <span>Decline</span>
          </button>
        </div>

        <button className="action-button info-full" onClick={goToDetails}>
          <Info size={16} />
          <span>View Full Details</span>
        </button>
      </div>
    </div>
  );
};

/* ---------- Booking Requests Page ---------- */
const BookingRequests = () => {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchBookings = async () => {
      if (!currentUser?.uid) return;

      const q = query(
        collection(db, "bookings"),
        where("sitterId", "==", currentUser.uid),
        where("status", "==", "pending")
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

  const handleAccept = async (booking) => {
    if (window.confirm("Accept this booking request?")) {
      const bookingRef = doc(db, "bookings", booking.id);
      const requestRef = doc(db, "requests", booking.requestId);

      await updateDoc(bookingRef, {
        status: "accepted",
        completedAt: new Date(),
      });

      await updateDoc(requestRef, { status: "booked" });

      // Notify the owner
      await createNotification(booking.ownerId, {
        type: "booking_accepted",
        title: "Booking request accepted",
        message: "Your booking request has been accepted by the sitter.",
        link: `/myRequests`,
        data: {
          bookingId: booking.id,
          sitterId: booking.sitterId,
          requestId: booking.requestId,
        },
      });

      setBookings((prev) => prev.filter((b) => b.id !== booking.id));
    }
  };

  const handleDecline = async (booking) => {
    if (window.confirm("Decline this booking request?")) {
      const bookingRef = doc(db, "bookings", booking.id);
      const requestRef = doc(db, "requests", booking.requestId);

      await updateDoc(bookingRef, {
        status: "declined",
        completedAt: new Date(),
      });

      await updateDoc(requestRef, { status: "open" });

      //  Notify the owner
      await createNotification(booking.ownerId, {
        type: "booking_declined",
        title: "Booking request declined",
        message: "Your booking request was declined by the sitter.",
        link: `/myRequests`,
        data: {
          bookingId: booking.id,
          sitterId: booking.sitterId,
          requestId: booking.requestId,
        },
      });

      setBookings((prev) => prev.filter((b) => b.id !== booking.id));
    }
  };

  const sortedBookings = [...bookings].sort((a, b) => {
    const dateA = toDate(a.createdAt);
    const dateB = toDate(b.createdAt);
    const startA = toDate(a.startDate);
    const startB = toDate(b.startDate);

    switch (sortBy) {
      case "newest":
        return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);
      case "startDate":
        return (startA?.getTime() || 0) - (startB?.getTime() || 0);
      case "duration": {
        const aDur =
          (toDate(a.endDate)?.getTime() || 0) -
          (toDate(a.startDate)?.getTime() || 0);
        const bDur =
          (toDate(b.endDate)?.getTime() || 0) -
          (toDate(b.startDate)?.getTime() || 0);
        return bDur - aDur;
      }
      default:
        return 0;
    }
  });

  return (
    <div className="booking-requests-container">
      <div className="page-header">
        <div className="header-icon">
          <AlertCircle size={48} />
        </div>
        <h1>Booking Requests</h1>
        <p>
          Review new plant sitting requests and choose the ones you'd like to accept.
        </p>
        {bookings.length > 0 && (
          <div className="request-count">
            {bookings.length} pending {bookings.length === 1 ? "request" : "requests"}
          </div>
        )}
      </div>

      <div className="controls">
        <div className="sort-control">
          <Filter size={16} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="startDate">Start Date</option>
            <option value="duration">Duration</option>
          </select>
        </div>
      </div>

      <div className="requests-grid">
        {sortedBookings.length > 0 ? (
          sortedBookings.map((b) => (
            <RequestCard
              key={b.id}
              booking={b}
              onAccept={handleAccept}
              onDecline={handleDecline}
            />
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <AlertCircle size={64} />
            </div>
            <h3>No Pending Requests</h3>
            <p>
              You don't have any booking requests at the moment. New requests will appear here when plant owners send them to you.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingRequests;
