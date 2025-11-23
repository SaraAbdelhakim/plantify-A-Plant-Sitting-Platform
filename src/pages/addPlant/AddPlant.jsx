import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Upload, Droplets, Sun, FileText, ArrowLeft, Save, X } from 'lucide-react';
import "./AddPlant.scss";
import { useAuth } from "../../contexts/AuthContext";
import { usePlants } from "../../contexts/PlantContext"; 
import { uploadImage } from "../../firebase/storage";

const plantTypes = [
  'Succulent', 'Fern', 'Orchid', 'Cactus', 'Palm',
  'Flowering Plant', 'Herb', 'Vine', 'Bonsai', 'Air Plant', 'Other'
];

const AddPlant = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { addNewPlant } = usePlants();

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    description: '',
    image: null,
    watering: '',
    sunlight: '',
    notes: '',
  });

  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Plant name is required';
    if (!formData.type) newErrors.type = 'Plant type is required';
    if (!formData.description) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image size should be less than 5MB' }));
        return;
      }
      setFormData(prev => ({ ...prev, image: file }));
      setPreviewUrl(URL.createObjectURL(file));
      if (errors.image) {
        setErrors(prev => ({ ...prev, image: '' }));
      }
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image: null }));
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert('You must be logged in to add a plant');

    if (!validateForm()) return;

    setLoading(true);

    try {
      let imageUrl = "";

      if (formData.image && currentUser?.uid) {
        imageUrl = await uploadImage(formData.image, currentUser.uid);
      }

      await addNewPlant({
        ownerId: currentUser.uid,
        name: formData.name,
        type: formData.type,
        description: formData.description,
        image: imageUrl,
        watering: formData.watering,
        sunlight: formData.sunlight,
        notes: formData.notes,
      });

      alert('Plant added successfully!');
      navigate('/myPlants');
    } catch (error) {
      console.error('Error adding plant:', error);
      alert('Failed to add plant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-plant-container">
      <div className="add-plant-header">
        <button className="back-button" onClick={() => navigate('/myPlants')}>
          <ArrowLeft size={20} />
          <span>Back to My Plants</span>
        </button>
      </div>

      <div className="add-plant-card">
        <div className="card-header">
          <div className="header-icon">
            <Leaf size={32} />
          </div>
          <h1>Add a New Plant</h1>
          <p>Provide details about your plant for proper care</p>
        </div>

        <form onSubmit={handleSubmit} className="add-plant-form">
          {/* Plant Photo */}
          <div className="form-section">
            <label className="section-label">Plant Photo</label>
            <div className="photo-upload">
              {previewUrl ? (
                <div className="photo-preview">
                  <img src={previewUrl} alt="Plant preview" />
                  <button
                    type="button"
                    className="remove-photo"
                    onClick={handleRemoveImage}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="upload-area">
                  <input
                    type="file"
                    id="plant-image"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="plant-image" className="upload-label">
                    <Upload size={32} />
                    <span className="upload-text">Drop your image here or click to browse</span>
                    <span className="upload-hint">PNG, JPG up to 5MB</span>
                  </label>
                </div>
              )}
              {formData.image && !previewUrl && (
                <div className="file-info">
                  <Leaf size={16} />
                  <span>{formData.image.name}</span>
                </div>
              )}
            </div>
            {errors.image && <span className="error-message">{errors.image}</span>}
          </div>

          {/* Plant Name */}
          <div className="form-section">
            <label className="section-label">
              <Leaf size={18} />
              <span>Plant Name</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Fiddle Leaf Fig"
              className={`form-input ${errors.name ? 'error' : ''}`}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          {/* Plant Type */}
          <div className="form-section">
            <label className="section-label">
              <Leaf size={18} />
              <span>Plant Type</span>
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className={`form-select ${errors.type ? 'error' : ''}`}
            >
              <option value="">Select plant type</option>
              {plantTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.type && <span className="error-message">{errors.type}</span>}
          </div>

          {/* Description */}
          <div className="form-section">
            <label className="section-label">
              <FileText size={18} />
              <span>Description</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your plant..."
              rows={4}
              className={`form-textarea ${errors.description ? 'error' : ''}`}
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          {/* Care Instructions Grid */}
          <div className="care-grid">
            <div className="form-section">
              <label className="section-label">
                <Droplets size={18} />
                <span>Watering</span>
              </label>
              <input
                type="text"
                name="watering"
                value={formData.watering}
                onChange={handleInputChange}
                placeholder="e.g., Every 3 days"
                className="form-input"
              />
            </div>

            <div className="form-section">
              <label className="section-label">
                <Sun size={18} />
                <span>Sunlight</span>
              </label>
              <input
                type="text"
                name="sunlight"
                value={formData.sunlight}
                onChange={handleInputChange}
                placeholder="e.g., Indirect light"
                className="form-input"
              />
            </div>
          </div>

          {/* Additional Notes */}
          <div className="form-section">
            <label className="section-label">
              <FileText size={18} />
              <span>Additional Notes</span>
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Any other care details..."
              rows={3}
              className="form-textarea"
            />
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/myPlants')}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="save-button" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner"></div>
                  <span>Adding Plant...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Add Plant</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlant;