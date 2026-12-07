import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localDb } from './local-db.mjs';
import { api } from '../worker.mjs';
import { bonus } from '../public/bonus.js';
import { mapProgress, routePrefix } from '../public/expedition.js';
import { panoramas } from '../public/panoramas.js';

test('compteur collectif, reprise sans doublon et corrections', async () => {
  const env = { DB: localDb(), TEACHER_KEY: 'test-local' };
  const query = (path, body, authorized = false) => api(new Request('http://localhost' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(authorized ? { 'X-Teacher-Key': env.TEACHER_KEY } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }), env, path.split('?')[0]);
  assert.equal((await query('/api/teacher')).status, 401);
  assert.deepEqual(await (await query('/api/progress')).json(), { meters: 0, routes: 0, sessions: 0 });
  assert.equal((await query('/api/teacher/open', { height: 0 }, true)).status, 400);
  const { code } = await (await query('/api/teacher/open', { height: 12 }, true)).json();
  assert.equal((await query('/api/teacher/open', { height: 12 }, true)).status, 409);
  assert.equal((await query('/api/join', { code: 'ABCDEFGH' })).status, 404);
  assert.deepEqual((await (await query('/api/join', { code })).json()).session, { id: 1, height: 12 });
  const first = { id: crypto.randomUUID(), code };
  const second = { id: crypto.randomUUID(), code };
  const added = await Promise.all([first, first, second].map(body => query('/api/climb', body)));
  assert(added.every(response => response.ok));
  assert.deepEqual(await (await query('/api/progress')).json(), { meters: 24, routes: 2, sessions: 1 });
  assert((await query('/api/undo', second)).ok);
  assert((await query('/api/undo', second)).ok);
  assert((await query('/api/teacher/close', { id: 1 }, true)).ok);
  assert.equal((await query('/api/climb', second)).status, 409);
  const next = await (await query('/api/teacher/open', { height: 9 }, true)).json();
  assert((await query('/api/climb', { id: crypto.randomUUID(), code: next.code })).ok);
  assert.deepEqual(await (await query('/api/progress')).json(), { meters: 21, routes: 2, sessions: 2 });
  const earlier = await (await query('/api/teacher?session=1', undefined, true)).json();
  assert.equal(earlier.entries[0].height, 12);
  assert((await query('/api/teacher/remove', { id: first.id }, true)).ok);
  assert.deepEqual(await (await query('/api/progress')).json(), { meters: 9, routes: 1, sessions: 1 });
});

test('les neuf paliers de 500 mètres et le sommet ont une page de carnet', () => {
  assert.deepEqual(bonus.map(item => item.at), [500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 4807]);
  assert.equal(bonus[0].published, true);
  for (const item of bonus) {
    assert(item.title && item.kind && item.intro && item.body);
    for (const source of item.sources ?? (item.source ? [item.source] : [])) {
      assert(new URL(source.url).protocol === 'https:' && source.label);
    }
    if (item.image) assert(item.image.src.startsWith('/materiel/') && item.image.alt && (item.image.caption || item.image.poster));
  }
});

test('correction groupée d’une séance clôturée et hauteur avant ou après saisie', async () => {
  const env = { DB: localDb(), TEACHER_KEY: 'test-local' };
  const post = (operation, body, teacher = true) => {
    const path = '/api/' + (teacher ? 'teacher/' : '') + operation;
    const headers = { 'Content-Type': 'application/json' };
    if (teacher) headers['X-Teacher-Key'] = env.TEACHER_KEY;
    return api(new Request('http://localhost' + path, {
      method: 'POST', headers, body: JSON.stringify(body),
    }), env, path);
  };

  const { code } = await (await post('open', {})).json();
  const climb = () => post('climb', { id: crypto.randomUUID(), code }, false);
  const first = await (await climb()).json();
  assert.equal(first.climb.height, 9);
  assert.equal(first.totals.meters, 9);
  assert((await post('height', { id: 1, height: 10 })).ok);
  assert.equal((await (await climb()).json()).totals.meters, 19);
  assert((await post('close', { id: 1 })).ok);
  assert.equal((await post('count', { id: 1, expected: 1, routes: 0 })).status, 409);
  assert.equal((await post('teacher/count', { id: 1, expected: 2, routes: 0 }, false)).status, 401);
  assert((await post('count', { id: 1, expected: 2, routes: 5 })).ok);
  const progress = async () => (await api(new Request('http://localhost/api/progress'), env, '/api/progress')).json();
  assert.deepEqual(await progress(), { meters: 49, routes: 5, sessions: 1 });
  assert((await post('count', { id: 1, expected: 5, routes: 2 })).ok);
  assert.deepEqual(await progress(), { meters: 19, routes: 2, sessions: 1 });
  assert((await post('height', { id: 1, height: 11, retroactive: true })).ok);
  assert.deepEqual(await progress(), { meters: 22, routes: 2, sessions: 1 });
  assert((await post('count', { id: 1, expected: 2, routes: 0 })).ok);
  assert.deepEqual(await progress(), { meters: 0, routes: 0, sessions: 0 });
});

