class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(payload, options = {}) {
    if (options.session) {
      const docs = await this.model.create([payload], { session: options.session });
      return docs[0];
    }
    return this.model.create(payload);
  }

  async exists(filter) {
    const found = await this.model.exists(filter);
    return Boolean(found);
  }
}

module.exports = BaseRepository;
