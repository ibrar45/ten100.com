const BaseRepository = require('./base.repository');
const Property = require('../modules/property/property.model');

class PropertyRepository extends BaseRepository {
  constructor() {
    super(Property);
  }

  async existsActiveByIdentity({ owner, title, address, city }) {
    return this.exists({
      owner,
      title,
      address,
      city,
      deletedAt: null,
    });
  }

  /**
   * @param {{ filter: object, skip: number, limit: number, sort: Record<string, 1|-1> }} params
   */
  async findPublicPaginated({ filter, skip, limit, sort }) {
    const [items, total] = await Promise.all([
      this.model.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      this.model.countDocuments(filter),
    ]);
    return { items, total };
  }

  async findByOwner(ownerId, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    return this.model
      .find({ owner: ownerId, deletedAt: null })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }
}

module.exports = new PropertyRepository();
