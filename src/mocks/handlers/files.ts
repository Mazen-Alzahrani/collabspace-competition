import { http, HttpResponse } from 'msw';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, forcedError, ok, paginate, wait } from '../api';
import { fileDto } from '../dto';

const PER_PAGE = 15;
/** The OpenAPI: "Maximum file size: 20480 kilobytes." */
const MAX_BYTES = 20_480 * 1024;

const text = (data: FormData, key: string): string | null => {
  const value = data.get(key);
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
};

export const fileHandlers = [
  // `project_id` is not documented for GET /files; the demo honours it so the project tab can ask for its own files.
  http.get(`${BASE}/files`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    const projectId = new URL(request.url).searchParams.get('project_id');
    const items = getDb()
      .files.filter((file) => projectId === null || file.projectId === Number(projectId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(items, request, PER_PAGE);
    return ok({ ...page, data: page.data.map(fileDto) }, 'Files retrieved successfully.');
  }),

  /** multipart/form-data: file*, project_id, task_id, name (the real UploadFileRequest). */
  http.post(`${BASE}/files`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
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

    // Not `instanceof File`: the File class differs between the browser, jsdom and Node.
    const entry = data.get('file');
    const file = typeof entry === 'string' || entry === null ? null : entry;
    const projectId = text(data, 'project_id');
    const name = text(data, 'name');

    if (!file) problem('file', 'The file field is required.');
    else if (file.size > MAX_BYTES)
      problem('file', 'The file field must not be greater than 20480 kilobytes.');
    if (projectId && !db.projects.some((project) => project.id === Number(projectId)))
      problem('project_id', 'The selected project id is invalid.');
    if (name && name.length > 255)
      problem('name', 'The name field must not be greater than 255 characters.');
    if (!file || Object.keys(errors).length > 0)
      return fail(422, 'The given data was invalid.', errors);

    const created = {
      id: db.nextIds.file,
      name: name ?? file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      projectId: projectId ? Number(projectId) : null,
      uploadedBy: auth.user.id,
      createdAt: new Date().toISOString(),
    };
    db.files.push(created);
    db.nextIds.file += 1;
    saveDb();
    return ok(fileDto(created), 'File uploaded successfully.', 201);
  }),

  // The demo stores sizes only, so every download is a small placeholder text.
  http.get(`${BASE}/files/:id/download`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const file = getDb().files.find((candidate) => candidate.id === Number(params['id']));
    if (!file) return fail(404, 'File not found.');
    return new HttpResponse(
      `CollabSpace demo file: ${file.name}\nThe demo keeps no file contents, only this placeholder.\n`,
      {
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${file.name}"`,
        },
      },
    );
  }),
];