test('code prof accentué et en-tête mal encodé', async () => {
  const env = { DB: localDb(), TEACHER_KEY: 'Une clé pour la séance' };
  const attempt = (encoded) => api(new Request('http://localhost/api/teacher', {
    headers: { 'X-Teacher-Key-Encoded': encoded },
  }), env, '/api/teacher');
  assert.equal((await attempt(encodeURIComponent(env.TEACHER_KEY))).status, 200);
  assert.equal((await attempt(encodeURIComponent('Une cle pour la seance'))).status, 401);
  assert.equal((await attempt('%E')).status, 401);
});

test('l’Everest se débloque après le Mont-Blanc et reçoit les mètres en plus', async () => {
  const { activeStage, expeditionGoal, stages, stageProgress } = await import('../public/peaks.js');
  assert.deepEqual(stages.map(stage => stage.id), ['mont-blanc', 'everest']);
  assert.equal(expeditionGoal, 13656);
  for (const [index, stage] of stages.entries()) {
    assert.equal(activeStage(stage.start).id, stage.id);
    assert.equal(stageProgress(stage, stage.start), 0);
    assert.equal(stageProgress(stage, stage.end - 1), stage.goal - 1);
    assert.equal(stageProgress(stage, stage.end), stage.goal);
    assert.equal(activeStage(stage.end)?.id, stages[index + 1]?.id);
  }

  const [montBlanc, everest] = stages;
  assert.equal(stageProgress(everest, 4806), 0);
  assert.equal(stageProgress(montBlanc, 4815), 4807);
  assert.equal(stageProgress(everest, 4815), 8);
  assert.equal(activeStage(expeditionGoal + 9), null);
});

test('le tracé gravi est un seul segment continu du départ au palier choisi', () => {
  const line = 'M0,0 30,0 30,40 0,40';
  const prefix = routePrefix(line);
  assert.equal(prefix(0), '');
  assert.equal(prefix(10), 'M0,0 10,0');
  assert.equal(prefix(80), 'M0,0 30,0 30,40 20,40');
  assert.equal(prefix(40), 'M0,0 30,0 30,10');
  assert.equal(prefix(100), line);
});

test('les tranches de 500 m ont la même longueur sur le Puncak Jaya', () => {
  const view = panoramas['puncak-jaya'];
  const prefix = routePrefix(view.line);
  const length = path => {
    const points = path.slice(1).split(' ').map(pair => pair.split(',').map(Number));
    return points.slice(1).reduce((sum, point, index) =>
      sum + Math.hypot(point[0] - points[index][0], point[1] - points[index][1]), 0);
  };
  assert.equal(view.progress, undefined);
  const step = length(view.line) * 500 / 4884;
  for (let i = 1; i <= 9; i++) {
    assert.ok(Math.abs(length(prefix(i * 50000 / 4884)) - i * step) < 1e-8);
  }
  for (const { ratio, point } of view.bonuses) {
    const endpoint = prefix(100 * ratio).split(' ').at(-1).split(',').map(Number);
    assert.ok(Math.hypot(endpoint[0] - point[0], endpoint[1] - point[1]) < 1e-8);
  }
});

test('les deux vues de l’Everest progressent ensemble', () => {
  const projection = panoramas.everest.progress;
  assert.equal(mapProgress(0, projection), 0);
  assert.equal(mapProgress(100, projection), 100);
  for (let mapPercent = 1; mapPercent < 100; mapPercent++) {
    assert.ok(Math.abs(mapProgress(projection[mapPercent], projection) - mapPercent) < 1e-8);
  }
});
