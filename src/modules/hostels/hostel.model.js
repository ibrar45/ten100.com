const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true },
    capacity: { type: Number, default: 1 },
    rent: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true }
  },
  { _id: false }
);

const hostelSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, required: true },
    images: [{ type: String }],
    rooms: [roomSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hostel', hostelSchema);