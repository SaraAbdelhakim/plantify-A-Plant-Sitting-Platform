import React, { useState, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Plus,
  Edit3,
  Trash2,
  ChevronDown,
  Leaf,
  ArrowLeft,
  Filter,
  FileText,
  Star,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import "./MyRequests.scss";
import { useNavigate } from "react-router-dom";
import { useRequest } from "../../contexts/RequestContext";
import { usePlantContext } from "../../contexts/PlantContext";
import { useReviewContext } from "../../contexts/ReviewContext";
import { useBookingContext } from "../../contexts/BookingContext";
import { useUserContext } from "../../contexts/UserContext";
import LeaveReviewModal from "../../components/leaveReviewModal/LeaveReviewModal";

const MyRequests = () => {
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const navigate = useNavigate();

  const { userRequests = [], fetchUserRequests, deleteRequest } = useRequest();
  const { getPlantById } = usePlantContext();
  const { reviews = [], fetchReviews } = useReviewContext();
  const { bookings = [], fetchBookings, loading: bookingsLoading } = useBookingContext();
  const { getUserById } = useUserContext();

  useEffect(() => {
    fetchUserRequests?.();
    fetchReviews?.();
    fetchBookings?.();
  }, [fetchUserRequests, fetchReviews, fetchBookings]);

  const formatDateRange = (start, end) => {
    if (!start || !end) return "N/A";
    const startDate = new Date(start).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const endDate = new Date(end).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${startDate} - ${endDate}`;
  };

  const getLocationText = (loc) => {
  if (!loc) return "Unknown";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Unknown";
};

  const getStatusColor = (status) => {
    switch (status) {
      case "open":
        return "status-open";
      case "booked":
        return "status-booked";
      case "completed":
        return "status-completed";
      default:
        return "status-default";
    }
  };

  const hasReview = (requestId) => reviews.some((rev) => rev.requestId === requestId);

  const filteredRequests = Array.isArray(userRequests)
    ? filter === "all"
      ? userRequests
      : userRequests.filter((req) => req.status === filter)
    : [];

  const sortedRequests = [...filteredRequests].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return sortBy === "newest" ? dateB - dateA : dateA - dateB;
  });

  const handleLeaveReview = (request, booking) => {
    const sitter = getUserById(booking.sitterId);
    setSelectedRequest({
      ...request,
      bookingId: booking.id,
      sitter: sitter || { fullName: "Sitter", id: booking.sitterId },
    });
  };

  return (
    <div className="my-requests">
      <div className="container">
        <div className="breadcrumb">
          <button className="back-button" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
        </div>

        <div className="page-header">
          <div className="header-icon">
            <Leaf size={48} />
          </div>
          <div className="header-content">
            <div className="title-section">
              <h1>My Plant Sitting Requests</h1>
              <p>Manage your current and past requests, and track sitter responses.</p>
            </div>
            <button
              className="create-button"
              onClick={() => navigate("/addRequest")}
            >
              <Plus size={20} />
              <span>Create New Request</span>
            </button>
          </div>
        </div>

        <div className="controls">
          <div className="requests-count">
            <Leaf size={20} />
            <span>{sortedRequests.length} request{sortedRequests.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="sort-controls">
            <div className="sort-dropdown">
              <Filter size={16} />
              <span className="sort-label">Filter:</span>
              <div className="sort-selector">
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="booked">Booked</option>
                  <option value="completed">Completed</option>
                </select>
                <ChevronDown size={16} className="chevron" />
              </div>
            </div>

            <div className="sort-dropdown">
              <Clock size={16} />
              <span className="sort-label">Sort:</span>
              <div className="sort-selector">
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
                <ChevronDown size={16} className="chevron" />
              </div>
            </div>
          </div>
        </div>

        <div className="content">
          {sortedRequests.length > 0 ? (
            <div className="requests-list">
              {sortedRequests.map((request) => {
                const plant = getPlantById(request.plantId);
                const reviewed = hasReview(request.id);

                // Find completed booking for this request
                const completedBooking = bookings.find(
                  (b) => b.requestId === request.id && b.status === "completed"
                );

                return (
                  <div key={request.id} className="request-card">
                    <div className="request-content">
                      {plant?.image && (
                        <div className="plant-image">
                          <img src={plant.image} alt={plant.name} />
                          <div className="image-overlay">
                            <Leaf size={24} />
                          </div>
                        </div>
                      )}

                      <div className="request-details">
                        <div className="request-header">
                          <div className="header-info">
                            <h3>{plant?.name || "Plant"}</h3>
                            <div className="plant-type">
                              <Leaf size={16} />
                              <span>{plant?.type || "Unknown Type"}</span>
                            </div>
                          </div>
                          <span className={`status-badge ${getStatusColor(request.status)}`}>
                            {request.status === "open" && <Clock size={14} />}
                            {request.status === "booked" && <Calendar size={14} />}
                            {request.status === "completed" && <CheckCircle size={14} />}
                            <span>{request.status}</span>
                          </span>
                        </div>

                        <div className="request-info">
                          <div className="info-item">
                            <div className="info-icon calendar">
                              <Calendar size={16} />
                            </div>
                            <div className="info-content">
                              <span className="info-label">Care Period</span>
                              <span className="info-value">{formatDateRange(request.startDate, request.endDate)}</span>
                            </div>
                          </div>
                          <div className="info-item">
                            <div className="info-icon location">
                              <MapPin size={16} />
                            </div>
                            <div className="info-content">
                              <span className="info-label">Location</span>
                              <span className="info-value">{getLocationText(request.location)}</span>
                            </div>
                          </div>
                        </div>

                        {request.notes && (
                          <div className="notes-section">
                            <FileText size={16} />
                            <p className="notes">{request.notes}</p>
                          </div>
                        )}

                        <div className="request-actions">
                          <button 
                            className="action-button delete" 
                            onClick={() => deleteRequest(request.id)}
                          >
                            <Trash2 size={16} />
                            <span>Delete</span>
                          </button>

                          {request.status === "completed" && completedBooking && !reviewed && (
                            <button
                              className="action-button review"
                              onClick={() => handleLeaveReview(request, completedBooking)}
                            >
                              <Star size={16} />
                              <span>Leave Review</span>
                            </button>
                          )}

                          {request.status === "completed" && reviewed && (
                            <button className="action-button reviewed" disabled>
                              <CheckCircle size={16} />
                              <span>Reviewed</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <AlertCircle size={64} />
              </div>
              <h3>No Plant Sitting Requests Yet</h3>
              <p>You haven't created any plant sitting requests yet. Click the button below to create your first request and find a sitter for your plants!</p>
              <button className="create-button" onClick={() => navigate("/addRequest")}>
                <Plus size={20} />
                <span>Create Your First Request</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {selectedRequest && (
        <LeaveReviewModal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          sitter={selectedRequest.sitter}
          bookingId={selectedRequest.bookingId}
          requestId={selectedRequest.id}
          plantId={selectedRequest.plantId}
        />
      )}
    </div>
  );
};

export default MyRequests;