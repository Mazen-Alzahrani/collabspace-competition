import { describe, expect, it, vi } from 'vitest';
import { logger } from '@/shared/lib/logger';
import { apiFile } from '../test-fixtures';
import { fileListSchema } from './files.schemas';

describe('fileListSchema', () => {
  it('reads a Laravel resource collection and its last page', () => {
    const result = fileListSchema.parse({
      data: [apiFile({ id: 1 })],
      meta: { last_page: 3 },
    });
    expect(result.lastPage).toBe(3);
    expect(result.items[0]).toEqual({
      id: 1,
      name: 'Design mockups.pdf',
      sizeLabel: '6.4 MB',
      mimeType: 'application/pdf',
      projectId: 1,
      uploadedBy: 'Ahmed Hassan',
      createdAt: '2026-12-13T09:00:00.000000Z',
    });
  });

  it('also accepts a plain array (the docs leave `data` untyped)', () => {
    const result = fileListSchema.parse([apiFile({ id: 1 }), apiFile({ id: 2 })]);
    expect(result).toMatchObject({ lastPage: 1, items: [{ id: 1 }, { id: 2 }] });
  });

  it('keeps a file whose optional fields are missing or empty', () => {
    const result = fileListSchema.parse([
      { id: 5, name: 'a.txt', uploaded_by: '', project_id: null },
    ]);
    expect(result.items[0]).toEqual({
      id: 5,
      name: 'a.txt',
      sizeLabel: null,
      mimeType: null,
      projectId: null,
      uploadedBy: null,
      createdAt: null,
    });
  });

  it('skips an item that is not a file instead of failing the whole list', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const result = fileListSchema.parse([{ nope: true }, apiFile({ id: 2 })]);
    expect(result.items.map((file) => file.id)).toEqual([2]);
    expect(warn).toHaveBeenCalledOnce();
  });
});
