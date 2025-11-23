import React, { useEffect, useState } from "react";
import { Star, User, MessageSquare, Calendar } from "lucide-react";
import { useReviewContext } from "../../contexts/ReviewContext";
import { useUserContext } from "../../contexts/UserContext";
import "./ReviewList.scss";

const ReviewList = ({ userId }) => {
  const { fetchReviewsByUser } = useReviewContext();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getUserById } = useUserContext();

  useEffect(() => {
    if (!userId) return;

    const loadReviews = async () => {
      console.log("Fetching reviews for user:", userId);
      setLoading(true);
      try {
        const userReviews = await fetchReviewsByUser(userId);
        setReviews(userReviews);
      } catch (error) {
        console.error("Error fetching reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, [userId]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "Recently";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="review-list">
        <div className="loading-state">
          <div className="spinner"></div>
          <span>Loading reviews...</span>
        </div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="review-list">
        <div className="empty-state">
          <div className="empty-icon">
            <Star size={48} />
          </div>
          <h3>No Reviews Yet</h3>
          <p>This user hasn't received any reviews yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="review-list">
      <div className="review-list-header">
        <Star size={20} />
        <h3>Reviews ({reviews.length})</h3>
      </div>

      <div className="reviews-container">
        {reviews.map((review) => {
          const reviewer = getUserById(review.reviewerId) || {};

          return (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {reviewer.profilePic ? (
                      <img src={reviewer.profilePic} alt={reviewer.fullName} />
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <div className="reviewer-details">
                    <h4>{reviewer.fullName || "Anonymous"}</h4>
                    <div className="rating">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          size={16}
                          className={`star-icon ${i <= review.rating ? "filled" : ""}`}
                          fill={i <= review.rating ? "#fbbf24" : "none"}
                          stroke={i <= review.rating ? "#fbbf24" : "#d1d5db"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="review-date">
                  <Calendar size={14} />
                  <span>{formatDate(review.createdAt)}</span>
                </div>
              </div>

              <div className="review-body">
                <MessageSquare size={16} />
                <p className="review-comment">{review.comment}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewList;