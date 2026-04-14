const propertyRepository = require('../repositories/property.repository');
const { encryptSensitiveText } = require('../utils/crypto.util');

class PropertyService {
  async createProperty({ ownerId, payload }) {
    if (payload.propertyType === 'portion_wise' && (!payload.subHomes || payload.subHomes.length === 0)) {
      const error = new Error('portion_wise property requires subHomes');
      error.statusCode = 400;
      throw error;
    }

    if (payload.propertyType !== 'portion_wise' && payload.subHomes && payload.subHomes.length > 0) {
      const error = new Error('subHomes are allowed only for portion_wise property');
      error.statusCode = 400;
      throw error;
    }

    const duplicateExists = await propertyRepository.existsActiveByIdentity({
      owner: ownerId,
      title: payload.title,
      address: payload.address,
      city: payload.city,
    });
    if (duplicateExists) {
      const error = new Error('Property with same title and address already exists');
      error.statusCode = 409;
      throw error;
    }

    const ownerContactEncrypted = encryptSensitiveText(payload.ownerContact);

    return propertyRepository.create({
      owner: ownerId,
      title: payload.title,
      description: payload.description || '',
      address: payload.address,
      city: payload.city,
      propertyType: payload.propertyType,
      floorNumber: payload.floorNumber,
      apartmentNumber: payload.apartmentNumber,
      bedrooms: payload.bedrooms,
      monthlyRent: payload.monthlyRent,
      images: payload.images || [],
      subHomes: payload.subHomes || [],
      ownerContactEncrypted,
      status: 'available',
    });
  }

  /**
   * Public catalog: available properties only, soft-delete excluded, pagination + sort.
   */
  async listPublicProperties(query) {
    const filter = {
      status: 'available',
      deletedAt: null,
    };
    if (query.city) filter.city = query.city;
    if (query.type) filter.propertyType = query.type;
    if (query.location) {
      filter.$or = [
        { address: { $regex: query.location, $options: 'i' } },
        { title: { $regex: query.location, $options: 'i' } },
      ];
    }

    const sortMap = {
      createdAt_desc: { createdAt: -1 },
      createdAt_asc: { createdAt: 1 },
      monthlyRent_asc: { monthlyRent: 1 },
      monthlyRent_desc: { monthlyRent: -1 },
    };
    const sort = sortMap[query.sort] || sortMap.createdAt_desc;
    const skip = (query.page - 1) * query.limit;

    const { items, total } = await propertyRepository.findPublicPaginated({
      filter,
      skip,
      limit: query.limit,
      sort,
    });

    const totalPages = Math.max(Math.ceil(total / query.limit), 1);

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNext: query.page < totalPages,
        hasPrev: query.page > 1,
      },
    };
  }

  async listMine(ownerId) {
    return propertyRepository.findByOwner(ownerId);
  }
}

module.exports = new PropertyService();
