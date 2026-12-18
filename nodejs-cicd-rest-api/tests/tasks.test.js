const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

beforeEach(() => store.reset());

describe('GET /health', () => {
  it('returns status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('POST /api/tasks', () => {
  it('creates a task', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Write tests' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, title: 'Write tests', completed: false });
  });

  it('rejects a missing title', async () => {
    const res = await request(app).post('/api/tasks').send({});
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveLength(1);
  });

  it('rejects a title longer than 100 characters', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'x'.repeat(101) });
    expect(res.status).toBe(400);
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid JSON body');
  });
});

describe('GET /api/tasks', () => {
  it('lists tasks and filters by completed', async () => {
    await request(app).post('/api/tasks').send({ title: 'A' });
    await request(app).post('/api/tasks').send({ title: 'B' });
    await request(app).put('/api/tasks/2').send({ completed: true });

    const all = await request(app).get('/api/tasks');
    expect(all.body).toHaveLength(2);

    const done = await request(app).get('/api/tasks?completed=true');
    expect(done.body).toHaveLength(1);
    expect(done.body[0].title).toBe('B');
  });

  it('gets a single task and returns 404 when missing', async () => {
    await request(app).post('/api/tasks').send({ title: 'A' });
    expect((await request(app).get('/api/tasks/1')).status).toBe(200);
    expect((await request(app).get('/api/tasks/99')).status).toBe(404);
  });

  it('rejects an invalid id', async () => {
    const res = await request(app).get('/api/tasks/abc');
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/tasks/:id', () => {
  it('updates a task', async () => {
    await request(app).post('/api/tasks').send({ title: 'Old' });
    const res = await request(app).put('/api/tasks/1').send({ title: 'New', completed: true });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'New', completed: true });
  });

  it('returns 404 for an unknown task and 400 for a bad field', async () => {
    expect((await request(app).put('/api/tasks/5').send({ title: 'x' })).status).toBe(404);
    await request(app).post('/api/tasks').send({ title: 'A' });
    expect((await request(app).put('/api/tasks/1').send({ completed: 'yes' })).status).toBe(400);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task', async () => {
    await request(app).post('/api/tasks').send({ title: 'A' });
    expect((await request(app).delete('/api/tasks/1')).status).toBe(204);
    expect((await request(app).get('/api/tasks/1')).status).toBe(404);
  });

  it('returns 404 when the task does not exist', async () => {
    expect((await request(app).delete('/api/tasks/1')).status).toBe(404);
  });
});

describe('unknown routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
  });
});
