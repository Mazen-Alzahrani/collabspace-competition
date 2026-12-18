/// <reference types="node" />
import { File as NodeFile } from 'node:buffer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_OTP, DEMO_PASSWORD } from '@/shared/config/demo';
import { server } from '@/test/msw/server';
import { DEMO_ERROR_KEY, latency } from './api';
import { resetDb } from './db';
import { handlers } from './handlers';

const API = 'http://localhost/api/v1';

// Test helper only: response bodies are checked field by field, so a loose type is fine here.
// oxlint-disable-next-line typescript/no-explicit-any
type Json = Record<string, any>;

interface CallInit extends Omit<RequestInit, 'body'> {
  token?: string;
  body?: unknown;
}

async function call(path: string, init: CallInit = {}) {
  const { token, body, ...rest } = init;
  const response = await fetch(`${API}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  return { status: response.status, json: (await response.json()) as Json };
}

async function login(email: string): Promise<string> {
  const { json } = await call('/auth/login', {
    method: 'POST',
    body: { email, password: DEMO_PASSWORD },
  });
  return json['data'].token as string;
}

beforeEach(() => {
  latency.ms = 0;
  resetDb();
  server.use(...handlers);
});

describe('demo auth', () => {
  it('signs in a seeded account and returns its role', async () => {
    const { status, json } = await call('/auth/login', {
      method: 'POST',
      body: { email: 'pm@demo.com', password: DEMO_PASSWORD },
    });
    expect(status).toBe(200);
    expect(json['data'].user.roles).toEqual(['Project Manager']);
    expect(json['data'].token_type).toBe('Bearer');
  });

  it('rejects wrong credentials with a field error', async () => {
    const { status, json } = await call('/auth/login', {
      method: 'POST',
      body: { email: 'pm@demo.com', password: 'nope' },
    });
    expect(status).toBe(422);
    expect(json['errors'].email).toHaveLength(1);
  });

  it('sign-up creates a Team Member who can then sign in', async () => {
    const created = await call('/auth/register', {
      method: 'POST',
      body: {
        name: 'New Person',
        email: 'new@example.com',
        password: 'password1',
        password_confirmation: 'password1',
      },
    });
    expect(created.status).toBe(201);
    expect(created.json['data'].user.roles).toEqual(['Team Member']);

    const again = await call('/auth/login', {
      method: 'POST',
      body: { email: 'NEW@example.com', password: 'password1' },
    });
    expect(again.status).toBe(200);
  });

  it('refuses a duplicate email and a mismatched confirmation', async () => {
    const duplicate = await call('/auth/register', {
      method: 'POST',
      body: {
        name: 'Dup',
        email: 'admin@demo.com',
        password: 'password1',
        password_confirmation: 'password1',
      },
    });
    expect(duplicate.status).toBe(422);
    const mismatch = await call('/auth/register', {
      method: 'POST',
      body: {
        name: 'Mis',
        email: 'mis@example.com',
        password: 'password1',
        password_confirmation: 'other-pass',
      },
    });
    expect(mismatch.json['errors'].password).toHaveLength(1);
  });

  it('answers 401 without a token', async () => {
    expect((await call('/auth/me')).status).toBe(401);
  });

  it('resets a password with the demo code', async () => {
    const bad = await call('/auth/verify-reset-otp', {
      method: 'POST',
      body: { email: 'pm@demo.com', otp: '000000' },
    });
    expect(bad.status).toBe(422);
    const good = await call('/auth/reset-password', {
      method: 'POST',
      body: {
        email: 'pm@demo.com',
        otp: DEMO_OTP,
        password: 'brandnew1',
        password_confirmation: 'brandnew1',
      },
    });
    expect(good.status).toBe(200);
    const signedIn = await call('/auth/login', {
      method: 'POST',
      body: { email: 'pm@demo.com', password: 'brandnew1' },
    });
    expect(signedIn.status).toBe(200);
  });
});

describe('demo projects', () => {
  it('lists projects in two pages', async () => {
    const token = await login('member@demo.com');
    const first = await call('/projects?page=1', { token });
    const second = await call('/projects?page=2', { token });
    expect(first.json['data'].meta.last_page).toBe(2);
    expect(first.json['data'].data).toHaveLength(6);
    expect(second.json['data'].data).toHaveLength(2);
  });

  it('refuses project creation for a Team Member like the real server', async () => {
    const token = await login('member@demo.com');
    const { status } = await call('/projects', {
      method: 'POST',
      token,
      body: { name: 'X', start_date: '2026-12-01T00:00:00', deadline: '2026-12-31T23:59:59' },
    });
    expect(status).toBe(403);
  });

  it('lets a Project Manager create a project that shows up in the list', async () => {
    const token = await login('pm@demo.com');
    const created = await call('/projects', {
      method: 'POST',
      token,
      body: {
        name: 'Fresh Project',
        start_date: '2026-12-01T00:00:00',
        deadline: '2026-12-31T23:59:59',
        priority: 'High',
        status: 'Pending',
      },
    });
    expect(created.status).toBe(201);
    const list = await call('/projects?page=1', { token });
    expect(list.json['data'].data[0].name).toBe('Fresh Project');
    expect(list.json['data'].meta.total).toBe(9);
  });

  it('validates required fields and the date order', async () => {
    const token = await login('pm@demo.com');
    const missing = await call('/projects', { method: 'POST', token, body: {} });
    expect(missing.status).toBe(422);
    expect(Object.keys(missing.json['errors'])).toContain('name');
    const backwards = await call('/projects', {
      method: 'POST',
      token,
      body: { name: 'B', start_date: '2026-12-31T00:00:00', deadline: '2026-12-01T00:00:00' },
    });
    expect(backwards.json['errors'].deadline).toHaveLength(1);
  });

  it('serves detail and team progress for a project', async () => {
    const token = await login('member@demo.com');
    const detail = await call('/projects/1', { token });
    expect(detail.json['data'].tasks_statistics.total).toBeGreaterThan(0);
    const teams = await call('/projects/1/teams', { token });
    expect(teams.json['data'].length).toBeGreaterThan(0);
    expect((await call('/projects/999', { token })).status).toBe(404);
  });
});

describe('demo tasks', () => {
  it('lists tasks across pages and persists a status move', async () => {
    const token = await login('member@demo.com');
    const page1 = await call('/tasks?page=1', { token });
    expect(page1.json['data'].meta.last_page).toBeGreaterThan(1);
    const target = page1.json['data'].data[0];
    const next = target.status === 'Completed' ? 'Pending' : 'Completed';
    const moved = await call(`/tasks/${target.id}/status`, {
      method: 'PATCH',
      token,
      body: { status: next },
    });
    expect(moved.status).toBe(200);
    const after = await call('/tasks?page=1', { token });
    expect(after.json['data'].data[0].status).toBe(next);
    const invalid = await call(`/tasks/${target.id}/status`, {
      method: 'PATCH',
      token,
      body: { status: 'Nope' },
    });
    expect(invalid.status).toBe(422);
  });

  it('creates a task in an existing project only', async () => {
    const token = await login('member@demo.com');
    const ok = await call('/tasks', {
      method: 'POST',
      token,
      body: { name: 'New task', project_id: 1, priority: 'Low', status: 'Pending' },
    });
    expect(ok.status).toBe(201);
    const bad = await call('/tasks', {
      method: 'POST',
      token,
      body: { name: 'Orphan', project_id: 999 },
    });
    expect(bad.status).toBe(422);
  });
});

describe('demo dashboard', () => {
  it('summarises the db for every period', async () => {
    const token = await login('member@demo.com');
    for (const period of ['year', '6_months', '3_months', '30_days', '7_days']) {
      const { status, json } = await call(`/dashboard?period=${period}`, { token });
      expect(status).toBe(200);
      expect(json['data'].overview.tasks.total).toBeGreaterThan(0);
      expect(json['data'].project_overview.data.length).toBeGreaterThan(0);
    }
  });

  it('can simulate a server error through the demo switch', async () => {
    const token = await login('member@demo.com');
    window.localStorage.setItem(DEMO_ERROR_KEY, '500');
    expect((await call('/dashboard', { token })).status).toBe(500);
    window.localStorage.removeItem(DEMO_ERROR_KEY);
    expect((await call('/dashboard', { token })).status).toBe(200);
  });
});

describe('demo meetings', () => {
  it('lists the meetings soonest first', async () => {
    const token = await login('member@demo.com');
    const { status, json } = await call('/meetings?page=1', { token });
    expect(status).toBe(200);
    const items = json['data'].data as { meeting_date: string; start_time: string }[];
    expect(items.length).toBeGreaterThan(5);
    const keys = items.map((item) => `${item.meeting_date}${item.start_time}`);
    expect(keys).toEqual([...keys].sort());
    expect(items[0]).toMatchObject({
      status: expect.any(String),
      meeting_link: expect.any(String),
    });
  });

  it('serves one meeting with its project and participants, and 404s an unknown one', async () => {
    const token = await login('member@demo.com');
    const detail = await call('/meetings/1', { token });
    expect(detail.json['data'].project.name).toEqual(expect.any(String));
    expect(detail.json['data'].participants.length).toBeGreaterThan(0);
    expect((await call('/meetings/999', { token })).status).toBe(404);
  });

  it('lets anyone schedule a meeting, which then shows in the list and on the dashboard', async () => {
    const token = await login('member@demo.com');
    const before = await call('/meetings', { token });
    const created = await call('/meetings', {
      method: 'POST',
      token,
      body: {
        title: 'New sync',
        meeting_date: '2099-01-01',
        start_time: '10:00',
        end_time: '11:00',
        meeting_link: 'https://meet.example.com/new',
        project_id: 1,
      },
    });
    expect(created.status).toBe(201);
    const after = await call('/meetings', { token });
    expect(after.json['data'].meta.total).toBe(before.json['data'].meta.total + 1);
    const dashboard = await call('/dashboard', { token });
    const titles = dashboard.json['data'].upcoming_meetings.items.map(
      (item: { title: string }) => item.title,
    );
    expect(titles).toContain('New sync');
  });

  it('validates the fields like Laravel', async () => {
    const token = await login('member@demo.com');
    const empty = await call('/meetings', { method: 'POST', token, body: {} });
    expect(empty.status).toBe(422);
    expect(Object.keys(empty.json['errors'])).toEqual(
      expect.arrayContaining(['title', 'meeting_date', 'start_time', 'end_time', 'meeting_link']),
    );
    const backwards = await call('/meetings', {
      method: 'POST',
      token,
      body: {
        title: 'B',
        meeting_date: '2099-01-01',
        start_time: '11:00',
        end_time: '10:00',
        meeting_link: 'https://meet.example.com/b',
        project_id: 1,
      },
    });
    expect(backwards.json['errors'].end_time).toHaveLength(1);
    const noProject = await call('/meetings', {
      method: 'POST',
      token,
      body: {
        title: 'B',
        meeting_date: '2099-01-01',
        start_time: '10:00',
        end_time: '11:00',
        meeting_link: 'https://meet.example.com/b',
        project_id: 999,
      },
    });
    expect(noProject.json['errors'].project_id).toHaveLength(1);
  });

  it('requires a token', async () => {
    expect((await call('/meetings')).status).toBe(401);
  });
});

interface Upload {
  type: string;
  /** The file name the browser would send (default "file"). */
  filename?: string;
  /** Plain ASCII: the body is built by hand (see below). */
  content: string;
}

/**
 * Sends a multipart/form-data body written out as text. A real File or FormData would be streamed by
 * Node's fetch, which fails with "content-length mismatch" on some Node versions when the body comes
 * from jsdom; a text body behaves the same everywhere.
 */
async function submitMultipart(
  path: string,
  token: string,
  fields: Record<string, string | Upload>,
  method = 'POST',
) {
  const boundary = '----collabspace-test-boundary';
  let body = '';
  for (const [key, value] of Object.entries(fields)) {
    body += `--${boundary}\r\n`;
    body +=
      typeof value === 'string'
        ? `Content-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`
        : `Content-Disposition: form-data; name="${key}"; filename="${value.filename ?? 'file'}"\r\nContent-Type: ${value.type}\r\n\r\n${value.content}\r\n`;
  }
  body += `--${boundary}--\r\n`;
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
    },
    body,
  });
  return { status: response.status, json: (await response.json()) as Json };
}

const submitProfile = (token: string, fields: Record<string, string | Upload>, method = 'POST') =>
  submitMultipart('/auth/profile', token, fields, method);

describe('demo profile', () => {
  // jsdom replaces `File`, and on newer Node versions the multipart parser behind `request.formData()`
  // builds file parts with the global `File`, so an uploaded file fails to parse. Use Node's own.
  const withNodeFile = () => vi.stubGlobal('File', NodeFile);
  afterEach(() => vi.unstubAllGlobals());

  it('returns the profile fields and the recent activity with /auth/me', async () => {
    const token = await login('member@demo.com');
    const { json } = await call('/auth/me', { token });
    expect(json['data'].user).toMatchObject({
      about: expect.any(String),
      years_of_experience: expect.any(Number),
      created_at: expect.any(String),
      available_status: expect.any(String),
    });
    expect(Array.isArray(json['data'].recent_activities)).toBe(true);
    expect(json['data'].recent_activities.length).toBeLessThanOrEqual(4);
  });

  it('saves the profile sent as multipart and shows it on the next /auth/me', async () => {
    const token = await login('member@demo.com');
    const { status } = await submitProfile(token, {
      name: 'Layla Hassan',
      job_title: 'Engineer',
      about: 'Hello',
      phone: '+966 50 000 0000',
      available_status: 'busy',
      years_of_experience: '12',
    });
    expect(status).toBe(200);
    const { json } = await call('/auth/me', { token });
    expect(json['data'].user).toMatchObject({
      name: 'Layla Hassan',
      job_title: 'Engineer',
      about: 'Hello',
      phone: '+966 50 000 0000',
      available_status: 'busy',
      years_of_experience: 12,
    });
  });

  it('answers PUT the same way as POST', async () => {
    const token = await login('member@demo.com');
    expect((await submitProfile(token, { name: 'Put Name' }, 'PUT')).status).toBe(200);
  });

  it('clears the phone and the current project when they are sent empty', async () => {
    const token = await login('member@demo.com');
    await submitProfile(token, { phone: '+966 50 000 0000', current_project_id: '1' });
    await submitProfile(token, { phone: '', current_project_id: '' });
    const { json } = await call('/auth/me', { token });
    expect(json['data'].user.phone).toBeNull();
    expect(json['data'].user.current_project_id).toBeNull();
  });

  it('validates like Laravel and changes nothing when it refuses', async () => {
    const token = await login('member@demo.com');
    const before = (await call('/auth/me', { token })).json['data'].user.name;
    const { status, json } = await submitProfile(token, {
      email: 'pm@demo.com',
      years_of_experience: '61',
      available_status: 'sleeping',
      current_project_id: '9999',
      about: 'a'.repeat(2001),
    });
    expect(status).toBe(422);
    expect(Object.keys(json['errors']).sort()).toEqual([
      'about',
      'available_status',
      'current_project_id',
      'email',
      'years_of_experience',
    ]);
    expect((await call('/auth/me', { token })).json['data'].user.name).toBe(before);
  });

  it('accepts a small image as the avatar, then removes it', async () => {
    withNodeFile();
    const token = await login('member@demo.com');
    const image = { type: 'image/png', content: 'abc' };
    // Compared as a whole so a failure prints the server's answer, not only the status.
    expect(await submitProfile(token, { avatar: image })).toMatchObject({ status: 200 });
    const saved = (await call('/auth/me', { token })).json['data'].user.avatar_url as string;
    expect(saved).toMatch(/^data:image\/png;base64,/);
    expect((await call('/auth/profile/avatar', { method: 'DELETE', token })).status).toBe(200);
    expect((await call('/auth/me', { token })).json['data'].user.avatar_url).toBeNull();
  });

  it('refuses an avatar that is not an image or is too big for the demo storage', async () => {
    withNodeFile();
    const token = await login('member@demo.com');
    const pdf = { type: 'application/pdf', content: 'abcde' };
    const big = { type: 'image/png', content: 'a'.repeat(150_001) };
    expect(await submitProfile(token, { avatar: pdf })).toMatchObject({
      status: 422,
      json: { errors: { avatar: [expect.any(String)] } },
    });
    expect(await submitProfile(token, { avatar: big })).toMatchObject({
      status: 422,
      json: { errors: { avatar: [expect.any(String)] } },
    });
  });

  it('requires a token', async () => {
    const response = await fetch(`${API}/auth/profile`, { method: 'POST', body: new FormData() });
    expect(response.status).toBe(401);
  });
});

describe('demo notifications', () => {
  it("lists the caller's notifications newest first, with meta next to data", async () => {
    const token = await login('member@demo.com');
    const { status, json } = await call('/notifications', { token });
    expect(status).toBe(200);
    expect(Array.isArray(json['data'])).toBe(true);
    expect(json['data'][0]).toMatchObject({ id: expect.any(String), is_read: false });
    const times = json['data'].map((item: Json) => item['created_at'] as string);
    expect(times).toEqual([...times].sort((a, b) => b.localeCompare(a)));
    expect(json['meta']).toMatchObject({ current_page: 1, unread_count: 3 });
  });

  it('counts unread and updates the count after marking one as read', async () => {
    const token = await login('member@demo.com');
    expect((await call('/notifications/unread-count', { token })).json['data']).toEqual({
      unread_count: 3,
    });
    const first = (await call('/notifications', { token })).json['data'][0].id as string;
    const read = await call(`/notifications/${first}/read`, { method: 'PATCH', token });
    expect(read.json['data']).toMatchObject({ id: first, is_read: true });
    expect((await call('/notifications/unread-count', { token })).json['data']).toEqual({
      unread_count: 2,
    });
  });

  it('marks all as read and says how many it changed', async () => {
    const token = await login('member@demo.com');
    const { json } = await call('/notifications/mark-all-read', { method: 'POST', token });
    expect(json['data']).toEqual({ marked_count: 3 });
    expect((await call('/notifications/unread-count', { token })).json['data']).toEqual({
      unread_count: 0,
    });
  });

  it("deletes one, and 404s another user's notification and an unknown one", async () => {
    const token = await login('member@demo.com');
    const list = (await call('/notifications', { token })).json['data'] as Json[];
    const otherId = 'n-1-1'; // belongs to the first user, not to this one
    expect((await call(`/notifications/${otherId}`, { method: 'DELETE', token })).status).toBe(404);
    expect((await call('/notifications/nope/read', { method: 'PATCH', token })).status).toBe(404);
    expect(
      (await call(`/notifications/${list[0]?.['id']}`, { method: 'DELETE', token })).status,
    ).toBe(200);
    expect((await call('/notifications', { token })).json['data']).toHaveLength(list.length - 1);
  });

  it('requires a token', async () => {
    expect((await call('/notifications')).status).toBe(401);
    expect((await call('/notifications/unread-count')).status).toBe(401);
  });
});

describe('demo files', () => {
  // Same reason as the profile tests: file parts need Node's own `File` to be parsed.
  afterEach(() => vi.unstubAllGlobals());

  it('lists the files of one project, newest first, in the FileAttachmentResource shape', async () => {
    const token = await login('member@demo.com');
    const { status, json } = await call('/files?project_id=1', { token });
    expect(status).toBe(200);
    const files = json['data'].data as Json[];
    expect(files).toHaveLength(5);
    expect(files.every((file) => file['project_id'] === 1)).toBe(true);
    const dates = files.map((file) => String(file['created_at']));
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
    expect(files[0]).toMatchObject({
      name: 'Design mockups.pdf',
      file_size_formatted: '6.4 MB',
      uploaded_by: 'Sara Member',
      project: { id: 1, name: 'Atlas Redesign' },
    });
  });

  it('lists every file when no project is given, and counts files per project', async () => {
    const token = await login('member@demo.com');
    expect((await call('/files', { token })).json['data'].meta.total).toBe(8);
    expect((await call('/projects/2', { token })).json['data'].counts.files).toBe(2);
  });

  it('uploads a file to a project and shows it first in that project', async () => {
    vi.stubGlobal('File', NodeFile);
    const token = await login('member@demo.com');
    const result = await submitMultipart('/files', token, {
      file: { type: 'application/pdf', filename: 'Plan.pdf', content: 'abc' },
      project_id: '3',
      name: 'Launch plan.pdf',
    });
    expect(result).toMatchObject({
      status: 201,
      json: { data: { name: 'Launch plan.pdf', project_id: 3, file_size: 3 } },
    });
    const list = (await call('/files?project_id=3', { token })).json['data'].data as Json[];
    expect(list[0]).toMatchObject({ name: 'Launch plan.pdf' });
  });

  it('keeps the file name when no name is sent, and refuses a missing file or project', async () => {
    vi.stubGlobal('File', NodeFile);
    const token = await login('member@demo.com');
    expect(
      await submitMultipart('/files', token, {
        file: { type: 'image/png', filename: 'logo.png', content: 'abc' },
        project_id: '1',
      }),
    ).toMatchObject({ status: 201, json: { data: { name: 'logo.png' } } });
    expect(await submitMultipart('/files', token, { project_id: '1' })).toMatchObject({
      status: 422,
      json: { errors: { file: [expect.any(String)] } },
    });
    expect(
      await submitMultipart('/files', token, {
        file: { type: 'image/png', content: 'abc' },
        project_id: '999',
      }),
    ).toMatchObject({ status: 422, json: { errors: { project_id: [expect.any(String)] } } });
  });

  it('downloads a placeholder with a file name, and answers 404 for an unknown file', async () => {
    const token = await login('member@demo.com');
    const response = await fetch(`${API}/files/1/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Disposition')).toContain('Design mockups.pdf');
    expect(await response.text()).toContain('Design mockups.pdf');
    const missing = await fetch(`${API}/files/999/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(missing.status).toBe(404);
  });

  it('requires a token', async () => {
    expect((await call('/files')).status).toBe(401);
  });
});
