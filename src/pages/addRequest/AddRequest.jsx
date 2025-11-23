import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useRequest } from "../../contexts/RequestContext";
import { db } from "../../config/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { 
  ArrowLeft, 
  Leaf, 
  MapPin, 
  Calendar, 
  FileText, 
  Plus,
  ChevronDown,
  Clock
} from "lucide-react";
import { Autocomplete } from "@react-google-maps/api";
import "./AddRequest.scss";

const AddRequest = () => {
  const { currentUser } = useAuth();
  const { createRequest } = useRequest();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(false);

  // Location as typed text + structured object
  const [locationText, setLocationText] = useState("");
  const [locationObj, setLocationObj] = useState(null);

  const [formData, setFormData] = useState({
    plantId: "",
    startDate: "",
    endDate: "",
    notes: "",
  });

  const navigate = useNavigate();

  // Google Autocomplete refs/handlers
  const autoRef = useRef(null);
  const onLoad = (autocomplete) => (autoRef.current = autocomplete);
  const onPlaceChanged = () => {
    const ac = autoRef.current;
    if (!ac) return;
    const place = ac.getPlace();
    if (!place) return;

    const components = place.address_components || [];
    const city =
      components.find((c) => c.types.includes("locality"))?.long_name ||
      components.find((c) => c.types.includes("administrative_area_level_1"))?.long_name ||
      "";
    const country = components.find((c) => c.types.includes("country"))?.long_name || "";
    const formatted = place.formatted_address || [city, country].filter(Boolean).join(", ");

    setLocationText(formatted);
    setLocationObj({ city, country, formatted });
  };

  useEffect(() => {
    const fetchPlants = async () => {
      if (!currentUser?.uid) return;
      const snapshot = await getDocs(
        query(collection(db, "plants"), where("ownerId", "==", currentUser.uid))
      );
      setPlants(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };
    fetchPlants();
  }, [currentUser]);

  const selectedPlant = plants.find((p) => p.id === formData.plantId);

  const daysBetween = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    return Math.max(0, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;

    // Basic validation
    if (!formData.plantId) {
      alert("Please select a plant."); return;
    }
    if (!locationText.trim()) {
      alert("Please choose a location."); return;
    }
    if (!formData.startDate || !formData.endDate) {
      alert("Please select a start and end date."); return;
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert("End date must be after start date."); return;
    }

    setLoading(true);
    try {
      // Use structured location if user selected from Autocomplete; otherwise fallback to text
      const location =
        locationObj?.formatted
          ? locationObj
          : { city: "", country: "", formatted: locationText.trim() };

      // Prepare the request payload
      const payload = {
        ownerId: currentUser.uid,
        plantId: formData.plantId,
        location,
        startDate: formData.startDate,
        endDate: formData.endDate,
        notes: formData.notes?.trim() || "",
        status: "open",
        createdAt: new Date(),
      };

      await createRequest(payload);
      navigate("/myRequests");
    } catch (error) {
      console.error("Error creating request:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-request">
      <div className="container">
        <div className="breadcrumb">
          <button className="back-button" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
            Back to My Requests
          </button>
        </div>

        <div className="page-header">
          <div className="header-content">
            <div className="title-section">
              <h1>🌿 Create New Request</h1>
              <p>Find a caring sitter for your beloved plant</p>
            </div>
            <div className="header-icon">
              <Plus size={32} />
            </div>
          </div>
        </div>

        <div className="form-container">
          <form onSubmit={handleSubmit} className="request-form">
            <div className="form-section">
              <h3>
                <Leaf size={20} />
                Plant Selection
              </h3>
              
              <div className="form-group">
                <label htmlFor="plantId">Choose Your Plant</label>
                <div className="select-wrapper">
                  <select
                    id="plantId"
                    required
                    value={formData.plantId}
                    onChange={(e) => setFormData({ ...formData, plantId: e.target.value })}
                  >
                    <option value="">Select a plant from your collection</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.type})
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={20} className="select-icon" />
                </div>
                
                {selectedPlant && (
                  <div className="plant-preview">
                    <img 
                      src={selectedPlant.image || "/img/default-plant.jpg"} 
                      alt={selectedPlant.name}
                    />
                    <div className="plant-info">
                      <h4>{selectedPlant.name}</h4>
                      <p>{selectedPlant.type}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="form-section">
              <h3>
                <MapPin size={20} />
                Location Details
              </h3>
              
              <div className="form-group">
                <label htmlFor="location">Where is your plant located?</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  {/* Google Places Autocomplete */}
                  <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                    <input
                      id="location"
                      type="text"
                      required
                      value={locationText}
                      onChange={(e) => {
                        setLocationText(e.target.value);
                        setLocationObj(null); // user is typing; not a selected place yet
                      }}
                      placeholder="e.g., Budapest, Hungary"
                    />
                  </Autocomplete>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>
                <Calendar size={20} />
                Care Period
              </h3>
              
              <div className="date-row">
                <div className="form-group">
                  <label htmlFor="startDate">Start Date</label>
                  <div className="input-wrapper">
                    <Calendar size={18} className="input-icon" />
                    <input
                      id="startDate"
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="endDate">End Date</label>
                  <div className="input-wrapper">
                    <Clock size={18} className="input-icon" />
                    <input
                      id="endDate"
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {formData.startDate && formData.endDate && (
                <div className="duration-info">
                  <Clock size={16} />
                  <span>Duration: {daysBetween(formData.startDate, formData.endDate)} days</span>
                </div>
              )}
            </div>

            <div className="form-section">
              <h3>
                <FileText size={20} />
                Additional Information
              </h3>
              
              <div className="form-group">
                <label htmlFor="notes">Special Instructions (Optional)</label>
                <div className="textarea-wrapper">
                  <FileText size={18} className="textarea-icon" />
                  <textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any special care instructions, feeding schedule, or important notes for the sitter..."
                    rows={4}
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Creating Request...
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    Create Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddRequest;
