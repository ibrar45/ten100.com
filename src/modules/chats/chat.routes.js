const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth.middleware');
const {body, validationResult} = require('express-validator');
const requireRole = require('../../middleware/role.middleware');
const controller = require('./chat.controller');
router.post('/start',
    
    requireRole('tenant')
    , [body('listingType').isIn(['property', 'hostel']).withMessage('Invalid listing type'),
    body('listingId').isIn(['property', 'hostel']).withMessage('Invalid listing ID')],
    (req, res,next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        return chatcontroller.start(req, res, next);
    }
   
);
router.get('/mine', controller.listMine);
router.post(
  '/:chatId/messages',
  [body('text').trim().notEmpty().withMessage('text is required')],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    return controller.send(req, res, next);
  }
);
router.get('/:chatId/messages', controller.listChatMessages);
module.exports = router;

