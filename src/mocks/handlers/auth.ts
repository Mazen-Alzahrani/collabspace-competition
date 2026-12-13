import { http } from 'msw';
import { z } from 'zod';
import { DEMO_OTP } from '@/shared/config/demo';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, ok, readBody, tokenFor, wait } from '../api';
import { userDto } from '../dto';

const emailField = z.string().min(1, 'The email field is required.');
const passwordRules = z.string().min(8, 'The password field must be at least 8 characters.');

const loginBody = z.object({
  email: emailField,
  password: z.string(),
  remember: z.boolean().optional(),
});
const registerBody = z.object({
  name: z.string().min(1, 'The name field is required.'),
  email: z.email('The email field must be a valid email address.'),
  password: passwordRules,
  password_confirmation: z.string(),
});
const forgotBody = z.object({ email: emailField });
const otpBody = z.object({ email: emailField, otp: z.string() });
const resetBody = z.object({
  email: emailField,
  otp: z.string(),
  password: passwordRules,
  password_confirmation: z.string(),
});

const normalise = (email: string) => email.trim().toLowerCase();
const session = (user: Parameters<typeof userDto>[0]) => ({
  user: userDto(user),
  token: tokenFor(user),
  token_type: 'Bearer',
});

export const authHandlers = [
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    await wait();
    const body = await readBody(request, loginBody);
    if (!body.ok) return body.response;
    const user = getDb().users.find((candidate) => candidate.email === normalise(body.data.email));
    if (user?.password !== body.data.password) {
      return fail(422, 'The provided credentials are incorrect.', {
        email: ['These credentials do not match our records.'],
      });
    }
    return ok(session(user), 'Login successful');
  }),

  http.post(`${BASE}/auth/register`, async ({ request }) => {
    await wait();
    const body = await readBody(request, registerBody);
    if (!body.ok) return body.response;
    const db = getDb();
    const email = normalise(body.data.email);
    if (db.users.some((candidate) => candidate.email === email)) {
      return fail(422, 'The given data was invalid.', {
        email: ['The email has already been taken.'],
      });
    }
    if (body.data.password !== body.data.password_confirmation) {
      return fail(422, 'The given data was invalid.', {
        password: ['The password field confirmation does not match.'],
      });
    }
    const user = {
      id: db.nextIds.user,
      name: body.data.name.trim(),
      email,
      password: body.data.password,
      jobTitle: 'Team Member',
      role: 'Team Member' as const,
      about: null,
      phone: null,
      yearsOfExperience: 0,
      avatarUrl: null,
      availableStatus: 'available' as const,
      currentProjectId: null,
      createdAt: new Date().toISOString(),
    };
    db.nextIds.user += 1;
    db.users.push(user);
    saveDb();
    return ok(session(user), 'Registration successful', 201);
  }),

  http.post(`${BASE}/auth/logout`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    return auth.ok ? ok(null, 'Logged out') : auth.response;
  }),

  http.get(`${BASE}/auth/me`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const mine = getDb().tasks.filter((task) => task.assigneeId === auth.user.id);
    return ok({
      user: userDto(auth.user),
      stats: {
        completed_tasks: mine.filter((task) => task.status === 'Completed').length,
        total_tasks: mine.length,
        hours_worked: mine.length * 6,
      },
      // The newest few of the user's tasks, phrased like the real activity feed.
      recent_activities: [...mine]
        .sort((a, b) => b.id - a.id)
        .slice(0, 4)
        .map((task, index) => ({
          id: task.id,
          category: 'task',
          action: task.status === 'Completed' ? 'completed' : 'updated',
          description: `${task.status === 'Completed' ? 'Completed' : 'Updated'} task ${task.name}`,
          created_at: new Date(Date.now() - (index + 1) * 5 * 3_600_000).toISOString(),
        })),
    });
  }),

  // Always answers like the real flow so the demo never reveals which emails exist.
  http.post(`${BASE}/auth/forgot-password`, async ({ request }) => {
    await wait();
    const body = await readBody(request, forgotBody);
    return body.ok ? ok({ expires_in_minutes: 10 }, `Demo code: ${DEMO_OTP}`) : body.response;
  }),

  http.post(`${BASE}/auth/verify-reset-otp`, async ({ request }) => {
    await wait();
    const body = await readBody(request, otpBody);
    if (!body.ok) return body.response;
    return body.data.otp === DEMO_OTP
      ? ok(null, 'Code verified')
      : fail(422, 'The given data was invalid.', { otp: ['The code is invalid or has expired.'] });
  }),

  http.post(`${BASE}/auth/reset-password`, async ({ request }) => {
    await wait();
    const body = await readBody(request, resetBody);
    if (!body.ok) return body.response;
    if (body.data.otp !== DEMO_OTP) {
      return fail(422, 'The given data was invalid.', {
        otp: ['The code is invalid or has expired.'],
      });
    }
    if (body.data.password !== body.data.password_confirmation) {
      return fail(422, 'The given data was invalid.', {
        password: ['The password field confirmation does not match.'],
      });
    }
    const user = getDb().users.find((candidate) => candidate.email === normalise(body.data.email));
    if (!user) {
      return fail(422, 'The given data was invalid.', {
        email: ['We cannot find a user with that email.'],
      });
    }
    user.password = body.data.password;
    saveDb();
    return ok(null, 'Password reset');
  }),
];
