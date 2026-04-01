const express = require('express');
const { body, validationResult } = require('express-validator');
const Hostel = require('./hostel.model');
const authMiddleware = require('../../middleware/auth.middleware');
const requireRoles = require('../../middleware/role.middleware');

const router = express.Router();

// Step 00: Public list
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.city) filter.city = req.query.city;
    const items = await Hostel.find(filter).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Step 01: Create hostel (hostel_owner/admin only)
router.post(
  '/',
  authMiddleware,
  requireRoles('hostel_owner', 'admin'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const hostel = await Hostel.create({
        ...req.body,
        owner: req.user.id
      });

      return res.status(201).json(hostel);
    } catch (err) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// Step 02: Add room (ownership check)
router.post(
  '/:hostelId/rooms',
  authMiddleware,
  requireRoles('hostel_owner', 'admin'),
  [
    body('roomNumber').notEmpty().withMessage('roomNumber is required'),
    body('rent').isNumeric().withMessage('rent must be numeric')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const hostel = await Hostel.findOne({ _id: req.params.hostelId, owner: req.user.id });
      if (!hostel) return res.status(404).json({ error: 'Hostel not found or not owned by you' });

      hostel.rooms.push(req.body);
      await hostel.save();

      return res.json(hostel);
    } catch (err) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// Step 03: My hostels
router.get(
  '/mine',
  authMiddleware,
  requireRoles('hostel_owner', 'admin'),
  async (req, res) => {
    try {
      const items = await Hostel.find({ owner: req.user.id }).sort({ createdAt: -1 });
      return res.json(items);
    } catch (err) {
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

module.exports = router;