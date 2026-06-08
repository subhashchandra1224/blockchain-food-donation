const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
  onChainId: { type: Number, required: true },
  name: { type: String, required: true },
  description: { type: String },
  quantity: { type: String, required: true },
  location: { type: String, default: 'Local Partner Restaurant' },
  transactionHash: { type: String },
  imageUrl: { type: String },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  donorWallet: { type: String },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ngoWallet: { type: String },
  status: { type: String, default: 'available' }, // available, requested, collected
  pinHash: { type: String },
  plainPin: { type: String },
  expiryDate: { type: Date },
  availableFrom: { type: String }, // e.g., "09:30 PM"
  availableUntil: { type: String },
  isRecurring: { type: Boolean, default: false },
  isEmergency: { type: Boolean, default: false },
  aiPrediction: {
    safeHours: { type: Number },
    priorityLevel: { type: String },
    consumptionWindow: { type: String }
  },
  rating: { type: Number },
  review: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Listing', ListingSchema);
