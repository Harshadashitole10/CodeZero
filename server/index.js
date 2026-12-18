import express from 'express';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { files, initialState, generatePlan, resolvePlan, executePlan } from './engine.js';

const app = express();
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const dataDir = path.resolve(process.env.DATA_DIR || '.data');
const stateFile = path.join(dataDir, 'state.json');
await mkdir(dataDir, { recursive: true });
let state;
try { state = JSON.parse(await readFile(stateFile, 'utf8')); } catch { state = initialState(); }
let writes = Promise.resolve();
function persist() {
  const snapshot = JSON.stringify(state, null, 2);
  writes = writes.catch(() => {}).then(async () => {
    await writeFile(stateFile + '.tmp', snapshot);
    await rename(stateFile + '.tmp', stateFile);
  });
  return writes;
}
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/workspace', (_, res) => res.json({ ...state, files }));
app.post('/api/plan', asyncRoute(async (req, res) => {
  state.plan = generatePlan(req.body.prompt, state.locks);
  await persist(); res.json(state);
}));
app.post('/api/locks', asyncRoute(async (req, res) => {
  const { path: filePath, locked } = req.body;
  if (!files.some(f => f.path === filePath && f.lockable) || typeof locked !== 'boolean') throw new Error('Invalid lock.');
  state.locks[filePath] = locked;
  state.plan = null;
  await persist(); res.json(state);
}));
app.post('/api/resolve', asyncRoute(async (req, res) => {
  state.plan = resolvePlan(state.plan, req.body.resolution, req.body.confirmed === true);
  await persist(); res.json(state);
}));
app.post('/api/execute', asyncRoute(async (_, res) => {
  const result = executePlan(state.plan);
  state.plan = result.plan; state.logs.unshift(result.log);
  await persist(); res.json(state);
}));
app.post('/api/reset', asyncRoute(async (_, res) => {
  state = initialState(); await persist(); res.json(state);
}));
if (process.env.NODE_ENV === 'production' || process.argv.includes('--production')) {
  app.use(express.static(path.resolve('dist')));
  app.get('*', (_, res) => res.sendFile(path.resolve('dist/index.html')));
}
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ error: err.message || 'Request failed.' });
});
const port = process.env.PORT || 3001;
app.listen(port, '0.0.0.0', () => console.log('CodeZero API listening on ' + port));
