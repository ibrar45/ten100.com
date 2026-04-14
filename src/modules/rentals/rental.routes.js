const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const authMiddleware = require('../../middleware/auth.middleware');
const requireRole = require('../../middleware/role.middleware');
const Property = require('../property/property.model');
const Hostel = require('../hostels/hostel.model');
const RentalAgreement = require('./rental-request.model');
const { validateBody } = require('../../middleware/validate.middleware');
const { encryptSensitiveText, decryptSensitiveText } = require('../../utils/crypto.util');

const router = express.Router();

const rentalRequestSchema = z.object({
  listingType: z.enum(['property', 'hostel']),
  listingId: z.string().min(1),
  roomNumber: z.string().optional(),
  durationYears: z.enum([1, 2, 4]),
  monthlyRent: z.number().nonnegative(),
  startDate: z.string().datetime(),
  tenantCnic: z.string().min(5),
  emergencyContact: z.string().min(5),
});

router.post(
  '/rentals/request',
  authMiddleware,
  requireRole('TT', 'ADMIN'),
  validateBody(rentalRequestSchema),
  async (req, res) => {
    const payload = req.validatedBody;
    if (!mongoose.Types.ObjectId.isValid(payload.listingId)) {
      return res.status(400).json({ message: 'Invalid listingId' });
    }
    let ownerId;
    let property = null;
    let hostel = null;

    if (payload.listingType === 'property') {
      property = await Property.findById(payload.listingId);
      if (!property) return res.status(404).json({ message: 'Property not found' });
      ownerId = property.owner;
      property.status = 'in-use';
      if (property.propertyType === 'portion_wise' && payload.roomNumber) {
        const portion = property.subHomes.find((item) => item.label === payload.roomNumber);
        if (!portion) return res.status(404).json({ message: 'Portion not found' });
        portion.status = 'in-use';
      }
      await property.save();
    } else {
      hostel = await Hostel.findById(payload.listingId);
      if (!hostel) return res.status(404).json({ message: 'Hostel not found' });
      ownerId = hostel.owner;
      hostel.status = 'in-use';
      if (payload.roomNumber) {
        const room = hostel.rooms.find((item) => item.roomNumber === payload.roomNumber);
        if (!room) return res.status(404).json({ message: 'Room not found' });
        room.status = 'in-use';
      }
      await hostel.save();
    }

    const agreement = await RentalAgreement.create({
      tenant: req.user.id,
      owner: ownerId,
      listingType: payload.listingType,
      property: property ? property._id : undefined,
      hostel: hostel ? hostel._id : undefined,
      roomNumber: payload.roomNumber,
      durationYears: payload.durationYears,
      monthlyRent: payload.monthlyRent,
      startDate: payload.startDate,
      tenantCnicEncrypted: encryptSensitiveText(payload.tenantCnic),
      emergencyContactEncrypted: encryptSensitiveText(payload.emergencyContact),
    });

    return res.status(201).json(agreement);
  }
);

router.get('/owner/occupants/:propertyId', authMiddleware, requireRole('POT', 'HOT', 'ADMIN'), async (req, res) => {
  const query = mongoose.Types.ObjectId.isValid(req.params.propertyId) ? {
    $or: [{ property: req.params.propertyId }, { hostel: req.params.propertyId }],
  } : null;
  if (!query) return res.status(400).json({ message: 'Invalid property id' });

  const agreements = await RentalAgreement.find(query)
    .populate('tenant', 'username email role')
    .populate('owner', 'username email role')
    .sort({ createdAt: -1 });

  const visible = agreements.filter((item) => req.user.role === 'ADMIN' || String(item.owner._id) === String(req.user.id));

  return res.json(visible.map((item) => ({
    id: item._id,
    listingType: item.listingType,
    roomNumber: item.roomNumber,
    durationYears: item.durationYears,
    monthlyRent: item.monthlyRent,
    startDate: item.startDate,
    tenant: item.tenant,
    tenantCnic: decryptSensitiveText(item.tenantCnicEncrypted),
    emergencyContact: decryptSensitiveText(item.emergencyContactEncrypted),
  })));
});

module.exports = router;