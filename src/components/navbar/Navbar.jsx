import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import NotificationBell from "../notificationBell/NotificationBell";
import { 
  Leaf, 
  Search, 
  Users, 
  Calendar, 
  AlertCircle, 
  Sprout, 
  PlusCircle, 
  ClipboardList, 
  MessageCircle, 
  User, 
  LogOut,
  ChevronDown
} from "lucide-react";
import "./Navbar.scss";

const Navbar = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);

  const menuRef = useRef(null);

  const isActive = () => setActive(window.scrollY > 0);

  useEffect(() => {
    window.addEventListener("scroll", isActive);
    return () => window.removeEventListener("scroll", isActive);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const getUserInitials = () => {
    if (userProfile?.fullName) {
      return userProfile.fullName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (currentUser?.displayName) {
      return currentUser.displayName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (currentUser?.email) {
      return currentUser.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className={active ? "navbar active" : "navbar"}>
      <div className="container">
        <div className="logo">
          <Link to="/" className="link">
            <div className="logo-icon">
              <Leaf size={28} />
            </div>
            <span className="text">plant-ify.</span>
          </Link>
        </div>

        <div className="links">
          <Link className="link nav-item" to="/plants">
            <Search size={18} />
            <span>All Plants</span>
          </Link>
          <Link className="link nav-item" to="/plantSitterListing">
            <Users size={18} />
            <span>Find a Sitter</span>
          </Link>
          {currentUser && <NotificationBell />}
          {currentUser ? (
            <div className='user' ref={menuRef}>
              <button
                type="button"
                className="user-trigger"
                onClick={() => setOpen((v) => !v)}
              >
                <div className="user-avatar">
                  {userProfile?.profilePic ? (
                    <img src={userProfile.profilePic} alt="Profile" />
                  ) : (
                    <span>{getUserInitials()}</span>
                  )}
                </div>
                <span className="user-name">
                  {userProfile?.fullName || currentUser?.displayName || currentUser?.email}
                </span>
                <ChevronDown size={18} className={`chevron ${open ? 'open' : ''}`} />
              </button>

              {open && (
                <div className="options">
                  <div className="options-header">
                    <User size={16} />
                    <span>My Account</span>
                  </div>
                  
                  <div className="options-section">
                    <span className="section-title">Bookings</span>
                    <Link className="link option-item" to="/myBookings" onClick={() => setOpen(false)}>
                      <Calendar size={16} />
                      <span>My Bookings</span>
                    </Link>
                    <Link className="link option-item" to="/bookingRequests" onClick={() => setOpen(false)}>
                      <AlertCircle size={16} />
                      <span>Booking Requests</span>
                    </Link>
                  </div>

                  <div className="options-section">
                    <span className="section-title">Plants</span>
                    <Link className="link option-item" to="/myPlants" onClick={() => setOpen(false)}>
                      <Sprout size={16} />
                      <span>My Plants</span>
                    </Link>
                    <Link className="link option-item" to="/addPlant" onClick={() => setOpen(false)}>
                      <PlusCircle size={16} />
                      <span>Add a Plant</span>
                    </Link>
                  </div>

                  <div className="options-section">
                    <span className="section-title">Requests</span>
                    <Link className="link option-item" to="/myRequests" onClick={() => setOpen(false)}>
                      <ClipboardList size={16} />
                      <span>My Requests</span>
                    </Link>
                    <Link className="link option-item" to="/addRequest" onClick={() => setOpen(false)}>
                      <PlusCircle size={16} />
                      <span>Add a Request</span>
                    </Link>
                  </div>

                  <div className="options-divider"></div>

                  <Link className="link option-item" to="/myProfile" onClick={() => setOpen(false)}>
                    <User size={16} />
                    <span>My Profile</span>
                  </Link>
                  
                  <span className="link option-item logout" onClick={handleLogout}>
                    <LogOut size={16} />
                    <span>Logout</span>
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link className="link login-link" to="/login">Login</Link>
              <Link to="/signup">
                <button className="join-button">
                  <Leaf size={16} />
                  <span>Join</span>
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
