const mongoose = require('mongoose');

const rentalAgreementSchema = new mongoose.Schema(
  {
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listingType: {
      type: String,
      enum: ['property', 'hostel'],
      required: true
    },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' },
    roomNumber: { type: String },
    durationYears: { type: Number, enum: [1, 2, 4], required: true },
    monthlyRent: { type: Number, required: true, min: 0 },
    startDate: { type: Date, required: true },
    tenantCnicEncrypted: { type: String, required: true },
    emergencyContactEncrypted: { type: String, required: true },
  },
  { timestamps: true }
);

rentalAgreementSchema.index({ owner: 1, createdAt: -1 });
rentalAgreementSchema.index({ property: 1 });
rentalAgreementSchema.index({ hostel: 1 });

module.exports = mongoose.model('RentalAgreement', rentalAgreementSchema);