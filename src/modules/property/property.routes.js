const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth.middleware');
const requireRole = require('../../middleware/role.middleware');
const { validateBody, validateQuery } = require('../../middleware/validate.middleware');
const propertyController = require('../../controllers/property.controller');
const { createPropertySchema, listPublicQuerySchema } = require('../../validatons/property.validation');

router.post(
  '/',
  authMiddleware,
  requireRole('POT', 'ADMIN'),
  validateBody(createPropertySchema),
  propertyController.createProperty
);

router.get(
  '/public',
  validateQuery(listPublicQuerySchema),
  propertyController.listPublic
);

router.get('/mine', authMiddleware, propertyController.listMine);

module.exports = router;    