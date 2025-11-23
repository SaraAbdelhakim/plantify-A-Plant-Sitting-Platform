import React, { useState } from 'react';
import { MapPin, Mail, Calendar, Star, Edit, LogOut, Lock, Leaf as Plants, Users, Clock } from 'lucide-react';
import "./MyProfile.scss";
import { useAuth } from "../../contexts/AuthContext";
import ReviewList from "../../components/reviewList/ReviewList";
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="stat-card">
    <Icon size={24} className="stat-icon" />
    <div className="stat-content">
      <h3>{value}</h3>
      <p>{label}</p>
    </div>
  </div>
);

const getLocationText = (loc) => {
  if (!loc) return "Not set";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Not set";
};

const MyProfile = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile, logout } = useAuth();

  if (!currentUser || !userProfile) {
    return <div className="loading">Loading profile...</div>;
  }

  const handleEditProfile = () => {
    navigate('/editProfile');
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const user = userProfile;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-info">
          <img
            src={user.profilePic || "/img/default-avatar.jpg"}
            alt={user.fullName}
            className="profile-avatar"
          />
          <div className="profile-details">
            <h1>{user.fullName}</h1>
            <div className="profile-meta">
              <div className="info-item">
                <MapPin size={16} />
                <span>{getLocationText(user.location)}</span>
              </div>
              <div className="info-item">
                <Calendar size={16} />
                <span>
                  Joined{" "}
                  {user.joinedAt?.toDate
                    ? user.joinedAt.toDate().toLocaleDateString()
                    : new Date(user.joinedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <p className="bio">{user.bio || "No bio yet."}</p>
            <div className="contact-info">
              <div className="info-item">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="action-button edit" onClick={handleEditProfile}>
            <Edit size={16} /> Edit Profile
          </button>
          <button className="action-button logout" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Plants} label="Plants Sat" value={user.stats?.plantsSat || 0} />
        <StatCard icon={Clock} label="Active Bookings" value={user.stats?.activeBookings || 0} />
        <StatCard icon={Star} label="Average Rating" value={user.stats?.averageRating || 0} />
        <StatCard icon={Users} label="Total Reviews" value={user.stats?.totalReviews || 0} />
      </div>

      <div className="reviews-section">
        <h2>My Reviews</h2>
        <ReviewList userId={currentUser.uid} />
      </div>
    </div>
  );
};

export default MyProfile;
