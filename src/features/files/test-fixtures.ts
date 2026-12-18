export const API = 'http://localhost/api/v1';

/** Now, in the tests (UTC), so relative times are stable. */
export const NOW = new Date('2026-12-13T10:00:00Z');

interface ApiFile {
  id: number;
  name: string;
  file_path: string;
  file_size: number;
  file_size_formatted: string;
  mime_type: string | null;
  url: string;
  project_id: number | null;
  task_id: number | null;
  uploaded_by: string;
  uploaded_by_id: number;
  project: { id: number; name: string } | null;
  task: null;
  uploader: { id: number; name: string; email: string } | null;
  created_at: string | null;
  updated_at: string | null;
}

/** A FileAttachmentResource as the OpenAPI describes it. */
export const apiFile = (overrides: Partial<ApiFile> & Pick<ApiFile, 'id'>): ApiFile => ({
  name: 'Design mockups.pdf',
  file_path: 'uploads/design.pdf',
  file_size: 6_710_886,
  file_size_formatted: '6.4 MB',
  mime_type: 'application/pdf',
  url: 'https://example.com/design.pdf',
  project_id: 1,
  task_id: null,
  uploaded_by: 'Ahmed Hassan',
  uploaded_by_id: 4,
  project: { id: 1, name: 'Alpha' },
  task: null,
  uploader: { id: 4, name: 'Ahmed Hassan', email: 'ahmed@example.com' },
  created_at: '2026-12-13T09:00:00.000000Z',
  updated_at: '2026-12-13T09:00:00.000000Z',
  ...overrides,
});

/** GET /files as a Laravel resource collection. */
export const listResponse = (items: ApiFile[], lastPage = 1) => ({
  success: true,
  message: 'Files retrieved successfully.',
  data: {
    data: items,
    links: { first: null, last: null, prev: null, next: null },
    meta: { current_page: 1, last_page: lastPage, per_page: 15, total: items.length },
  },
});
