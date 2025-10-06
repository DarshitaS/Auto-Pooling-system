const express = require('express');
const router = express.Router();
const RideRequest = require('../models/RideRequest');

// Create Ride Request
exports.createRideRequest = async (req, res) => {
  try {
    const { pickupLocation, destinationLocation, requestedTime } = req.body;

    const newRide = new RideRequest({
      user: req.user, // from auth middleware
      pickupLocation,
      destinationLocation,
      requestedTime
    });

    await newRide.save();
    res.status(201).json(newRide);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// Get Rides of logged-in User
exports.getMyRides = async (req, res) => {
  try {
    const rides = await RideRequest.find({ user: req.user });
    res.json(rides);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
module.exports = router;