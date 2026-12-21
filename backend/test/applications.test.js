const request = require('supertest');
const { createApp } = require('../src/app');
const { MemoryStore } = require('../src/store/memoryStore');

const sample = (overrides = {}) => ({
  company: 'Target',
  title: 'Software Engineering Intern',
  dateApplied: '2026-12-01',
  link: 'https://example.com/job',
  notes: 'Applied through career fair',
  ...overrides,
});

describe('AppTrack API', () => {
  let app;

  beforeEach(() => {
    // Fresh in-memory store for every test
    app = createApp(new MemoryStore());
  });

  test('GET /api/health returns healthy', async () => {
    const res = await request(app).get('/api/health').expect(200);
    expect(res.body.status).toBe('healthy');
  });

  describe('Story 1: add an application', () => {
    test('creates an application and defaults status to Applied', async () => {
      const res = await request(app).post('/api/applications').send(sample()).expect(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.company).toBe('Target');
      expect(res.body.status).toBe('Applied');
    });

    test('returns 400 when required fields are missing', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({ company: '', title: '', dateApplied: '' })
        .expect(400);
      expect(res.body.errors).toEqual(
        expect.arrayContaining(['Company is required', 'Job title is required', 'Date applied is required'])
      );
    });
  });

  describe('Story 2: see all applications', () => {
    test('returns an empty list at first', async () => {
      const res = await request(app).get('/api/applications').expect(200);
      expect(res.body).toEqual([]);
    });

    test('returns applications newest first', async () => {
      await request(app).post('/api/applications').send(sample({ company: 'Old Co', dateApplied: '2026-11-01' }));
      await request(app).post('/api/applications').send(sample({ company: 'New Co', dateApplied: '2026-12-05' }));
      const res = await request(app).get('/api/applications').expect(200);
      expect(res.body.map((a) => a.company)).toEqual(['New Co', 'Old Co']);
    });
  });

  describe('Story 3: edit or delete an application', () => {
    test('updates an application', async () => {
      const created = await request(app).post('/api/applications').send(sample());
      const res = await request(app)
        .put(`/api/applications/${created.body.id}`)
        .send(sample({ title: 'Data Analyst Intern' }))
        .expect(200);
      expect(res.body.title).toBe('Data Analyst Intern');
    });

    test('deletes an application', async () => {
      const created = await request(app).post('/api/applications').send(sample());
      await request(app).delete(`/api/applications/${created.body.id}`).expect(204);
      await request(app).get(`/api/applications/${created.body.id}`).expect(404);
    });

    test('returns 404 when deleting something that does not exist', async () => {
      await request(app).delete('/api/applications/999').expect(404);
    });
  });

  describe('Story 4: set status', () => {
    test('changes the status', async () => {
      const created = await request(app).post('/api/applications').send(sample());
      const res = await request(app)
        .put(`/api/applications/${created.body.id}`)
        .send(sample({ status: 'Interview' }))
        .expect(200);
      expect(res.body.status).toBe('Interview');
    });

    test('rejects an invalid status', async () => {
      await request(app).post('/api/applications').send(sample({ status: 'Ghosted' })).expect(400);
    });
  });

  describe('Story 6: follow-up reminders', () => {
    test('saves a follow-up date', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send(sample({ followUpDate: '2026-12-15' }))
        .expect(201);
      expect(res.body.followUpDate).toBe('2026-12-15');
    });

    test('no follow-up date is stored as null', async () => {
      const res = await request(app).post('/api/applications').send(sample()).expect(201);
      expect(res.body.followUpDate).toBeNull();
    });

    test('marking a follow-up as done clears the date', async () => {
      const created = await request(app).post('/api/applications').send(sample({ followUpDate: '2026-12-15' }));
      const res = await request(app)
        .put(`/api/applications/${created.body.id}`)
        .send(sample({ followUpDate: '' }))
        .expect(200);
      expect(res.body.followUpDate).toBeNull();
    });

    test('rejects a badly formatted follow-up date', async () => {
      await request(app).post('/api/applications').send(sample({ followUpDate: '12/15/2026' })).expect(400);
    });
  });

  describe('Story 7: stats', () => {
    test('returns zeros when there are no applications', async () => {
      const res = await request(app).get('/api/stats').expect(200);
      expect(res.body.total).toBe(0);
      expect(res.body.responseRate).toBe(0);
    });

    test('counts applications by status and calculates rates', async () => {
      const statuses = ['Applied', 'Applied', 'Interview', 'Offer', 'Rejected'];
      for (const status of statuses) {
        await request(app).post('/api/applications').send(sample({ status }));
      }
      const res = await request(app).get('/api/stats').expect(200);
      expect(res.body.total).toBe(5);
      expect(res.body.byStatus).toEqual({ Applied: 2, Interview: 1, Offer: 1, Rejected: 1 });
      expect(res.body.responseRate).toBe(60); // 3 of 5 heard back
      expect(res.body.interviewRate).toBe(40); // 2 of 5 reached interview or offer
      expect(res.body.offers).toBe(1);
    });
  });

  describe('Story 5: filter and sort', () => {
    beforeEach(async () => {
      await request(app).post('/api/applications').send(sample({ company: 'A', dateApplied: '2026-11-01' }));
      await request(app)
        .post('/api/applications')
        .send(sample({ company: 'B', dateApplied: '2026-11-15', status: 'Interview' }));
      await request(app).post('/api/applications').send(sample({ company: 'C', dateApplied: '2026-12-01' }));
    });

    test('filters by status', async () => {
      const res = await request(app).get('/api/applications?status=Interview').expect(200);
      expect(res.body.map((a) => a.company)).toEqual(['B']);
    });

    test('sorts oldest first', async () => {
      const res = await request(app).get('/api/applications?sort=oldest').expect(200);
      expect(res.body.map((a) => a.company)).toEqual(['A', 'B', 'C']);
    });
  });
});
