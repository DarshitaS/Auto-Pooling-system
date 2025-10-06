import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { poolAPI } from '../../services/api';
import './Pools.css';

const PoolView = () => {
  const { poolId } = useParams();
  const [pool, setPool] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadPool();
  }, [poolId]);

  const loadPool = async () => {
    try {
      const response = await poolAPI.getMyPools();
      const foundPool = response.data.find(p => p._id === poolId);
      setPool(foundPool);
    } catch (error) {
      console.error('Failed to load pool:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading pool details...</div>;
  }

  if (!pool) {
    return (
      <div className="pool-not-found">
        <h2>Pool not found</h2>
        <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="pool-view-container">
      <div className="pool-view-card">
        <header className="card-header">
          <h2>Pool Details</h2>
          <button onClick={() => navigate('/dashboard')} className="back-btn">
            ← Back to Dashboard
          </button>
        </header>

        <div className="pool-info">
          <div className="pool-status-badge">{pool.status}</div>
          <div className="pool-stats">
            <div className="stat">
              <span className="stat-label">Riders:</span>
              <span className="stat-value">{pool.rideRequests.length}</span>
            </div>
            {pool.estimatedDistance && (
              <div className="stat">
                <span className="stat-label">Distance:</span>
                <span className="stat-value">{pool.estimatedDistance.toFixed(2)} km</span>
              </div>
            )}
            {pool.estimatedTime && (
              <div className="stat">
                <span className="stat-label">Duration:</span>
                <span className="stat-value">{pool.estimatedTime.toFixed(0)} min</span>
              </div>
            )}
          </div>
        </div>

        <section className="riders-section">
          <h3>Pool Members</h3>
          <div className="riders-list">
            {pool.rideRequests.map((ride, index) => (
              <div key={ride._id} className="rider-card">
                <div className="rider-info">
                  <h4>{ride.user.name}</h4>
                  <p className="rider-email">{ride.user.email}</p>
                </div>
                <div className="ride-details">
                  <div className="location">
                    <span className="location-label">From:</span>
                    <span className="coordinates">
                      {ride.pickupLocation.coordinates[1].toFixed(4)}, {ride.pickupLocation.coordinates[0].toFixed(4)}
                    </span>
                  </div>
                  <div className="location">
                    <span className="location-label">To:</span>
                    <span className="coordinates">
                      {ride.destinationLocation.coordinates[1].toFixed(4)}, {ride.destinationLocation.coordinates[0].toFixed(4)}
                    </span>
                  </div>
                  <div className="ride-time">
                    Requested: {new Date(ride.requestedTime).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {pool.route && (
          <section className="route-section">
            <h3>Route Information</h3>
            <div className="route-info">
              <p>Route has been optimized for all pickup and drop-off points.</p>
              {pool.route.steps && (
                <div className="route-steps">
                  <h4>Route Steps:</h4>
                  <ol>
                    {pool.route.steps.map((step, index) => (
                      <li key={index}>{step.instruction || `Step ${index + 1}`}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="pool-actions">
          <button 
            onClick={() => navigate(`/chat/${poolId}`)}
            className="chat-btn-large"
          >
            💬 Open Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default PoolView;
