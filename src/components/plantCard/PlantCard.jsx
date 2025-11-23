import React from 'react'
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

import "./PlantCard.scss"

import { MapPin, Leaf, Calendar } from "lucide-react";


const PlantCard = ({item}) => {

    const navigate = useNavigate();

    const handleViewDetails = () => {
      navigate(`/plantDetails/${item.id}`)
    }

  const handleCardClick = (e) => {
    // Prevent navigation when clicking the button
    if (e.target.closest('.plant-card__button')) {
      return;
    }
    handleViewDetails();
  };

    return (
    <div className="plant-card" onClick={handleCardClick}>
      <div className="plant-card__image-container">
        <img
          src={item.image || "/img/default-plant.jpg"}
          alt={item.name}
          className="plant-card__image"
        />
        <div className="plant-card__overlay">
          <span className="plant-card__type-badge">
            <Leaf size={14} />
            {item.type}
          </span>
        </div>
      </div>

      <div className="plant-card__content">
        <div className="plant-card__header">
          <h3 className="plant-card__name">{item.name}</h3>
          {item.isAvailable && (
            <span className="plant-card__status">Available</span>
          )}
        </div>

        <p className="plant-card__description">
          {item.description?.substring(0, 80) || "Beautiful plant looking for a caring sitter."}
          {item.description?.length > 80 && "..."}
        </p>

        <div className="plant-card__details">
          {item.location && (
            <div className="plant-card__detail">
              <MapPin size={14} />
              <span>{item.location}</span>
            </div>
          )}
          {item.duration && (
            <div className="plant-card__detail">
              <Calendar size={14} />
              <span>{item.duration}</span>
            </div>
          )}
        </div>

        {item.ownerName && (
          <div className="plant-card__owner">
            <span>by {item.ownerName}</span>
          </div>
        )}
      </div>

      <div className="plant-card__actions">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleViewDetails();
          }}
          className="plant-card__button"
        >
          View Details
        </button>
      </div>
    </div>
  );
};



export default PlantCard