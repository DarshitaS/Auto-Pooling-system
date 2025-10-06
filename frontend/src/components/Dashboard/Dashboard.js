import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { rideAPI, poolAPI } from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [rides, setRides] = useState([]);
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [ridesResponse, poolsResponse] = await Promise.all([
        rideAPI.getMyRides(),
        poolAPI.getMyPools()
      ]);
      
      setRides(ridesResponse.data);
      setPools(poolsResponse.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchToPool = async () => {
    try {
      const response = await poolAPI.matchToPool();
      if (response.data.success) {
        alert('Pool created successfully!');
        loadDashboardData(); // Refresh data
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      alert('Failed to create pool. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
        <div className="header-actions">
          <span className="user-role">Role: {user.role}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="action-buttons">
          <Link to="/request-ride" className="action-btn primary">
            Request New Ride
          </Link>
          <button onClick={handleMatchToPool} className="action-btn secondary">
            Find Pool Match
          </button>
        </div>

        <div className="dashboard-sections">
          <section className="dashboard-section">
            <h2>My Ride Requests</h2>
            {rides.length === 0 ? (
              <p>No ride requests yet. <Link to="/request-ride">Create one!</Link></p>
            ) : (
              <div className="rides-list">
                {rides.map(ride => (
                  <div key={ride._id} className="ride-card">
                    <div className="ride-status">{ride.status}</div>
                    <p><strong>From:</strong> {ride.pickupLocation.coordinates.join(', ')}</p>
                    <p><strong>To:</strong> {ride.destinationLocation.coordinates.join(', ')}</p>
                    <p><strong>Requested:</strong> {new Date(ride.requestedTime).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-section">
            <h2>My Pools</h2>
            {pools.length === 0 ? (
              <p>No pools yet. Create a ride request and find matches!</p>
            ) : (
              <div className="pools-list">
                {pools.map(pool => (
                  <div key={pool._id} className="pool-card">
                    <div className="pool-header">
                      <span className="pool-status">{pool.status}</span>
                      <span className="pool-riders">{pool.rideRequests.length} riders</span>
                    </div>
                    {pool.estimatedDistance && (
                      <p><strong>Distance:</strong> {pool.estimatedDistance.toFixed(2)} km</p>
                    )}
                    {pool.estimatedTime && (
                      <p><strong>Duration:</strong> {pool.estimatedTime.toFixed(0)} minutes</p>
                    )}
                    <div className="pool-actions">
                      <Link to={`/pools/${pool._id}`} className="view-btn">View Pool</Link>
                      <Link to={`/chat/${pool._id}`} className="chat-btn">Chat</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
