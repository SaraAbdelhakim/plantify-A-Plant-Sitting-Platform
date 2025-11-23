import React, { useState, useEffect } from "react";
import { X, User, Leaf, Calendar, AlertCircle } from "lucide-react";
import { usePlantContext } from "../../contexts/PlantContext";
import "./SendRequestModal.scss";

const SendRequestModal = ({ isOpen, onClose, sitter, ownerRequests = [], onSend }) => {
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  if (!isOpen) return null;
  const { getPlantById } = usePlantContext();

  // Get only open requests
  const openRequests = ownerRequests.filter(req => req.status === "open");

  const handleSend = () => {
    if (!selectedRequestId) return;
    onSend(selectedRequestId, sitter);
  };

  return (
    <div className="send-request-modal-overlay">
      <div className="send-request-modal">
        <div className="modal-header">
          <div className="header-content">
            <div className="sitter-info">
              <div className="sitter-avatar">
                <User size={24} />
              </div>
              <div>
                <h2>{sitter.fullName}</h2>
                <p>Send a plant sitting request</p>
              </div>
            </div>
          </div>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {openRequests.length > 0 ? (
            <>
              <div className="section-header">
                <Leaf size={20} />
                <h3>Select a Request</h3>
              </div>
              <div className="request-list">
                {openRequests.map((req) => {
                  const requestPlant = getPlantById(req.plantId);
                  
                  return (
                    <div key={req.id} className="request-item">
                      <label className="request-label">
                        <input
                          type="radio"
                          name="selectedRequest"
                          value={req.id}
                          checked={selectedRequestId === req.id}
                          onChange={() => setSelectedRequestId(req.id)}
                        />
                        <div className="request-content">
                          <div className="plant-name">
                            <Leaf size={18} />
                            {requestPlant?.name || "Unnamed Plant"}
                          </div>
                          <div className="date-range">
                            <Calendar size={16} />
                            {req.startDate} – {req.endDate}
                          </div>
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <AlertCircle size={48} />
              <h3>No Open Requests</h3>
              <p>You don't have any open requests. Please create one first to send to a sitter.</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="send-button"
            onClick={handleSend}
            disabled={!selectedRequestId}
          >
            <Leaf size={18} />
            Send Request
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendRequestModal;