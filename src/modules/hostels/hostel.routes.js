const express = require('express');
const { z } = require('zod');
const Hostel = require('./hostel.model');
const authMiddleware = require('../../middleware/auth.middleware');
const requireRoles = require('../../middleware/role.middleware');
const { validateBody } = require('../../middleware/validate.middleware');

const router = express.Router();

const roomSchema = z.object({
  roomNumber: z.string().min(1),
  bedType: z.enum(['1-bed', '2-bed', '3-bed']),
  attachedWashroom: z.boolean(),
  pricePerBed: z.number().nonnegative(),
});

const hostelCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  address: z.string().min(1),
  city: z.string().min(1),
  images: z.array(z.string().url()).optional(),
  totalRooms: z.number().int().min(1),
  rooms: z.array(roomSchema).min(1),
});

router.post(
  '/',
  authMiddleware,
  requireRoles('HOT', 'ADMIN'),
  validateBody(hostelCreateSchema),
  async (req, res) => {
    const payload = req.validatedBody;
    const hostel = await Hostel.create({
      ...payload,
      owner: req.user.id,
      status: 'available',
    });
    return res.status(201).json(hostel);
  }
);

router.get(
  '/mine',
  authMiddleware,
  requireRoles('HOT', 'ADMIN'),
  async (req, res) => {
    const items = await Hostel.find({ owner: req.user.id }).sort({ createdAt: -1 });
    return res.json(items);
  }
);

module.exports = router;