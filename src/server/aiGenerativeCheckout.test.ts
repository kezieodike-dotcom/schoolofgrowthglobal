import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import type { AddressInfo } from 'node:net';
import { PROFESSIONAL_COURSES } from '../data/professionalCourses.js';
import { PLANS, hasCourseAccess, hasMentorshipAccess } from '../lib/pricing.js';

const id = 'artificial-intelligence-generative-ai';

test('one 20000-naira AI payment opens all six modules and restores the same course entitlement', async t => {
  const course = PROFESSIONAL_COURSES.find(course => String(course.id) === id);
  assert.ok(course, 'The combined AI course must be registered for checkout and the student dashboard');
  assert.equal(course.moduleCount, 6);
  const plan = PLANS[course.id];
  assert.equal(plan.amountKobo, 2_000_000);
  assert.equal(plan.kind, 'individual-course');
  const previous = { PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY, SUPABASE_URL: process.env.SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY };
  process.env.PAYSTACK_SECRET_KEY = 'ai-fixture-secret';
  process.env.SUPABASE_URL = 'https://ai-storage.example.test';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'fixture-service-key';
  t.after(() => { for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  const { createPaymentRouter } = await import('./paymentRoutes.js');
  const { createLmsRouter } = await import('./lmsRoutes.js');
  const privateCourse = { id, title: course.title, published: true,
    sourceLines: ['Private source audit'], facilitatorGuide: ['Private instructor guidance'],
    modules: Array.from({ length: 6 }, (_, i) => ({ id: `module-${i + 1}`, title: `AI topic ${i + 1}`,
      lessons: [{ id: `module-${i + 1}-lesson-1`, title: `Lesson ${i + 1}`, blocks: [{ id: `block-${i + 1}`, type: 'reading', content: `Paid lesson body ${i + 1}` }] }],
    })),
  };
  let ready = true;
  let charge: any;
  const originalFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.hostname === 'ai-storage.example.test') {
      assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer fixture-service-key');
      return ready ? Response.json({ ...privateCourse, id: url.pathname.split('/').at(-1)!.replace(/\.json$/, '') })
        : Response.json({ statusCode: '404' }, { status: 400 });
    }
    if (url.hostname === 'api.paystack.co') {
      if (url.pathname === '/transaction/initialize') {
        charge = JSON.parse(String(init?.body));
        return Response.json({ status: true, data: { authorization_url: 'https://checkout.example.test', reference: 'ai-paid-fixture' } });
      }
      return Response.json({ status: true, data: { status: 'success', domain: 'live', reference: url.pathname.split('/').at(-1), amount: url.pathname.endsWith('underpaid') ? 1_500_000 : charge.amount, currency: 'NGN', metadata: charge.metadata, customer: { email: 'learner@example.test' } } });
    }
    return originalFetch(input, init);
  });
  const app = express(); app.use(express.json(), createPaymentRouter(), createLmsRouter());
  const server = app.listen(0, '127.0.0.1'); await new Promise<void>(resolve => server.once('listening', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const get = (path: string, token?: string) => fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  const initialize = () => fetch(base + '/payments/initialize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: id, email: 'learner@example.test', amount: 1 }) });
  assert.equal((await get('/lms/courses/' + id)).status, 401);
  ready = false;
  assert.equal((await initialize()).status, 409);
  assert.equal(charge, undefined);
  ready = true;
  assert.equal((await initialize()).status, 200);
  assert.equal(charge.amount, 2_000_000, 'The server must ignore client-supplied prices');
  assert.equal(charge.metadata.plan, id);
  assert.equal((await get('/payments/verify/underpaid')).status, 422);
  const verified = await get('/payments/verify/ai-paid-fixture');
  assert.equal(verified.status, 200);
  const { entitlement } = await verified.json();
  assert.equal(entitlement.plan, id);
  assert.equal(JSON.parse(Buffer.from(entitlement.leadershipAccess.token.split('.')[0], 'base64url').toString('utf8')).id, id);
  assert.equal(hasCourseAccess([entitlement], 'Emerging Leaders'), false);
  assert.equal(hasMentorshipAccess([entitlement]), false);
  const opened = await get('/lms/courses/' + id, entitlement.leadershipAccess.token);
  assert.equal(opened.status, 200);
  const publicCourse = await opened.json();
  assert.equal(publicCourse.modules.length, 6);
  assert.deepEqual(Object.keys(publicCourse).sort(), ['id', 'modules', 'title']);
  for (const module of publicCourse.modules) assert.ok(module.lessons[0].blocks[0].content.startsWith('Paid lesson body'));
  assert.equal((await get('/lms/courses/ai-001', entitlement.leadershipAccess.token)).status, 401);
  assert.equal((await get('/lms/courses/leadership-001', entitlement.leadershipAccess.token)).status, 401);
  const restored = await (await get('/payments/verify/ai-paid-fixture')).json();
  assert.equal(restored.entitlement.plan, id);
  assert.equal(restored.entitlement.email, 'learner@example.test');
  assert.equal(JSON.parse(Buffer.from(restored.entitlement.leadershipAccess.token.split('.')[0], 'base64url').toString('utf8')).id, id);
  const catalogue = await (await get('/lms/professional/availability')).json();
  assert.equal(catalogue.outlines[id].length, 6);
  assert.ok(catalogue.available[id].startsWith(`/lms/${id}/`));
  assert.ok(!JSON.stringify(catalogue).includes('Paid lesson body'));
});
