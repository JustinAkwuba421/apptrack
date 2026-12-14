const { MemoryStore } = require('./memoryStore');

// Uses PostgreSQL when DATABASE_URL is set (for example in docker-compose).
// Otherwise falls back to in-memory storage so the app still runs.
function createStore() {
  if (process.env.DATABASE_URL) {
    const { PostgresStore } = require('./postgresStore');
    return new PostgresStore(process.env.DATABASE_URL);
  }
  return new MemoryStore();
}

module.exports = { createStore };
