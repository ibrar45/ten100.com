const mongoose = require('mongoose');

const subHomeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    bedrooms: { type: Number, default: 1, min: 0 },
    rent: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['available', 'in-use'],
      default: 'available'
    }
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, required: true },
    propertyType: {
      type: String,
      enum: ['full_home', 'portion_wise', 'apartment'],
      required: true
    },
    floorNumber: { type: Number, min: 0 },
    apartmentNumber: { type: String },
    bedrooms: { type: Number, min: 0 },
    monthlyRent: { type: Number, min: 0 },
    ownerContactEncrypted: { type: String, required: true },
    status: {
      type: String,
      enum: ['available', 'in-use'],
      default: 'available'
    },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    images: [{ type: String }],
    subHomes: [subHomeSchema]
  },
  { timestamps: true }
);

propertySchema.index(
  { owner: 1, title: 1, address: 1, city: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null } }
);

module.exports = mongoose.model('Property', propertySchema);