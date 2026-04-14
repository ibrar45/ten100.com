const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true },
    bedType: {
      type: String,
      enum: ['1-bed', '2-bed', '3-bed'],
      required: true
    },
    attachedWashroom: { type: Boolean, default: false },
    pricePerBed: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['available', 'in-use'],
      default: 'available'
    }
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
    totalRooms: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['available', 'in-use'],
      default: 'available'
    },
    images: [{ type: String }],
    rooms: [roomSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hostel', hostelSchema);