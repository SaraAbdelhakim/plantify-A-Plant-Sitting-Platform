import React from 'react';
import { MapPin, Star, MessageCircle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PlantSitterCard = ({ sitter, onSendRequest }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/profile/${sitter.id}`)
  };

  const getLocationText = (loc) => {
  if (!loc) return "Not set";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Not set";
};

  return (
    <div className="sitter-card">
      <div className="sitter-header">
        <img
          src={sitter.profilePic || '/img/default-avatar.jpg'}
          alt={sitter.fullName || 'Sitter'}
          className="sitter-avatar"
        />
        <div className="sitter-info">
          <h3>{sitter.fullName || 'Unnamed Sitter'}</h3>
        </div>
        <div className="rating">
          <Star size={16} className="star-icon" />
          <span>{sitter.stats?.averageRating ?? 0}</span>
          <span className="reviews-count">
            ({sitter.stats?.totalReviews ?? 0} reviews)
          </span>
        </div>
      </div>

      <div className="sitter-body">
        <p className="sitter-description">{sitter.bio || 'No description provided.'}</p>
        <div className="info-row">
          <MapPin size={16} />
          <span>{getLocationText(sitter.location)}</span>
        </div>
      </div>

      <div className="sitter-actions">
        <button className="action-button details" onClick={handleViewDetails}>
          <ExternalLink size={16} />
          Details
        </button>
        <button
          className="action-button send-request"
          onClick={() => onSendRequest?.(sitter)}
        >
          Send Request
        </button>
      </div>
    </div>
  );
};

export default PlantSitterCard;
