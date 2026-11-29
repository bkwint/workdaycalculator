import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { createApp } from '../src/app.js';

const credentials = { username: 'admin', password: 's3cret' };
const nlConfig = { zone: 'nl', numberOfYears: 1, workdays: [1, 2, 3, 4, 5], exclude: [], excludeHolidays: [] };
const year = new Date().getFullYear();

let dir: string;
let configDir: string;
let cacheDir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workdays-'));
  configDir = path.join(dir, 'config');
  cacheDir = path.join(dir, 'cache');
  fs.mkdirSync(configDir);
  fs.mkdirSync(cacheDir);
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

const app = () => createApp({ configDir, cacheDir, credentials });

describe('PUT /v1/:ref/config authentication', () => {
  it('rejects requests without credentials', async () => {
    const res = await request(app()).put('/v1/test/config').send(nlConfig);
    expect(res.status).toBe(401);
    expect(res.headers['www-authenticate']).toMatch(/^Basic/);
    expect(fs.existsSync(path.join(configDir, 'test.json'))).toBe(false);
  });

  it('rejects a wrong password', async () => {
    const res = await request(app()).put('/v1/test/config').auth('admin', 'wrong').send(nlConfig);
    expect(res.status).toBe(401);
  });

  it('is disabled when the server has no credentials configured', async () => {
    const res = await request(createApp({ configDir, cacheDir }))
      .put('/v1/test/config').auth('admin', 's3cret').send(nlConfig);
    expect(res.status).toBe(503);
  });

  it('stores the config with valid credentials', async () => {
    const server = app();
    const res = await request(server).put('/v1/test/config').auth('admin', 's3cret')
      .send({ ...nlConfig, exclude: [`${year}-12-01T00:00:00.000Z`] });
    expect(res.status).toBe(200);

    const get = await request(server).get('/v1/test/config');
    expect(get.body.result.exclude).toEqual([`${year}-12-01`]);
  });

  it('rejects a malformed JSON body with a 400', async () => {
    const res = await request(app()).put('/v1/test/config').auth('admin', 's3cret')
      .set('Content-Type', 'application/json').send('{"zone": ');
    expect(res.status).toBe(400);
  });

  it('validates the body', async () => {
    const res = await request(app()).put('/v1/test/config').auth('admin', 's3cret')
      .send({ ...nlConfig, zone: 'xx' });
    expect(res.status).toBe(400);
  });
});

describe('workday endpoints', () => {
  beforeEach(() => {
    fs.writeFileSync(path.join(configDir, 'test.json'), JSON.stringify(nlConfig));
  });

  it('builds the cache from config files on startup', async () => {
    const res = await request(app()).get(`/v1/test/isWorkday/${year}-12-25`);
    expect(res.body).toEqual({ status: 'SUCCESS', result: false });
  });

  it('adds workdays', async () => {
    // December 24th + 1 skips both christmas days (and a weekend in some years)
    const res = await request(app()).get(`/v1/test/addWorkdays/${year}-12-24/1`);
    expect(res.status).toBe(200);
    expect(res.body.result > `${year}-12-26`).toBe(true);
  });

  it('returns 400 for invalid input', async () => {
    const server = app();
    expect((await request(server).get('/v1/test/isWorkday/notadate')).status).toBe(400);
    expect((await request(server).get(`/v1/test/addWorkdays/${year}-06-01/0`)).status).toBe(400);
    expect((await request(server).get(`/v1/test/isWorkday/${year - 1}-06-01`)).status).toBe(400);
  });

  it('returns 404 for an unknown ref without leaking the file path', async () => {
    const res = await request(app()).get('/v1/unknown/config');
    expect(res.status).toBe(404);
    expect(res.body.message).not.toContain(dir);
  });

  it('returns a 500 without details when a cache file on disk is corrupt', async () => {
    const server = app();
    fs.writeFileSync(path.join(cacheDir, 'test.json'), JSON.stringify({ config: nlConfig, cache: { days: 'x' } }));
    const res = await request(server).get(`/v1/test/isWorkday/${year}-06-01`);
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ status: 'FAILED', message: 'Internal server error' });
  });

  it('skips a broken config file without affecting the others', async () => {
    fs.writeFileSync(path.join(configDir, 'broken.json'), JSON.stringify({ zone: 'nl' }));
    const res = await request(app()).get(`/v1/test/isWorkday/${year}-12-25`);
    expect(res.status).toBe(200);
  });
});

describe('GET /v1/holidays/:zone', () => {
  it('lists holidays for a zone', async () => {
    const res = await request(app()).get('/v1/holidays/be');
    expect(res.body.result).toContain('allerheiligen');
  });

  it('returns 404 for an unknown zone instead of crashing', async () => {
    const server = app();
    expect((await request(server).get('/v1/holidays/xx')).status).toBe(404);
    expect((await request(server).get('/v1/holidays/nl')).status).toBe(200);
  });
});
