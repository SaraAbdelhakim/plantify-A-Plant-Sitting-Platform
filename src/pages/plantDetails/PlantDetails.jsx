import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import {
  ArrowLeft,
  MapPin,
  Droplets,
  Sun,
  FileText,
  Leaf,
  AlertCircle,
  MessageSquare,
  Star,
  Check
} from "lucide-react";
import "./PlantDetails.scss";

const getLocationText = (loc) => {
  if (!loc) return "Not set";
  if (typeof loc === "string") return loc;
  return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ") || "Not set";
};

const PlantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plant, setPlant] = useState(null);
  const [owner, setOwner] = useState(null);
  const [activeTab, setActiveTab] = useState("description");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPlantAndOwner = async () => {
      try {
        setLoading(true);
        // Fetch plant
        const plantRef = doc(db, "plants", id);
        const plantSnap = await getDoc(plantRef);
        if (!plantSnap.exists()) {
          setError("Plant not found");
          return;
        }

        const plantData = { id: plantSnap.id, ...plantSnap.data() };
        setPlant(plantData);

        // Fetch owner by ownerId
        if (plantData.ownerId) {
          const ownerRef = doc(db, "users", plantData.ownerId);
          const ownerSnap = await getDoc(ownerRef);
          if (ownerSnap.exists()) {
            setOwner(ownerSnap.data());
          }
        }
      } catch (err) {
        console.error("Error fetching plant or owner:", err);
        setError("Failed to load plant details");
      } finally {
        setLoading(false);
      }
    };

    fetchPlantAndOwner();
  }, [id]);

  if (loading) {
    return (
      <div className="plant-details">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <h2>Loading plant details...</h2>
        </div>
      </div>
    );
  }

  if (error || !plant) {
    return (
      <div className="plant-details">
        <div className="error-container">
          <AlertCircle className="error-icon" size={64} />
          <h2>{error || "Plant not found!"}</h2>
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} /> Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="plant-details">
      <div className="breadcrumb">
        <button className="back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} /> Back to Plants
        </button>
      </div>

      <div className="plant-header">
        <div className="image-container">
          <img src={plant.image || "/img/default-plant.jpg"} alt={plant.name} />
          <div className="image-overlay">
            <div className="plant-type-badge">
              <Leaf size={16} />
              {plant.type}
            </div>
          </div>
        </div>

        <div className="plant-info">
          <div className="header-content">
            <div className="title-section">
              <h1>{plant.name}</h1>
              <p className="plant-type">Type: {plant.type}</p>
            </div>
          </div>

          <p className="description">{plant.description}</p>

          {/* Owner Info */}
          {owner && (
            <div className="owner-info">
              <div className="owner-photo">
                <img
                  src={owner.profilePic || "/img/default-user.png"}
                  alt={owner.fullName}
                />
              </div>
              <div className="owner-details">
                <h4>{owner.fullName}</h4>
                <div className="owner-meta">
                  <MapPin size={16} />
                  <span>{getLocationText(owner.location)}</span>
                </div>
                <div className="owner-stats">
                  <Star size={14} className="star-icon" />
                  <span>
                    {owner.stats?.averageRating
                      ? `${owner.stats.averageRating}`
                      : "No ratings yet"}
                  </span>
                  <span> · {owner.stats?.plantsSat || 0} plants cared for</span>
                </div>
              </div>
            </div>
          )}

          <button
            className="contact-owner-btn"
            onClick={() => navigate(`/profile/${plant.ownerId}`)}
          >
            <MessageSquare size={20} />
            Owner Profile
          </button>
        </div>
      </div>

      {/* 🪴 Tabs */}
      <div className="tabs">
        <span
          className={activeTab === "description" ? "active" : ""}
          onClick={() => setActiveTab("description")}
        >
          <FileText size={18} /> Description
        </span>
        <span
          className={activeTab === "care" ? "active" : ""}
          onClick={() => setActiveTab("care")}
        >
          <Droplets size={18} /> Care Instructions
        </span>
        <span
          className={activeTab === "notes" ? "active" : ""}
          onClick={() => setActiveTab("notes")}
        >
          <Leaf size={18} /> Notes
        </span>
      </div>

      <div className="tab-content">
        {activeTab === "description" && (
          <div className="content-section">
            <h3>About {plant.name}</h3>
            <p>{plant.description}</p>
          </div>
        )}

        {activeTab === "care" && (
          <div className="content-section">
            <h3>Care Instructions</h3>
            <div className="care-grid">
              <div className="care-item">
                <Droplets size={24} />
                <div>
                  <h4>Watering</h4>
                  <p>{plant.watering || "Water when soil is dry"}</p>
                </div>
              </div>
              <div className="care-item">
                <Sun size={24} />
                <div>
                  <h4>Sunlight</h4>
                  <p>{plant.sunlight || "Prefers bright, indirect light"}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "notes" && (
          <div className="content-section">
            <h3>Additional Notes</h3>
            <p>{plant.notes || "No additional notes provided."}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlantDetails;