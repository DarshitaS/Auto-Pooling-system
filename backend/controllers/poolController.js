const Pool = require('../models/Pool');
const RideRequest = require('../models/RideRequest');
const routeService = require('../services/routeService');

// Update the matchRidesToPool function
exports.matchRidesToPool = async (req, res) => {
  try {
    const userId = req.user;
    
    const userRide = await RideRequest.findOne({ 
      user: userId, 
      status: 'pending' 
    }).populate('user');

    if (!userRide) {
      return res.status(404).json({ msg: 'No pending ride request found' });
    }

    const maxDistance = 5000;
    
    const nearbyRides = await RideRequest.find({
      _id: { $ne: userRide._id },
      status: 'pending',
      pickupLocation: {
        $near: {
          $geometry: userRide.pickupLocation,
          $maxDistance: maxDistance
        }
      }
    }).populate('user').limit(3);

    if (nearbyRides.length > 0) {
      const allRides = [userRide, ...nearbyRides];
      
      // Generate optimized route
      const routeResult = await routeService.generateOptimizedRoute(allRides);
      
      const pooledRides = allRides.map(ride => ride._id);
      
      const newPool = new Pool({
        rideRequests: pooledRides,
        status: 'active',
        route: routeResult.route,
        estimatedDistance: routeResult.route.distance / 1000, // Convert to km
        estimatedTime: routeResult.route.duration / 60 // Convert to minutes
      });

      await newPool.save();

      await RideRequest.updateMany(
        { _id: { $in: pooledRides } },
        { status: 'pooled' }
      );

      const populatedPool = await Pool.findById(newPool._id)
        .populate({
          path: 'rideRequests',
          populate: { path: 'user', select: 'name email' }
        });

      res.json({
        success: true,
        message: 'Pool created successfully with optimized route',
        pool: populatedPool,
        totalRiders: pooledRides.length,
        routeGenerated: routeResult.success
      });

    } else {
      res.json({
        success: false,
        message: 'No compatible rides found nearby',
        userRide: userRide
      });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Keep the getUserPools function as is
exports.getUserPools = async (req, res) => {
  try {
    const userId = req.user;

    const userRides = await RideRequest.find({ user: userId });
    const rideIds = userRides.map(ride => ride._id);

    const pools = await Pool.find({
      rideRequests: { $in: rideIds }
    }).populate({
      path: 'rideRequests',
      populate: { path: 'user', select: 'name email' }
    });

    res.json(pools);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};
