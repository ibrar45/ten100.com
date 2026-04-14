const chatservice = require('./chats.service');

async function start (req, res) {
    try {
        const chat = await chatservice.startChat({
            tenantId: req.user.id,
            listingType: req.validatedBody.listingType,
            listingId: req.validatedBody.listingId
        });
        return res.status(201).json(chat);
    } catch (err) {
        console.error('Error starting chat', err.message);
        return res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
    }
}

async function send (req, res) {
    try {
        const message = await chatservice.sendMessage({
            chatId: req.validatedBody.chatId,
            senderId: req.user.id,  
            text: req.validatedBody.text
        });
        return res.status(201).json(message);
    } catch (err) {
        console.error('Error sending message', err.message);
        return res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
    }
}   

async function listMine (req, res) {
    try {
        const chats = await chatservice.listMyChats(req.user.id);
        return res.json(chats);
    }
    catch (err) {
        console.error('Error listing chats', err.message);
        return res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
    }   
}

async function listChatMessages (req, res) {
    try {
        const messages = await chatservice.listMessages({
            chatId: req.params.chatId,
            userId: req.user.id,
        });
        return res.json(messages);
    } catch (err) {
        console.error('Error listing messages', err.message);
        return res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
    }
}

module.exports = {
    start,
    send,
    listMine,
    listChatMessages
};
