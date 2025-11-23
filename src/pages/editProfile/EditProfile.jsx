import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Upload, MapPin, User, FileText } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { Autocomplete } from "@react-google-maps/api";
import { db } from "../../config/firebase";
import { uploadImage } from "../../firebase/storage";
import { useAuth } from "../../contexts/AuthContext";
import "./EditProfile.scss";

function getLocationString(loc) {
  if (!loc) return "";
  if (typeof loc === "string") return loc;
  return (
    loc.formatted ||
    [loc.city, loc.country].filter(Boolean).join(", ") ||
    ""
  );
}

function normalizeLocation(loc) {
  if (!loc) return null;
  if (typeof loc === "string") {
    return {
      formatted: loc,
      city: "",
      country: "",
    };
  }
  return {
    formatted: loc.formatted || getLocationString(loc),
    city: loc.city || "",
    country: loc.country || "",
  };
}

function extractLocationFromPlace(place) {
  if (!place) return null;

  const formatted = place.formatted_address || place.name || "";

  let city = "";
  let country = "";

  if (Array.isArray(place.address_components)) {
    for (const comp of place.address_components) {
      if (comp.types.includes("locality") || comp.types.includes("postal_town")) {
        city = comp.long_name;
      }
      if (comp.types.includes("country")) {
        country = comp.long_name;
      }
    }
  }

  return {
    formatted,
    city,
    country,
  };
}

function buildLocationForFirestore(value) {
  if (!value || !value.trim()) return null;
  return {
    formatted: value.trim(),
    city: "",
    country: "",
  };
}

const EditProfile = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();

  const [formData, setFormData] = useState({
    fullName: userProfile?.fullName || "",
    bio: userProfile?.bio || "",
    location: getLocationString(userProfile?.location),
  });

  const [locationObj, setLocationObj] = useState(
    normalizeLocation(userProfile?.location)
  );

  const [profilePic, setProfilePic] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(userProfile?.profilePic || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const autoRef = useRef(null);
  const inputRef = useRef(null);

  const onLoad = (autocomplete) => {
    autoRef.current = autocomplete;
  };

  const onPlaceChanged = () => {
    const ac = autoRef.current;
    if (!ac) return;

    const place = ac.getPlace();
    if (!place) {
      const typed = inputRef.current?.value || "";
      setFormData((prev) => ({ ...prev, location: typed }));
      setLocationObj(buildLocationForFirestore(typed));
      return;
    }

    const loc = extractLocationFromPlace(place);
    if (!loc) return;

    setFormData((prev) => ({ ...prev, location: loc.formatted }));
    setLocationObj(loc);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "location") {
      setLocationObj(buildLocationForFirestore(value));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }
      setProfilePic(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let profilePicUrl = userProfile?.profilePic;

      if (profilePic && currentUser?.uid) {
        profilePicUrl = await uploadImage(profilePic, currentUser.uid);
      }

      const locationData =
        locationObj || buildLocationForFirestore(formData.location);

      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, {
        fullName: formData.fullName,
        bio: formData.bio,
        location: locationData,
        ...(profilePicUrl && { profilePic: profilePicUrl }),
      });

      alert("Profile updated successfully!");
      navigate("/myProfile");
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-container">
      <div className="edit-profile-header">
        <button className="back-button" onClick={() => navigate("/myProfile")}>
          <ArrowLeft size={20} />
          <span>Back to Profile</span>
        </button>
      </div>

      <div className="edit-profile-card">
        <div className="card-header">
          <h1>Edit Profile</h1>
          <p>Update your personal information</p>
        </div>

        <form onSubmit={handleSubmit} className="edit-form">
          {/* Profile Picture */}
          <div className="form-section">
            <label className="section-label">Profile Picture</label>
            <div className="profile-pic-upload">
              <div className="current-pic">
                <img
                  src={previewUrl || "/img/default-avatar.jpg"}
                  alt="Profile"
                />
              </div>
              <div className="upload-controls">
                <input
                  type="file"
                  id="profile-pic"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="profile-pic" className="upload-button">
                  <Upload size={18} />
                  <span>Change Photo</span>
                </label>
                <p className="upload-hint">PNG, JPG up to 5MB</p>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div className="form-section">
            <label className="section-label">
              <User size={18} />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="form-input"
            />
          </div>

          {/* Location with Google Autocomplete */}
          <div className="form-section">
            <label className="section-label">
              <MapPin size={18} />
              <span>Location</span>
            </label>
            <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
              <input
                ref={inputRef}
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, Country"
                className="form-input"
              />
            </Autocomplete>
          </div>

          {/* Bio */}
          <div className="form-section">
            <label className="section-label">
              <FileText size={18} />
              <span>Bio</span>
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about yourself..."
              rows={5}
              className="form-textarea"
            />
            <div className="character-count">
              {formData.bio.length} / 500 characters
            </div>
          </div>

          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/myProfile")}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="save-button" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
