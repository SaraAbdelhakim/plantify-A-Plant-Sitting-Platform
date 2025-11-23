import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MapPin, Mail, Calendar, Star, Leaf as Plants, Users, Clock } from "lucide-react";
import "./profile.scss";
import { useUserContext } from "../../contexts/UserContext";
import ReviewList from "../../components/reviewList/ReviewList";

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

const Profile = () => {
  const { id } = useParams(); 
  const { getUserById } = useUserContext();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getUserById(id);
        setUser(userData);
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };

    if (id) fetchUser();
  }, [id, getUserById]);

  if (!user) {
    return <div className="loading">Loading profile...</div>;
  }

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
      </div>

      <div className="stats-grid">
        <StatCard icon={Plants} label="Plants Sat" value={user.stats?.plantsSat || 0} />
        <StatCard icon={Clock} label="Active Bookings" value={user.stats?.activeBookings || 0} />
        <StatCard icon={Star} label="Average Rating" value={user.stats?.averageRating || 0} />
        <StatCard icon={Users} label="Total Reviews" value={user.stats?.totalReviews || 0} />
      </div>

      <div className="reviews-section">
        <h2>Reviews for {user.fullName}</h2>
        <ReviewList userId={id} />
      </div>
    </div>
  );
};

export default Profile;