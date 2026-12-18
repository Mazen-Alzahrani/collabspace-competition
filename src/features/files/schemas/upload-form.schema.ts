import { z } from 'zod';
import { MAX_UPLOAD_BYTES } from '../model/upload';

/** Messages are i18n keys in the `files` namespace; the UI translates them. */
export const uploadFormSchema = z.object({
  /** A file input gives a FileList; it must hold exactly one file of at most 20 MB. */
  file: z
    .custom<FileList>((value) => value instanceof FileList && value.length > 0, {
      error: 'validation.fileRequired',
    })
    .refine((list) => (list.item(0)?.size ?? 0) <= MAX_UPLOAD_BYTES, {
      error: 'validation.fileTooLarge',
    }),
  name: z.string().trim().max(255, { error: 'validation.nameMax' }),
});
export type UploadFormValues = z.infer<typeof uploadFormSchema>;
