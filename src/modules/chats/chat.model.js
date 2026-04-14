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
  },
  chatKey: {
  type: String,
  required: true,
  unique: true
}
}, { timestamps: true });
chatSchema.index({ listingType: 1, listingId: 1 });

module.exports = mongoose.model('Chat', chatSchema);