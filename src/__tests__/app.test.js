const request = require('supertest');
const app = require('../app');

beforeEach(() => {
  app._reset();
});

describe('GET /', () => {
  it('should return welcome message', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Welcome to Todo API');
    expect(res.body.version).toBeDefined();
  });
});

describe('GET /health', () => {
  it('should return status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('GET /api/todos', () => {
  it('should return an array of todos', async () => {
    const res = await request(app).get('/api/todos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('each todo should have id, title and done fields', async () => {
    const res = await request(app).get('/api/todos');
    res.body.forEach((todo) => {
      expect(todo).toHaveProperty('id');
      expect(todo).toHaveProperty('title');
      expect(todo).toHaveProperty('done');
    });
  });
});

describe('GET /api/todos/:id', () => {
  it('should return a single todo', async () => {
    const res = await request(app).get('/api/todos/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('should return 404 for unknown id', async () => {
    const res = await request(app).get('/api/todos/9999');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/todos', () => {
  it('should create a new todo', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: 'Test todo' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Test todo');
    expect(res.body.done).toBe(false);
    expect(res.body.id).toBeDefined();
  });

  it('should return 400 if title is missing', async () => {
    const res = await request(app).post('/api/todos').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 if title is empty string', async () => {
    const res = await request(app).post('/api/todos').send({ title: '  ' });
    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/todos/:id', () => {
  it('should update a todo', async () => {
    const res = await request(app)
      .patch('/api/todos/1')
      .send({ done: true });
    expect(res.status).toBe(200);
    expect(res.body.done).toBe(true);
  });

  it('should return 404 for unknown id', async () => {
    const res = await request(app)
      .patch('/api/todos/9999')
      .send({ done: true });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/todos/:id', () => {
  it('should delete a todo', async () => {
    const res = await request(app).delete('/api/todos/1');
    expect(res.status).toBe(204);
  });

  it('should return 404 for unknown id', async () => {
    const res = await request(app).delete('/api/todos/9999');
    expect(res.status).toBe(404);
  });
});
