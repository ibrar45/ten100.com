const mongoose = require('mongoose');
const Chat = require('./chat.model');
const Message = require('./message.model');
const Property = require('../property/property.model');
const Hostel = require('../hostels/hostel.model');


// get existing chat for a user and a property/hostel
async function getListeningOwner( listingType, listingId) {
      if (!mongoose.Types.ObjectId.isValid(listingId)) return null;
    // Validate listingType and listingId
    if (listingType === 'property') {
        const property= await Property.findById(listingId).select('owner');
        return property ? property.owner : null;
    } else if (listingType === 'hostel') {
        const hostel= await Hostel.findById(listingId).select('owner');
        return hostel ? hostel.owner : null;
    }
    return null;
}
// is existing 
function isParticipant(chat, userId){ 
    return chat.participants.some((p)=> String(p)===String(userId))
}

async function startChat({ tenantId, listingType, listingId }) {
  const ownerId = await getListeningOwner(listingType, listingId);
  if (!ownerId) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }
  if (String(ownerId) === String(tenantId)) {
    const err = new Error('You cannot chat on your own listing');
    err.statusCode = 400;
    throw err;
  }
  let chat = await Chat.findOne({
    listingType,
    listingId,
    participants: { $all: [tenantId, ownerId], $size: 2 }
  }).populate('participants', 'username email role');
  if (!chat) {
    chat = await Chat.create({
      participants: [tenantId, ownerId],
      listingType,
      listingId
    });
    chat = await Chat.findById(chat._id).populate('participants', 'username email role');
  }
  return chat;
}

async function sendMessage({ chatId, senderId, text }) {
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const err = new Error('Chat not found');
    err.statusCode = 404;
    throw err;
  }
  if (!isParticipant(chat, senderId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  const message = await Message.create({
    chat: chatId,
    sender: senderId,
    text
  });
  return Message.findById(message._id).populate('sender', 'username email role');
}
// List my chats
async function listMyChats(userId) {
  return Chat.find({ participants: userId })
    .populate('participants', 'username email role')
    .sort({ updatedAt: -1 });
}
// List messages for a chat (participant only)
async function listMessages({ chatId, userId }) {
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const err = new Error('Chat not found');
    err.statusCode = 404;
    throw err;
  }
  if (!isParticipant(chat, userId)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  return Message.find({ chat: chatId })
    .populate('sender', 'username email role')
    .sort({ createdAt: 1 });
}
module.exports = {
  startChat,
  sendMessage,
  listMyChats,
  listMessages,
  isParticipant
};

