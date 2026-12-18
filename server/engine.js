import { randomUUID } from 'node:crypto';

export const files = [
  { path: 'backend-api/authController.ts', repo: 'backend-api', name: 'authController.ts', lockable: true, code: 'export async function login(req: LoginRequest) {\n  const user = await authenticate(req);\n  const token = issueToken(user);\n  return { token, userId: user.id };\n}' },
  { path: 'backend-api/userSchema.ts', repo: 'backend-api', name: 'userSchema.ts', lockable: true, code: 'export interface LoginResponse {\n  token: string;\n  userId: string;\n}' },
  { path: 'backend-api/routes.ts', repo: 'backend-api', name: 'routes.ts', code: "import { login } from './authController';\n\nrouter.post('/login', login);" },
  { path: 'frontend-web/AuthContext.tsx', repo: 'frontend-web', name: 'AuthContext.tsx', line: 18, code: 'export async function signIn() {\n  const data = await api.post("/login");\n  return { token: data.token, id: data.userId };\n}' },
  { path: 'frontend-web/ProfileCard.tsx', repo: 'frontend-web', name: 'ProfileCard.tsx', line: 24, code: 'export function ProfileCard({ session }) {\n  return <span>{session.userId}</span>;\n}' },
  { path: 'mobile-app/useSession.ts', repo: 'mobile-app', name: 'useSession.ts', line: 12, code: 'export function useSession() {\n  const data = useLoginResponse();\n  return { id: data.userId, token: data.token };\n}' }
];
export const consumers = files.filter(f => f.line);
export function initialState() {
  return { locks: { 'backend-api/authController.ts': false, 'backend-api/userSchema.ts': false }, plan: null, logs: [] };
}
export function generatePlan(prompt, locks) {
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 1000) throw new Error('Enter an instruction of up to 1,000 characters.');
  const safe = /\b(log|logging|debug|console)\b/i.test(prompt) && !/\b(rename|remove|breaking|instead|replace|refactor)\b/i.test(prompt);
  const breaking = /\b(userId|user\.id|refactor|rename|contract)\b/i.test(prompt);
  if (!safe && !breaking) throw new Error('This simulation supports login debug logging or changing userId to user.id. Try a demo prompt.');
  const kind = safe ? 'safe' : 'breaking';
  return { id: randomUUID(), prompt: prompt.trim(), kind, resolution: null, status: safe ? 'ready' : 'blocked', locked: !!locks[files[0].path] || (!safe && !!locks[files[1].path]), affected: safe ? [] : consumers.map(({path, line}) => ({path, line})), createdAt: new Date().toISOString() };
}
export function resolvePlan(plan, resolution, confirmed) {
  if (!plan || plan.status !== 'blocked') throw new Error('Generate a blocked plan first.');
  if (!['expand', 'adapter', 'override'].includes(resolution)) throw new Error('Unknown resolution.');
  if (resolution === 'override' && plan.locked && !confirmed) throw new Error('Confirm the contract lock override first.');
  if (plan.locked && !confirmed) throw new Error('Protected contract changes require explicit approval.');
  return { ...plan, resolution, status: 'ready' };
}
export function executePlan(plan) {
  if (!plan || plan.status !== 'ready') throw new Error('Only a ready plan can be executed.');
  const paths = [files[0].path];
  if (plan.kind === 'breaking' && plan.resolution === 'expand') paths.push(files[1].path, ...consumers.map(f => f.path));
  if (plan.kind === 'breaking' && plan.resolution === 'adapter') paths.push(files[1].path);
  return { plan: { ...plan, status: 'executed' }, log: { id: randomUUID(), at: new Date().toISOString(), kind: plan.kind, resolution: plan.resolution, paths, message: plan.kind === 'safe' ? 'Debug log added to login handler.' : plan.resolution === 'expand' ? 'Producer and all three consumers updated in simulation.' : plan.resolution === 'adapter' ? 'Deprecated userId alias preserved.' : 'Breaking change applied with explicit override.' } };
}
