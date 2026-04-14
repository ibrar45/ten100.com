const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth.middleware');
const { z } = require('zod');
const requireRole = require('../../middleware/role.middleware');
const controller = require('./chat.controller');
const { validateBody } = require('../../middleware/validate.middleware');

router.use(authMiddleware);

const startSchema = z.object({
  listingType: z.enum(['property', 'hostel']),
  listingId: z.string().min(1),
});

const messageSchema = z.object({
  chatId: z.string().min(1),
  text: z.string().trim().min(1),
});

router.post(
    '/start',
    requireRole('TT', 'ADMIN'),
    validateBody(startSchema),
    controller.start
);

router.get('/mine', controller.listMine);

router.post(
    '/messages',
    validateBody(messageSchema),
    controller.send
);

router.get('/:chatId/messages', controller.listChatMessages);
module.exports = router;

