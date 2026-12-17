const test = require('node:test');
const assert = require('node:assert');

const app = require('../app');
const profileModel = require('../models/profileModel');

const VALID = {
  name: 'Madina Serik',
  email: 'madina@example.com',
  title: 'Data Analyst',
  bio: 'Turns data into clear reports.',
};

let server;
let baseUrl;

// Port 0 asks the system for any free port
test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}`;
});

test.after(() => server.close());

async function request(method, path, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const response = await fetch(baseUrl + path, options);
  return { status: response.status, body: await response.json() };
}

test('GET /api/profiles returns all profiles', async () => {
  const { status, body } = await request('GET', '/api/profiles');
  assert.strictEqual(status, 200);
  assert.deepStrictEqual(body.map((profile) => profile.id), [1, 2]);
});

test('GET /api/profiles/:id returns one profile', async () => {
  const { status, body } = await request('GET', '/api/profiles/1');
  assert.strictEqual(status, 200);
  assert.strictEqual(body.name, 'Aigerim Sadykova');
});

test('a profile can be created, updated and deleted', async () => {
  const created = await request('POST', '/api/profiles', { ...VALID, skills: ['SQL'] });
  assert.strictEqual(created.status, 201);
  const { id } = created.body;
  assert.deepStrictEqual(created.body, { id, ...VALID, skills: ['SQL'] });

  const updated = await request('PUT', `/api/profiles/${id}`, { ...VALID, title: 'Data Engineer' });
  assert.strictEqual(updated.status, 200);
  assert.deepStrictEqual(updated.body, { id, ...VALID, title: 'Data Engineer', skills: [] });

  const deleted = await request('DELETE', `/api/profiles/${id}`);
  assert.strictEqual(deleted.status, 200);

  const missing = await request('GET', `/api/profiles/${id}`);
  assert.strictEqual(missing.status, 404);
});

test('the client cannot choose the id', async () => {
  const { status, body } = await request('POST', '/api/profiles', { ...VALID, id: 1 });
  assert.strictEqual(status, 201);
  assert.notStrictEqual(body.id, 1);
});

test('invalid profile data gets 400 and names the wrong fields', async () => {
  const cases = [
    [{ ...VALID, name: '' }, ['name']],
    [{ ...VALID, bio: 5 }, ['bio']],
    [{ ...VALID, email: 'madina' }, ['email']],
    [{ ...VALID, skills: 'SQL' }, ['skills']],
    [{}, ['name', 'email', 'title', 'bio']],
    [undefined, ['name', 'email', 'title', 'bio']],
  ];

  for (const [data, fields] of cases) {
    const post = await request('POST', '/api/profiles', data);
    assert.strictEqual(post.status, 400);
    assert.deepStrictEqual(Object.keys(post.body.details), fields);

    const put = await request('PUT', '/api/profiles/1', data);
    assert.strictEqual(put.status, 400);
  }
});

test('malformed JSON gets 400', async () => {
  const { status, body } = await request('POST', '/api/profiles', '{"name": ');
  assert.strictEqual(status, 400);
  assert.deepStrictEqual(body, { error: 'Request body is not valid JSON' });
});

test('an id that is not a positive integer gets 400', async () => {
  for (const id of ['abc', '0', '-1', '1.5']) {
    const { status } = await request('GET', `/api/profiles/${id}`);
    assert.strictEqual(status, 400, id);
  }
});

test('a missing profile gets 404', async () => {
  assert.strictEqual((await request('GET', '/api/profiles/999')).status, 404);
  assert.strictEqual((await request('PUT', '/api/profiles/999', VALID)).status, 404);
  assert.strictEqual((await request('DELETE', '/api/profiles/999')).status, 404);
});

test('an unknown route gets 404 in JSON', async () => {
  const { status, body } = await request('GET', '/api/unknown');
  assert.strictEqual(status, 404);
  assert.strictEqual(body.error, 'Route GET /api/unknown not found');
});

test('an unexpected error gets 500 without its details', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(profileModel, 'findAll', () => {
    throw new Error('secret detail');
  });

  const { status, body } = await request('GET', '/api/profiles');
  assert.strictEqual(status, 500);
  assert.deepStrictEqual(body, { error: 'Internal server error' });
});
