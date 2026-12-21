const express = require('express');
const cors = require('cors');
const { STATUSES, validateApplication } = require('./validate');
const { computeStats } = require('./stats');

function createApp(store) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const parseId = (req) => Number.parseInt(req.params.id, 10);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', storage: store.kind, timestamp: new Date().toISOString() });
  });

  // Story 7: job search stats
  app.get('/api/stats', async (req, res, next) => {
    try {
      res.json(computeStats(await store.list()));
    } catch (err) {
      next(err);
    }
  });

  // List applications (optional ?status=Interview&sort=oldest)
  app.get('/api/applications', async (req, res, next) => {
    try {
      const { status } = req.query;
      if (status && !STATUSES.includes(status)) {
        return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
      }
      const sort = req.query.sort === 'oldest' ? 'oldest' : 'newest';
      res.json(await store.list({ status, sort }));
    } catch (err) {
      next(err);
    }
  });

  // Get one application
  app.get('/api/applications/:id', async (req, res, next) => {
    try {
      const application = await store.get(parseId(req));
      if (!application) return res.status(404).json({ error: 'Application not found' });
      res.json(application);
    } catch (err) {
      next(err);
    }
  });

  // Create an application
  app.post('/api/applications', async (req, res, next) => {
    try {
      const { errors, value } = validateApplication(req.body);
      if (errors.length) return res.status(400).json({ errors });
      res.status(201).json(await store.create(value));
    } catch (err) {
      next(err);
    }
  });

  // Update an application (also used to change status)
  app.put('/api/applications/:id', async (req, res, next) => {
    try {
      const { errors, value } = validateApplication(req.body);
      if (errors.length) return res.status(400).json({ errors });
      const updated = await store.update(parseId(req), value);
      if (!updated) return res.status(404).json({ error: 'Application not found' });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // Delete an application
  app.delete('/api/applications/:id', async (req, res, next) => {
    try {
      const deleted = await store.remove(parseId(req));
      if (!deleted) return res.status(404).json({ error: 'Application not found' });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  // Error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server' });
  });

  return app;
}

module.exports = { createApp };
