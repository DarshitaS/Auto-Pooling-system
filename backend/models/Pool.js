const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PoolSchema = new Schema({
  rideRequests: [{ type: Schema.Types.ObjectId, ref: 'RideRequest' }], // All pooled ride requests
  driver: { type: Schema.Types.ObjectId, ref: 'User' },
  route: { type: Object }, // Store route details (e.g., polyline, stops)
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pool', PoolSchema);
