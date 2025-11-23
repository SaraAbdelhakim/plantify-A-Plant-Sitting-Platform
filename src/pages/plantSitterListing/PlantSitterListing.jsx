import React, { useState, useEffect, useRef } from "react";
import { MapPin, Search } from "lucide-react";
import PlantSitterCard from "./PlantSitterCard";
import SendRequestModal from "./SendRequestModal";
import "./PlantSitterListing.scss";
import { getAllUsers } from "../../firebase/users";
import { useAuth } from "../../contexts/AuthContext";
import { useRequest } from "../../contexts/RequestContext";
import { createNotification } from "../../firebase/notification";
import { 
  collection, 
  doc,
  getDoc, 
  setDoc 
} from "firebase/firestore";
import { db } from "../../config/firebase";
import { useLocation, useNavigate } from "react-router-dom";
import { Autocomplete } from "@react-google-maps/api";

const PlantSitterListing = () => {
  const { currentUser } = useAuth();
  const { userRequests = [], loading: requestsLoading } = useRequest();
  const locationHook = useLocation();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useState({
    location: "",
    searchTerm: "",
  });

  const [sitters, setSitters] = useState([]);
  const [filteredSitters, setFilteredSitters] = useState([]);
  const [selectedSitter, setSelectedSitter] = useState(null);
  const [showModal, setShowModal] = useState(false);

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
      setSearchParams((prev) => ({ ...prev, location: typed }));
      return;
    }

    const locationName = place.formatted_address || place.name || "";
    setSearchParams((prev) => ({ ...prev, location: locationName }));
  };

  const getLocationText = (loc) => {
    if (!loc) return "";
    if (typeof loc === "string") return loc;
    return loc.formatted || [loc.city, loc.country].filter(Boolean).join(", ");
  };

  useEffect(() => {
    const qs = new URLSearchParams(locationHook.search);
    const loc = qs.get("location") || "";
    if (loc) {
      setSearchParams((prev) => ({ ...prev, location: loc }));
    }
  }, [locationHook.search]);

  useEffect(() => {
  const fetchSitters = async () => {
    try {
      let users = await getAllUsers();

      // exclude the signed-in user if there is one
      if (currentUser?.uid) {
        users = users.filter((u) => u.id !== currentUser.uid);
      }

      setSitters(users);
      setFilteredSitters(users);
    } catch (error) {
      console.error("Error fetching sitters:", error);
    }
  };

  // always fetch sitters whether the visitor is logged in or not
  fetchSitters();
  }, [currentUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams((prev) => ({ ...prev, [name]: value }));
  };

  const runFilter = () => {
    const loc = (searchParams.location || "").trim().toLowerCase();
    const term = (searchParams.searchTerm || "").trim().toLowerCase();

    const filtered = sitters.filter((sitter) => {
      const sitterLocationText = getLocationText(sitter.location).toLowerCase();
      const sitterName = (sitter.fullName || "").toLowerCase();
      const sitterBio = (sitter.bio || "").toLowerCase();

      const matchesLocation = loc ? sitterLocationText.includes(loc) : true;
      const matchesSearch = term ? sitterName.includes(term) || sitterBio.includes(term) : true;
      
      return matchesLocation && matchesSearch;
    });

    setFilteredSitters(filtered);
  };

  useEffect(() => {
    runFilter();
  }, [sitters, searchParams.location, searchParams.searchTerm]);

  const handleSearch = () => runFilter();

  const handleSendRequest = (sitter) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (requestsLoading) {
      alert("Loading your requests, please wait...");
      return;
    }

    const openRequests = userRequests.filter((r) => r.status === "open");
    if (!openRequests.length) {
      alert("You don't have any open requests. Please create one first.");
      return;
    }

    setSelectedSitter(sitter);
    setShowModal(true);
  };

const handleConfirmSend = async (requestId, sitter) => {
  try {
    const requestRef = doc(db, "requests", requestId);
    const requestSnap = await getDoc(requestRef);

    if (!requestSnap.exists()) {
      alert("Request not found!");
      return;
    }

    const requestData = requestSnap.data();

    const newBookingRef = doc(collection(db, "bookings"));
    await setDoc(newBookingRef, {
      createdAt: new Date(),
      status: "pending",
      ownerId: requestData.ownerId,
      requestId,
      sitterId: sitter.id,
      plantId: requestData.plantId,
      startDate: requestData.startDate,
      endDate: requestData.endDate,
    });

    try {
      const fmt = (d) => {
        if (!d) return "";
        if (typeof d?.toDate === "function") return d.toDate().toLocaleDateString();
        const dd = new Date(d);
        return isNaN(dd.getTime()) ? "" : dd.toLocaleDateString();
      };
      const start = fmt(requestData.startDate);
      const end = fmt(requestData.endDate);

      await createNotification(sitter.id, {
        type: "booking_request",
        title: "New booking request",
        message: start && end
          ? `You have a new booking request for ${start} – ${end}.`
          : "You have a new booking request.",
        link: `/bookingRequests`,
        data: {
          bookingId: newBookingRef.id,
          requestId,
          ownerId: requestData.ownerId,
          plantId: requestData.plantId,
        },
      });
    } catch (notifError) {
      console.error("Error creating notification:", notifError);
    }

    alert("Booking request sent successfully!");
    setShowModal(false);
  } catch (error) {
    console.error("Error creating booking:", error);
    alert("Failed to send booking request. Try again.");
  }
};


  return (
    <div className="plant-sitter-listing">
      <aside className="search-sidebar">
        <h2>Find a Plant Sitter</h2>
        <div className="search-form">
          <div className="form-group">
            <label htmlFor="location">
              <MapPin size={16} /> Location
            </label>

            {/* Autocomplete location input */}
            <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
              <input
                ref={inputRef}
                type="text"
                id="location"
                name="location"
                placeholder="Enter city or country (e.g., Budapest, Hungary)"
                value={searchParams.location}
                onChange={(e) =>
                  setSearchParams((prev) => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
              />
            </Autocomplete>
          </div>

          <div className="form-group">
            <label htmlFor="searchTerm">
              <Search size={16} /> Search
            </label>
            <input
              type="text"
              id="searchTerm"
              name="searchTerm"
              placeholder="Search by name or keywords"
              value={searchParams.searchTerm}
              onChange={handleInputChange}
            />
          </div>

          <button className="search-button" onClick={handleSearch}>
            Search Plant Sitters
          </button>
        </div>
      </aside>

      {/* Sitters List */}
      <main className="sitter-listings">
        <div className="listings-header">
          <h1>Available Plant Sitters</h1>
          <p>{filteredSitters.length} sitters found</p>
        </div>

        <div className="sitters-grid">
          {filteredSitters.map((sitter) => (
            <PlantSitterCard
              key={sitter.id}
              sitter={sitter}
              onSendRequest={handleSendRequest}
            />
          ))}
        </div>
      </main>

      {showModal && selectedSitter && (
        <SendRequestModal
          isOpen={showModal}
          sitter={selectedSitter}
          ownerRequests={userRequests}
          onClose={() => setShowModal(false)}
          onSend={handleConfirmSend}
        />
      )}
    </div>
  );
};

export default PlantSitterListing;
