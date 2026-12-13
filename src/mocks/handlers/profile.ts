import { http } from 'msw';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, ok, wait } from '../api';
import { userDto } from '../dto';
import type { MockUser } from '../types';

const STATUSES = ['available', 'busy', 'away', 'offline'] as const;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
/** Demo only: the "server" is the browser's storage, so uploads must stay small. */
const MAX_AVATAR_BYTES = 150_000;

const text = (data: FormData, key: string): string | null | undefined => {
  const value = data.get(key);
  if (typeof value !== 'string') return undefined;
  return value.trim() === '' ? null : value.trim();
};

async function toDataUrl(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${file.type};base64,${btoa(binary)}`;
}

/** PUT and POST /auth/profile: multipart/form-data, every field optional, like the real UpdateProfileRequest. */
async function updateProfile(request: Request, user: MockUser) {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fail(422, 'The given data was invalid.', {
      body: ['Send the form as multipart/form-data.'],
    });
  }
  const db = getDb();
  const errors: Record<string, string[]> = {};
  const problem = (field: string, message: string) => (errors[field] ??= []).push(message);

  const name = text(data, 'name') ?? text(data, 'full_name');
  const email = text(data, 'email');
  const jobTitle = text(data, 'job_title');
  const about = text(data, 'about');
  const phone = text(data, 'phone');
  const status = text(data, 'available_status');
  const years = text(data, 'years_of_experience');
  const projectId = text(data, 'current_project_id');
  // Not `instanceof File`: the File class differs between the browser, jsdom and Node.
  const entry = data.get('avatar');
  const avatar = typeof entry === 'string' || entry === null || entry.size === 0 ? null : entry;

  if (name === null) problem('name', 'The name field must not be empty.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    problem('email', 'The email field must be a valid email address.');
  if (
    email &&
    db.users.some((other) => other.id !== user.id && other.email === email.toLowerCase())
  ) {
    problem('email', 'The email has already been taken.');
  }
  if (about && about.length > 2000)
    problem('about', 'The about field must not be greater than 2000 characters.');
  if (phone && phone.length > 30)
    problem('phone', 'The phone field must not be greater than 30 characters.');
  if (status && !STATUSES.some((value) => value === status))
    problem('available_status', 'The selected available status is invalid.');
  if (years && !(/^\d+$/.test(years) && Number(years) <= 60))
    problem('years_of_experience', 'The years of experience field must be between 0 and 60.');
  if (projectId && !db.projects.some((project) => project.id === Number(projectId)))
    problem('current_project_id', 'The selected current project id is invalid.');
  if (avatar) {
    if (!IMAGE_TYPES.includes(avatar.type)) problem('avatar', 'The avatar field must be an image.');
    else if (avatar.size > MAX_AVATAR_BYTES)
      problem('avatar', 'The avatar field must not be greater than 150 kilobytes.');
  }
  if (Object.keys(errors).length > 0) return fail(422, 'The given data was invalid.', errors);

  if (name) user.name = name;
  if (email) user.email = email.toLowerCase();
  if (jobTitle !== undefined) user.jobTitle = jobTitle ?? '';
  if (about !== undefined) user.about = about;
  if (phone !== undefined) user.phone = phone;
  if (status) user.availableStatus = status as MockUser['availableStatus'];
  if (years) user.yearsOfExperience = Number(years);
  if (projectId !== undefined) user.currentProjectId = projectId ? Number(projectId) : null;
  if (avatar) user.avatarUrl = await toDataUrl(avatar);
  saveDb();
  return ok(userDto(user), 'Profile updated successfully.');
}

export const profileHandlers = [
  http.post(`${BASE}/auth/profile`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    return auth.ok ? updateProfile(request, auth.user) : auth.response;
  }),

  http.put(`${BASE}/auth/profile`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    return auth.ok ? updateProfile(request, auth.user) : auth.response;
  }),

  http.delete(`${BASE}/auth/profile/avatar`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    auth.user.avatarUrl = null;
    saveDb();
    return ok(userDto(auth.user), 'Avatar removed successfully.');
  }),
];
