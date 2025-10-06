const axios = require('axios');

// You can use Google Maps API, Mapbox, or other mapping services
// For this example, we'll use Google Maps Directions API

class RouteService {
  constructor() {
    // Add your Google Maps API key to .env file
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY || 'your-api-key-here';
    this.baseUrl = 'https://maps.googleapis.com/maps/api/directions/json';
  }

  // Generate optimized route for pooled rides
  async generateOptimizedRoute(rideRequests) {
    try {
      if (!rideRequests || rideRequests.length === 0) {
        throw new Error('No ride requests provided');
      }

      // Extract pickup and destination coordinates
      const waypoints = [];
      const destinations = [];

      rideRequests.forEach(ride => {
        // Add pickup location as waypoint
        const pickup = ride.pickupLocation.coordinates;
        waypoints.push(`${pickup[1]},${pickup[0]}`); // lat,lng format

        // Add destination
        const dest = ride.destinationLocation.coordinates;
        destinations.push(`${dest[1]},${dest[0]}`);
      });

      // Use first pickup as origin and optimize the route
      const origin = waypoints[0];
      const waypointStr = waypoints.slice(1).join('|');
      const destination = destinations[destinations.length - 1]; // Last destination

      const params = {
        origin: origin,
        destination: destination,
        waypoints: `optimize:true|${waypointStr}|${destinations.slice(0, -1).join('|')}`,
        key: this.apiKey,
        mode: 'driving'
      };

      const response = await axios.get(this.baseUrl, { params });

      if (response.data.status === 'OK') {
        const route = response.data.routes[0];
        return {
          success: true,
          route: {
            distance: route.legs.reduce((total, leg) => total + leg.distance.value, 0),
            duration: route.legs.reduce((total, leg) => total + leg.duration.value, 0),
            polyline: route.overview_polyline.points,
            steps: route.legs,
            waypoint_order: route.waypoint_order
          }
        };
      } else {
        throw new Error(`Google Maps API error: ${response.data.status}`);
      }

    } catch (error) {
      console.error('Route generation error:', error);
      return {
        success: false,
        error: error.message,
        route: this.generateMockRoute(rideRequests) // Fallback to mock route
      };
    }
  }

  // Mock route for testing without API key
  generateMockRoute(rideRequests) {
    const totalDistance = Math.random() * 20 + 5; // 5-25 km
    const totalTime = Math.random() * 45 + 15; // 15-60 minutes

    return {
      distance: totalDistance * 1000, // Convert to meters
      duration: totalTime * 60, // Convert to seconds
      polyline: 'mock_polyline_string',
      steps: rideRequests.map((ride, index) => ({
        step: index + 1,
        instruction: `Stop ${index + 1}: Pick up/Drop off`,
        location: ride.pickupLocation
      }))
    };
  }
}

module.exports = new RouteService();
