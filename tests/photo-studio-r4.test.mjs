import test from 'node:test';
import assert from 'node:assert/strict';
import {studioR4Prompt, LOCKS} from '../forma-photo-studio-r4-contract.js';
import {createRenderJobQueue} from '../forma-render-jobs.mjs';

const locks = Object.fromEntries(Object.keys(LOCKS).map(key => [key, true]));
const scene = {version: 4, operation: 'scene', camera: 'prepared', locks, season: 'keep', weather: 'keep'};
const object = {
  id: 'object-1', kind: 'golden', quantity: 1, action: 'add',
  x: .24, y: .8, screenHeight: .13, height: .62, physicalWidth: 1, rotation: 30, gaze: 0, note: '',
  region: {left: .14, right: .30, top: .62, bottom: .86}
};
const mask = new Blob(['example'], {type: 'image/png'});

test('R4 uses a separate guided local edit for exactly one dog or man', () => {
  const edit = {version: 4, operation: 'object', object, locks};
  const dog = studioR4Prompt(edit, {mask});
  assert.match(dog, /IMAGE 2 is the PNG location mask/);
  assert.match(dog, /one Golden Retriever dog/);
  assert.match(dog, /24.0% from the left, 80.0% from the top/);
  assert.match(dog, /Never substitute or add any human/);
  const man = studioR4Prompt({...edit, object: {...object, kind: 'man'}}, {mask, material: new Blob()});
  assert.match(man, /IMAGE 3 is the PNG location mask/);
  assert.match(man, /one adult man/);
  assert.doesNotMatch(man, /Golden Retriever/);
  assert.throws(() => studioR4Prompt(edit, {}), {status: 400});
  assert.throws(() => studioR4Prompt({...edit, object: {...object, quantity: 4}}, {mask}), {status: 400});
});

test('R4 CAD technical inputs match the adapter order and respect camera lock', () => {
  const cad = {...scene, camera: 'cad', locks: {...locks, camera: false}};
  const prompt = studioR4Prompt(cad, {material: new Blob(), reference: new Blob(), mask});
  assert.match(prompt, /IMAGE 2 is a technical render/);
  assert.match(prompt, /IMAGE 3 is registered depth/);
  assert.match(prompt, /IMAGE 4 is a registered contour image/);
  assert.throws(() => studioR4Prompt(cad, {material: new Blob(), mask}), {status: 400});
  assert.throws(() => studioR4Prompt({...cad, locks}, {material: new Blob()}), {status: 400});
});

test('R4 locked source and original tone rules remain in the actual prompt', () => {
  const prompt = studioR4Prompt(scene, {});
  assert.match(prompt, /Keep roof, facade, footprint/);
  assert.match(prompt, /Preserve illumination, timing, shadow direction/);
  assert.match(prompt, /Preserve the source grade/);
  assert.match(prompt, /No new objects/);
});

test('Recovering a studio job by submission key never enqueues another generation', async () => {
  let calls = 0, time = 0;
  const queue = createRenderJobQueue({worker: async () => (++calls, {images: ['mocked']}), ttlMs: 10, now: () => time});
  const idempotencyKey = 'studio-r4-00000000-0000-4000-a000-000000000000';
  const j = queue.enqueue({image: 'sample'}, {idempotencyKey});
  assert.equal(queue.getByKey(idempotencyKey).jobId, j.jobId);
  assert.equal(queue.getByKey('wrong'), null);
  await queue.wait(j.jobId);
  assert.equal(queue.getByKey(idempotencyKey).status, 'completed');
  time = 11;
  assert.equal(queue.getByKey(idempotencyKey), null);
  assert.equal(calls, 1);
});

test('Surface edits explicitly protect opaque islands and keep the source camera', () => {
  const surface = {kind: 'water', material: 'rain', edge: 'soft', reflection: 62};
  const q = {...scene, operation: 'surface', surface};
  const prompt = studioR4Prompt(q, {mask});
  assert.match(prompt, /Opaque islands inside the mask are protected/);
  assert.match(prompt, /Reflection strength 62/);
  assert.match(prompt, /Preserve camera, crop/);
  assert.throws(() => studioR4Prompt(q, {}), {status: 400});
  assert.throws(() => studioR4Prompt({...q, surface: {...surface, material: 'granite'}}, {mask}), {status: 400});
});
