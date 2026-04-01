const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Application availability', () => {
  test('root endpoint is reachable and returns welcome message', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.message).toBe('Welcome to Todo API');
  });

  test('health endpoint returns ok status', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/health`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeDefined();
  });
});

test.describe('Todos CRUD', () => {
  test('GET /api/todos returns a list of todos', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/todos`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);
  });

  test('POST /api/todos creates a new todo', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/todos`, {
      data: { title: 'E2E Test Todo' },
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.title).toBe('E2E Test Todo');
    expect(body.done).toBe(false);
    expect(body.id).toBeDefined();
  });

  test('POST /api/todos rejects empty title', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/todos`, {
      data: {},
    });
    expect(response.status()).toBe(400);
  });

  test('GET /api/todos/:id returns a specific todo', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/todos/1`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.id).toBe(1);
  });

  test('GET /api/todos/:id returns 404 for unknown id', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/todos/99999`);
    expect(response.status()).toBe(404);
  });

  test('full user journey: create, read, update, delete', async ({ request }) => {
    // Create
    const createRes = await request.post(`${BASE_URL}/api/todos`, {
      data: { title: 'Journey todo' },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const id = created.id;

    // Read
    const readRes = await request.get(`${BASE_URL}/api/todos/${id}`);
    expect(readRes.ok()).toBeTruthy();
    expect((await readRes.json()).title).toBe('Journey todo');

    // Update
    const patchRes = await request.patch(`${BASE_URL}/api/todos/${id}`, {
      data: { done: true },
    });
    expect(patchRes.ok()).toBeTruthy();
    expect((await patchRes.json()).done).toBe(true);

    // Delete
    const deleteRes = await request.delete(`${BASE_URL}/api/todos/${id}`);
    expect(deleteRes.status()).toBe(204);

    // Confirm deletion
    const confirmRes = await request.get(`${BASE_URL}/api/todos/${id}`);
    expect(confirmRes.status()).toBe(404);
  });
});
