import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';

/**
 * One file, from the OpenAPI `FileAttachmentResource` (not yet seen with real data: the test
 * account has no projects). Only what the screen needs is read, and most fields may be missing
 * without hiding the file.
 */
const fileSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    file_size_formatted: z.string().nullish(),
    mime_type: z.string().nullish(),
    project_id: z.number().nullish(),
    uploaded_by: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    sizeLabel: dto.file_size_formatted ?? null,
    mimeType: dto.mime_type ?? null,
    projectId: dto.project_id ?? null,
    uploadedBy: dto.uploaded_by || null,
    createdAt: dto.created_at ?? null,
  }));
export type ProjectFile = z.output<typeof fileSchema>;

/**
 * `GET /files` documents its `data` as untyped. Other lists of this API are Laravel resource
 * collections ({ data: [...], meta }), so both that and a plain array are accepted.
 */
export const fileListSchema = z.union([
  lenientItems(fileSchema).transform((items) => ({ items, lastPage: 1 })),
  z
    .object({
      data: lenientItems(fileSchema),
      meta: z.object({ last_page: z.number() }).nullish(),
    })
    .transform((dto) => ({ items: dto.data, lastPage: dto.meta?.last_page ?? 1 })),
]);

/** After uploading we only need to know it worked. */
export const uploadedFileSchema = z.object({ id: z.number() });
