const express= require('express');
const app= express();
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const server = http.createServer(app);
require('dotenv').config();
const mongoose = require('mongoose');


const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const rideRoutes = require('./routes/ride');
const poolRoutes = require('./routes/pool');
const chatRoutes = require('./routes/chat');




mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000", // Your React frontend URL
    methods: ["GET", "POST"]
  }
});

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/pools', poolRoutes);
app.use('/api/chat', chatRoutes);


app.get('/api/health', (req,res)=> {
    res.json({status: "backend is running!" });
});

require('./sockets/chatSocket')(io);
const PORT = process.env.PORT || 5000;
app.listen(PORT,() =>{
    console.log(`Server running on port ${PORT}`);
});