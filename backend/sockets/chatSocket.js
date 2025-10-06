const Chat = require('../models/Chat');
const Pool = require('../models/Pool');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'yoursecretkey';

module.exports = (io) => {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);

    // Join pool room
    socket.on('join_pool', async (poolId) => {
      try {
        // Verify user is part of this pool
        const pool = await Pool.findById(poolId).populate('rideRequests');
        const userInPool = pool.rideRequests.some(ride => 
          ride.user.toString() === socket.userId
        );

        if (userInPool) {
          socket.join(`pool_${poolId}`);
          socket.currentPool = poolId;
          console.log(`User ${socket.userId} joined pool ${poolId}`);
          
          // Send recent chat history
          const recentChats = await Chat.find({ pool: poolId })
            .populate('sender', 'name')
            .sort({ timestamp: -1 })
            .limit(20);
          
          socket.emit('chat_history', recentChats.reverse());
        } else {
          socket.emit('error', 'You are not part of this pool');
        }
      } catch (error) {
        console.error('Join pool error:', error);
        socket.emit('error', 'Failed to join pool');
      }
    });

    // Handle sending messages
    socket.on('send_message', async (data) => {
      try {
        const { poolId, message } = data;

        if (!socket.currentPool || socket.currentPool !== poolId) {
          socket.emit('error', 'Not joined to this pool');
          return;
        }

        // Save message to database
        const newChat = new Chat({
          pool: poolId,
          sender: socket.userId,
          message: message
        });

        await newChat.save();
        await newChat.populate('sender', 'name');

        // Broadcast message to all users in the pool
        io.to(`pool_${poolId}`).emit('new_message', {
          id: newChat._id,
          pool: poolId,
          sender: newChat.sender,
          message: newChat.message,
          timestamp: newChat.timestamp
        });

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', 'Failed to send message');
      }
    });

    // Handle leaving pool
    socket.on('leave_pool', (poolId) => {
      socket.leave(`pool_${poolId}`);
      socket.currentPool = null;
      console.log(`User ${socket.userId} left pool ${poolId}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });
};
