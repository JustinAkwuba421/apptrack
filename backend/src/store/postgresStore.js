const { Pool } = require('pg');

// Columns to return, with the date formatted as YYYY-MM-DD text
const COLUMNS = `id, company, title, to_char(date_applied, 'YYYY-MM-DD') AS date_applied,
  link, notes, status, to_char(follow_up_date, 'YYYY-MM-DD') AS follow_up_date, created_at`;

// Turns a database row (snake_case) into the API shape (camelCase)
const toApi = (row) => ({
  id: row.id,
  company: row.company,
  title: row.title,
  dateApplied: row.date_applied,
  link: row.link || '',
  notes: row.notes || '',
  status: row.status,
  followUpDate: row.follow_up_date || null,
  createdAt: row.created_at,
});

class PostgresStore {
  constructor(connectionString) {
    this.kind = 'postgres';
    this.pool = new Pool({ connectionString });
  }

  async init() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        company TEXT NOT NULL,
        title TEXT NOT NULL,
        date_applied DATE NOT NULL,
        link TEXT,
        notes TEXT,
        status TEXT NOT NULL DEFAULT 'Applied',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    // Added in Sprint 3 (Story 6). Safe to run on an existing database.
    await this.pool.query('ALTER TABLE applications ADD COLUMN IF NOT EXISTS follow_up_date DATE');
  }

  async list({ status, sort = 'newest' } = {}) {
    const direction = sort === 'oldest' ? 'ASC' : 'DESC';
    const params = [];
    let sql = `SELECT ${COLUMNS} FROM applications`;
    if (status) {
      params.push(status);
      sql += ' WHERE status = $1';
    }
    sql += ` ORDER BY date_applied ${direction}, id ${direction}`;
    const { rows } = await this.pool.query(sql, params);
    return rows.map(toApi);
  }

  async get(id) {
    const { rows } = await this.pool.query(`SELECT ${COLUMNS} FROM applications WHERE id = $1`, [id]);
    return rows[0] ? toApi(rows[0]) : null;
  }

  async create(data) {
    const { rows } = await this.pool.query(
      `INSERT INTO applications (company, title, date_applied, link, notes, status, follow_up_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${COLUMNS}`,
      [data.company, data.title, data.dateApplied, data.link, data.notes, data.status, data.followUpDate]
    );
    return toApi(rows[0]);
  }

  async update(id, data) {
    const { rows } = await this.pool.query(
      `UPDATE applications
       SET company = $1, title = $2, date_applied = $3, link = $4, notes = $5, status = $6,
           follow_up_date = $7
       WHERE id = $8 RETURNING ${COLUMNS}`,
      [data.company, data.title, data.dateApplied, data.link, data.notes, data.status, data.followUpDate, id]
    );
    return rows[0] ? toApi(rows[0]) : null;
  }

  async remove(id) {
    const { rowCount } = await this.pool.query('DELETE FROM applications WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = { PostgresStore };
