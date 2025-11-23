import React, { useState, useEffect } from "react";
import { X, Star, User, MessageSquare, CheckCircle, AlertCircle } from "lucide-react";
import { useReviewContext } from "../../contexts/ReviewContext";
import { useBookingContext } from "../../contexts/BookingContext";
import { useAuth } from "../../contexts/AuthContext";
import { createNotification } from "../../firebase/notification";

import "./LeaveReviewModal.scss";
import { data } from "react-router-dom";

const LeaveReviewModal = ({ isOpen, onClose, sitter, requestId, plantId }) => {
  const { createReview, fetchReviewByBooking } = useReviewContext();
  const { bookings, fetchBookings } = useBookingContext();
  const [bookingId, setBookingId] = useState(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const { currentUser } = useAuth();
  const currentUserId = currentUser?.uid;

  // Fetch bookings when modal opens
  useEffect(() => {
    if (!isOpen || !currentUserId) return;
    fetchBookings?.();
  }, [isOpen, currentUserId, fetchBookings]);

  // Find booking for this request
  useEffect(() => {
    if (requestId && bookings.length > 0) {
      const booking = bookings.find(
        (b) => b.requestId === requestId && b.status === "completed"
      );
      setBookingId(booking?.id || null);
    }
  }, [requestId, bookings]);

  // Check Firestore if a review already exists for this booking
  useEffect(() => {
    if (!bookingId) return;

    const checkReview = async () => {
      try {
        const review = await fetchReviewByBooking(bookingId);
        setAlreadyReviewed(!!review);
      } catch (error) {
        console.error("Error checking existing review:", error);
      }
    };

    checkReview();
  }, [bookingId, fetchReviewByBooking]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (alreadyReviewed) {
      alert("You have already submitted a review for this booking.");
      return;
    }

    if (!rating || !comment.trim()) {
      alert("Please provide both a rating and a comment.");
      return;
    }

    if (!bookingId) {
      alert("Booking not found for this request.");
      return;
    }

    try {
      setSubmitting(true);
      await createReview({
        reviewerId: currentUserId,
        reviewedUserId: sitter.id,
        bookingId,
        requestId,
        plantId,
        rating,
        comment,
      });

      // Create notification for the sitter
      await createNotification(sitter.id, {
        type: "review",
        title: "You received a new review",
        message: `${currentUser.fullName || "A user"} left you a review.`,
        link: `/myProfile`,
        data: { bookingId, reviewerId: currentUserId, requestId, plantId, rating },
      });

      setAlreadyReviewed(true);
      alert("Review submitted successfully!");
      onClose();
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Error submitting review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getRatingText = (rating) => {
    switch (rating) {
      case 1:
        return "Poor";
      case 2:
        return "Fair";
      case 3:
        return "Good";
      case 4:
        return "Very Good";
      case 5:
        return "Excellent";
      default:
        return "Select a rating";
    }
  };

  return (
    <div className="leave-review-modal-overlay">
      <div className="leave-review-modal">
        <div className="modal-header">
          <div className="header-content">
            <div className="header-icon">
              <Star size={24} />
            </div>
            <div>
              <h2>Leave a Review</h2>
              <p>Share your experience with the sitter</p>
            </div>
          </div>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="sitter-info">
            <div className="sitter-avatar">
              {sitter.profilePic ? (
                <img src={sitter.profilePic} alt={sitter.fullName} />
              ) : (
                <User size={24} />
              )}
            </div>
            <div className="sitter-details">
              <span className="sitter-label">Reviewing</span>
              <span className="sitter-name">{sitter.fullName || "the sitter"}</span>
            </div>
          </div>

          {alreadyReviewed && (
            <div className="already-reviewed-banner">
              <CheckCircle size={20} />
              <span>You have already reviewed this booking</span>
            </div>
          )}

          <div className="rating-section">
            <div className="rating-header">
              <MessageSquare size={18} />
              <span className="rating-label">Your Rating</span>
            </div>
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={36}
                  className={`star-icon ${(hoverRating || rating) >= star ? "active" : ""}`}
                  onMouseEnter={() => !alreadyReviewed && setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => !alreadyReviewed && setRating(star)}
                  style={{ cursor: alreadyReviewed ? "not-allowed" : "pointer" }}
                />
              ))}
            </div>
            <div className="rating-text">
              {getRatingText(hoverRating || rating)}
            </div>
          </div>

          <div className="comment-section">
            <div className="comment-header">
              <MessageSquare size={18} />
              <label htmlFor="review-comment">Your Review</label>
            </div>
            <textarea
              id="review-comment"
              className="review-textarea"
              placeholder="Tell us about your experience with this sitter. How well did they care for your plants? Would you recommend them to others?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={alreadyReviewed}
              rows={5}
            />
            <div className="character-count">
              {comment.length} characters
            </div>
          </div>

          <div className="modal-footer">
            <button className="cancel-button" onClick={onClose}>
              <span>Cancel</span>
            </button>
            <button
              className="submit-button"
              onClick={handleSubmit}
              disabled={submitting || alreadyReviewed || !rating || !comment.trim()}
            >
              {submitting ? (
                <>
                  <div className="spinner"></div>
                  <span>Submitting...</span>
                </>
              ) : alreadyReviewed ? (
                <>
                  <CheckCircle size={18} />
                  <span>Already Reviewed</span>
                </>
              ) : (
                <>
                  <Star size={18} />
                  <span>Submit Review</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveReviewModal;