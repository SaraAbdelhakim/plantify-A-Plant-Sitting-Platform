import React, { useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { Autocomplete } from "@react-google-maps/api";
import "./HomeSearch.scss";

const HomeSearch = () => {
  const [location, setLocation] = useState("");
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
    if (!place) return;

    const locationName = place.formatted_address || place.name || "";
    setLocation(locationName);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const typed = inputRef.current?.value || "";
    const finalLocation = location || typed;

    if (!finalLocation.trim()) {
      setError("Please enter a location to search.");
      return;
    }

    setError("");
    const params = new URLSearchParams({ location: finalLocation });
    window.location.href = `/plantSitterListing?${params.toString()}`;
  };

  return (
    <div className="home-search">
      <div className="search-container">
        <h1>Find the Perfect Plant Sitter</h1>
        <p>Connect with experienced plant sitters in your area</p>

        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <MapPin size={20} />
            <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search a location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Autocomplete>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="search-button">
            <Search size={20} />
            Search Plant Sitter
          </button>
        </form>
      </div>
    </div>
  );
};

export default HomeSearch;
