const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RideRequestSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  pickupLocation: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  destinationLocation: {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  requestedTime: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'pooled', 'completed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

RideRequestSchema.index({ pickupLocation: '2dsphere' });
RideRequestSchema.index({ destinationLocation: '2dsphere' });

module.exports = mongoose.model('RideRequest', RideRequestSchema);
