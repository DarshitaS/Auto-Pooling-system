import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rideAPI } from '../../services/api';
import './Rides.css';

const RideRequest = () => {
  const [formData, setFormData] = useState({
    pickupLat: '',
    pickupLng: '',
    destLat: '',
    destLng: '',
    requestedTime: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const rideData = {
        pickupLocation: {
          type: 'Point',
          coordinates: [parseFloat(formData.pickupLng), parseFloat(formData.pickupLat)]
        },
        destinationLocation: {
          type: 'Point',
          coordinates: [parseFloat(formData.destLng), parseFloat(formData.destLat)]
        },
        requestedTime: formData.requestedTime || new Date().toISOString()
      };

      await rideAPI.createRideRequest(rideData);
      alert('Ride request created successfully!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to create ride request');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData({
          ...formData,
          pickupLat: position.coords.latitude.toString(),
          pickupLng: position.coords.longitude.toString()
        });
      });
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  return (
    <div className="ride-request-container">
      <div className="ride-request-card">
        <header className="card-header">
          <h2>Request a Ride</h2>
          <button onClick={() => navigate('/dashboard')} className="back-btn">
            ← Back to Dashboard
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="ride-form">
          <div className="location-section">
            <h3>Pickup Location</h3>
            <div className="location-inputs">
              <div className="form-group">
                <label>Latitude:</label>
                <input
                  type="number"
                  name="pickupLat"
                  value={formData.pickupLat}
                  onChange={handleChange}
                  step="any"
                  required
                  placeholder="e.g., 12.9716"
                />
              </div>
              <div className="form-group">
                <label>Longitude:</label>
                <input
                  type="number"
                  name="pickupLng"
                  value={formData.pickupLng}
                  onChange={handleChange}
                  step="any"
                  required
                  placeholder="e.g., 77.5946"
                />
              </div>
            </div>
            <button 
              type="button" 
              onClick={getCurrentLocation}
              className="location-btn"
            >
              📍 Use Current Location
            </button>
          </div>

          <div className="location-section">
            <h3>Destination</h3>
            <div className="location-inputs">
              <div className="form-group">
                <label>Latitude:</label>
                <input
                  type="number"
                  name="destLat"
                  value={formData.destLat}
                  onChange={handleChange}
                  step="any"
                  required
                  placeholder="e.g., 12.9352"
                />
              </div>
              <div className="form-group">
                <label>Longitude:</label>
                <input
                  type="number"
                  name="destLng"
                  value={formData.destLng}
                  onChange={handleChange}
                  step="any"
                  required
                  placeholder="e.g., 77.6200"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Preferred Time (Optional):</label>
            <input
              type="datetime-local"
              name="requestedTime"
              value={formData.requestedTime}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="submit-btn"
          >
            {loading ? 'Creating Request...' : 'Create Ride Request'}
          </button>
        </form>

        <div className="help-text">
          <p><strong>Tip:</strong> You can use online tools to find latitude/longitude coordinates, or use the "Use Current Location" button for pickup.</p>
        </div>
      </div>
    </div>
  );
};

export default RideRequest;
