const propertyService = require('../services/property.service');
const { sendSuccess } = require('../utils/api-response.util');

async function createProperty(req, res, next) {
  try {
    const property = await propertyService.createProperty({
      ownerId: req.user.id,
      payload: req.validatedBody,
    });

    return sendSuccess(res, {
      message: 'Property created',
      data: { property },
      statusCode: 201,
    });
  } catch (error) {
    return next(error);
  }
}

async function listPublic(req, res, next) {
  try {
    const result = await propertyService.listPublicProperties(req.validatedQuery);
    return sendSuccess(res, {
      message: 'Properties retrieved',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function listMine(req, res, next) {
  try {
    const properties = await propertyService.listMine(req.user.id);
    return sendSuccess(res, {
      message: 'Your properties',
      data: { properties },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createProperty,
  listPublic,
  listMine,
};
