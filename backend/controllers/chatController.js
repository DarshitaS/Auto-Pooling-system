const Chat = require('../models/Chat');
const Pool = require('../models/Pool');

// Get chat history for a pool
exports.getChatHistory = async (req, res) => {
  try {
    const { poolId } = req.params;
    const userId = req.user;

    // Verify user is part of the pool
    const pool = await Pool.findById(poolId).populate('rideRequests');
    const userInPool = pool.rideRequests.some(ride => 
      ride.user.toString() === userId
    );

    if (!userInPool) {
      return res.status(403).json({ msg: 'Access denied to this pool' });
    }

    const chats = await Chat.find({ pool: poolId })
      .populate('sender', 'name email')
      .sort({ timestamp: 1 });

    res.json(chats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};
