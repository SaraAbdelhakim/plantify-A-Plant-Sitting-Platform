import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Leaf, User, MapPin, CircleAlert as AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Autocomplete } from '@react-google-maps/api';
import { uploadImage } from '../../firebase/storage';
import { useAuth } from '../../contexts/AuthContext';
import './Signup.scss';

const Signup = () => {
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [locationText, setLocationText] = useState('');
  const [locationObj, setLocationObj] = useState(null);

  const [profilePicFile, setProfilePicFile] = useState(null);

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const { signup, signInWithGoogle, createUserProfile } = useAuth();

  // Google Autocomplete
  const autoRef = useRef(null);
  const onLoad = (autocomplete) => (autoRef.current = autocomplete);
  const onPlaceChanged = () => {
    const ac = autoRef.current;
    if (!ac) return;
    const place = ac.getPlace();
    if (!place) return;

    const components = place.address_components || [];
    const city =
      components.find((c) => c.types.includes('locality'))?.long_name ||
      components.find((c) => c.types.includes('administrative_area_level_1'))?.long_name ||
      '';
    const country = components.find((c) => c.types.includes('country'))?.long_name || '';
    const formatted = place.formatted_address || [city, country].filter(Boolean).join(', ');

    setLocationText(formatted);
    setLocationObj({ city, country, formatted });
    if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.displayName.trim()) newErrors.displayName = 'Full name is required';
    else if (formData.displayName.trim().length < 2) newErrors.displayName = 'Name must be at least 2 characters';

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (!locationText.trim()) newErrors.location = 'Location is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleLocationTyping = (e) => {
    setLocationText(e.target.value);
    setLocationObj(null);
    if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    setProfilePicFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const structuredLocation =
        locationObj?.formatted
          ? locationObj
          : { city: '', country: '', formatted: locationText.trim() };

      const baseProfileData = {
        displayName: formData.displayName.trim(),
        location: structuredLocation,
      };

      const user = await signup(formData.email, formData.password, baseProfileData);

      if (profilePicFile && user?.uid) {
        const url = await uploadImage(profilePicFile, user.uid);

        await createUserProfile(user.uid, {
          email: user.email,
          fullName: baseProfileData.displayName,
          location: structuredLocation,
          bio: '',
          profilePic: url,
          // stats will default inside createUserProfile if not provided
        });
      }

      navigate('/');
    } catch (error) {
      console.error('Signup error:', error);
      let errorMessage = 'Account creation failed. Please try again.';
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'An account with this email already exists.'; break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address.'; break;
        case 'auth/operation-not-allowed':
          errorMessage = 'Email/password accounts are not enabled.'; break;
        case 'auth/weak-password':
          errorMessage = 'Password is too weak. Please choose a stronger password.'; break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection.'; break;
        default:
          errorMessage = error.message || 'Account creation failed. Please try again.';
      }
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    setErrors({});
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error('Google sign up error:', error);
      setErrors({ general: 'Google sign up failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        <div className="signup-header">
          <div className="logo-section">
            <Leaf className="logo-icon" size={32} />
            <h1>plant-ify</h1>
          </div>
          <h2>Join Our Community</h2>
          <p>Connect with plant lovers and start caring for plants in your area</p>
        </div>

        <form onSubmit={handleSubmit} className="signup-form">
          {errors.general && (
            <div className="error-banner">
              <AlertCircle size={16} />
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="displayName">Full Name</label>
            <div className="input-wrapper">
              <User className="input-icon" size={20} />
              <input
                type="text"
                id="displayName"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                className={errors.displayName ? 'error' : ''}
                disabled={isLoading}
                autoComplete="name"
              />
            </div>
            {errors.displayName && <span className="error-message">{errors.displayName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                className={errors.email ? 'error' : ''}
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="profilePic">Profile picture (optional)</label>
            <div className="input-wrapper file-input-wrapper">
              <ImageIcon className="input-icon" size={20} />
              <input
                type="file"
                id="profilePic"
                name="profilePic"
                accept="image/*"
                onChange={handleProfilePicChange}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create a password"
                  className={errors.password ? 'error' : ''}
                  disabled={isLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  disabled={isLoading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={20} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  className={errors.confirmPassword ? 'error' : ''}
                  disabled={isLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  disabled={isLoading}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <div className="input-wrapper">
              <MapPin className="input-icon" size={20} />
              <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={locationText}
                  onChange={handleLocationTyping}
                  placeholder="City, Country (e.g., Budapest, Hungary)"
                  className={errors.location ? 'error' : ''}
                  disabled={isLoading}
                  autoComplete="address-level2"
                />
              </Autocomplete>
            </div>
            {errors.location && <span className="error-message">{errors.location}</span>}
          </div>

          <button 
            type="submit" 
            className={`signup-button ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="signup-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="login-link">
              Sign in here
            </Link>
          </p>
          
          <div className="divider">
            <span>or continue with</span>
          </div>
          
          <div className="social-signup">
            <button 
              type="button"
              className="social-button google"
              onClick={handleGoogleSignUp}
              disabled={isLoading}
            >
              <img src="/img/google.png" alt="Google" />
              Google
            </button>
          </div>
        </div>
      </div>
      
      <div className="signup-background">
        <div className="background-overlay"></div>
        <img 
          src="/img/still-life-with-indoor-plants.jpg" 
          alt="Plants background" 
          className="background-image"
        />
      </div>
    </div>
  );
};

export default Signup;
