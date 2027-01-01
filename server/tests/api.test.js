import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import '../src/config/env.js';
import { app } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { matchSkills } from '../src/utils/skills.js';

process.env.JWT_SECRET ||= 'test-only-secret';
const uri = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/devconnect_test';

const api = request(app);
const users = {};
const as = (name) => ({ Authorization: `Bearer ${users[name].token}` });
const send = (from, body) => api.post('/api/requests').set(as(from)).send(body);

before(async () => {
  // Guard: the database is dropped, so refuse anything that is not clearly a test database.
  if (!new URL(uri).pathname.endsWith('_test')) throw new Error('Test database name must end in _test');
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await connectDatabase(uri);
});

after(async () => {
  await mongoose.disconnect();
});

describe('matching algorithm', () => {
  it('scores the share of required skills, ignoring case', () => {
    const result = matchSkills(['Java', 'React', 'MongoDB', 'Node.js'], ['java', 'REACT', 'CSS']);
    assert.equal(result.percentage, 50);
    assert.deepEqual(result.missing, ['MongoDB', 'Node.js']);
  });

  it('returns 0 when nothing is required', () => {
    assert.equal(matchSkills([], ['React']).percentage, 0);
  });
});

describe('authentication', () => {
  it('registers three developers without returning password data', async () => {
    for (const name of ['rahul', 'priya', 'arjun']) {
      const res = await api.post('/api/auth/register')
        .send({ name, email: `${name}@test.dev`, password: 'password123' });
      assert.equal(res.status, 201);
      assert.equal(res.body.user.passwordHash, undefined);
      users[name] = { token: res.body.token, id: res.body.user._id };
    }
  });

  it('rejects duplicate email, short password and bad email', async () => {
    const register = (body) => api.post('/api/auth/register').send({ name: 'Someone', password: 'password123', ...body });
    assert.equal((await register({ email: 'RAHUL@test.dev' })).status, 409);
    assert.equal((await register({ email: 'new@test.dev', password: 'short' })).status, 400);
    assert.equal((await register({ email: 'not-an-email' })).status, 400);
  });

  it('rejects a wrong password, query-operator injection and missing tokens', async () => {
    const login = (body) => api.post('/api/auth/login').send(body);
    assert.equal((await login({ email: 'rahul@test.dev', password: 'wrongpass1' })).status, 401);
    assert.equal((await login({ email: { $ne: null }, password: 'password123' })).status, 400);
    assert.equal((await api.get('/api/developers')).status, 401);
    assert.equal((await api.get('/api/developers').set('Authorization', 'Bearer junk')).status, 401);
  });
});

describe('profiles and search', () => {
  it('cleans skills and ignores fields the client may not set', async () => {
    const res = await api.put('/api/developers/me').set(as('priya'))
      .send({ skills: [' React ', 'react', 'CSS', ''], email: 'hacked@test.dev' });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.user.skills, ['React', 'CSS']);
    assert.equal(res.body.user.email, 'priya@test.dev');
    await api.put('/api/developers/me').set(as('arjun')).send({ skills: ['Python', 'MongoDB'] });
  });

  it('filters by all selected skills and hides emails', async () => {
    const res = await api.get('/api/developers?skills=REACT,css').set(as('rahul'));
    assert.deepEqual(res.body.developers.map((d) => d.name), ['priya']);
    assert.equal(res.body.developers[0].email, undefined);
  });

  it('treats regex characters in search as plain text', async () => {
    const res = await api.get('/api/developers?q=(.*').set(as('rahul'));
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 0);
  });

  it('returns 400 for a malformed id and for malformed JSON', async () => {
    assert.equal((await api.get('/api/developers/123').set(as('rahul'))).status, 400);
    const res = await api.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    assert.equal(res.status, 400);
  });
});

describe('projects and matching', () => {
  let projectId;

  it('validates and creates a project', async () => {
    const bad = await api.post('/api/projects').set(as('rahul')).send({ title: 'x', description: 'y', requiredSkills: [] });
    assert.equal(bad.status, 400);
    const res = await api.post('/api/projects').set(as('rahul'))
      .send({ title: 'SMS', description: 'Students', requiredSkills: ['React', 'CSS', 'MongoDB'] });
    assert.equal(res.status, 201);
    projectId = res.body.project._id;
  });

  it('ranks developers by match score for the owner only', async () => {
    const res = await api.get(`/api/projects/${projectId}/matches`).set(as('rahul'));
    assert.deepEqual(res.body.matches.map((m) => [m.developer.name, m.percentage]), [['priya', 67], ['arjun', 33]]);
    assert.equal((await api.get(`/api/projects/${projectId}/matches`).set(as('priya'))).status, 403);
  });

  it('stops other users from editing or deleting it', async () => {
    assert.equal((await api.put(`/api/projects/${projectId}`).set(as('priya')).send({ title: 'mine' })).status, 403);
    assert.equal((await api.delete(`/api/projects/${projectId}`).set(as('priya'))).status, 403);
  });
});

describe('collaboration requests', () => {
  let requestId;

  it('sends a request and blocks self, empty and duplicate requests', async () => {
    assert.equal((await send('rahul', { receiverId: users.rahul.id, message: 'hi' })).status, 400);
    assert.equal((await send('rahul', { receiverId: users.priya.id, message: '  ' })).status, 400);
    const res = await send('rahul', { receiverId: users.priya.id, message: 'Join me' });
    assert.equal(res.status, 201);
    requestId = res.body.request._id;
    assert.equal((await send('rahul', { receiverId: users.priya.id, message: 'again' })).status, 409);
    assert.equal((await send('priya', { receiverId: users.rahul.id, message: 'reverse' })).status, 409);
  });

  it('keeps only one request when two arrive at the same time', async () => {
    const body = { receiverId: users.arjun.id, message: 'race' };
    const results = await Promise.all([send('rahul', body), send('rahul', body)]);
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  });

  it('lets only the receiver answer, and only once', async () => {
    const answer = (name) => api.patch(`/api/requests/${requestId}`).set(as(name)).send({ status: 'Accepted' });
    assert.equal((await answer('rahul')).status, 404);
    assert.equal((await answer('priya')).status, 200);
    assert.equal((await answer('priya')).status, 404);
  });

  it('shares email and updates the dashboard after acceptance', async () => {
    const profile = await api.get(`/api/developers/${users.priya.id}`).set(as('rahul'));
    assert.equal(profile.body.developer.email, 'priya@test.dev');
    const dashboard = await api.get('/api/dashboard').set(as('rahul'));
    assert.deepEqual(dashboard.body.stats, { projects: 1, pendingIncoming: 0, pendingOutgoing: 1, connections: 1 });
  });

  it('lets only the sender cancel a pending request', async () => {
    const list = await api.get('/api/requests').set(as('rahul'));
    const pending = list.body.outgoing.find((r) => r.status === 'Pending');
    assert.equal(pending.receiver.email, undefined);
    assert.equal((await api.delete(`/api/requests/${pending._id}`).set(as('arjun'))).status, 404);
    assert.equal((await api.delete(`/api/requests/${pending._id}`).set(as('rahul'))).status, 204);
  });
});
