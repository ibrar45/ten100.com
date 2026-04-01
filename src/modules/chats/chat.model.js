const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  listingType: {
    type: String,
    enum: ['property', 'hostel'],
    required: true
  },
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  }
}, { timestamps: true });
chatSchema.index({ participants: 1,listingType : 1, listingId: 1 }, { unique: true });   

module.exports = mongoose.model('Chat', chatSchema);