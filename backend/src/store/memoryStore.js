// Keeps applications in memory. Used for tests and when no database is set up.
// Data is lost when the server restarts.
class MemoryStore {
  constructor() {
    this.kind = 'memory';
    this.items = [];
    this.nextId = 1;
  }

  async init() {}

  async list({ status, sort = 'newest' } = {}) {
    let result = [...this.items];
    if (status) result = result.filter((app) => app.status === status);

    result.sort((a, b) => {
      const byDate = a.dateApplied.localeCompare(b.dateApplied) || a.id - b.id;
      return sort === 'oldest' ? byDate : -byDate;
    });
    return result;
  }

  async get(id) {
    return this.items.find((app) => app.id === id) || null;
  }

  async create(data) {
    const app = { id: this.nextId++, ...data, createdAt: new Date().toISOString() };
    this.items.push(app);
    return app;
  }

  async update(id, data) {
    const index = this.items.findIndex((app) => app.id === id);
    if (index === -1) return null;
    this.items[index] = { ...this.items[index], ...data, id };
    return this.items[index];
  }

  async remove(id) {
    const index = this.items.findIndex((app) => app.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }
}

module.exports = { MemoryStore };
