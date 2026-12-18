import { http } from '@/shared/api/http';
import { newestFirst } from '../model/format';
import { fileListSchema, uploadedFileSchema, type ProjectFile } from './files.schemas';

/** At most this many pages of GET /files are read for one project; a notice appears when there are more. */
const MAX_FILE_PAGES = 5;

interface ProjectFilesData {
  files: ProjectFile[];
  truncated: boolean;
}

export interface UploadFileInput {
  projectId: number;
  file: File;
  /** Shown instead of the file's own name; empty means "keep it". */
  name: string;
}

export const filesApi = {
  /**
   * GET /files documents no filter, so `project_id` is sent in case the server honours it and the
   * result is also cut here: either way only this project's files are shown.
   */
  async listForProject(projectId: number, signal?: AbortSignal): Promise<ProjectFilesData> {
    const options = (page: number) => ({
      query: { project_id: projectId, page },
      ...(signal && { signal }),
    });
    const first = await http.get('/files', fileListSchema, options(1));
    const lastPage = Math.min(first.lastPage, MAX_FILE_PAGES);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
        http.get('/files', fileListSchema, options(index + 2)),
      ),
    );
    const own = [...first.items, ...rest.flatMap((page) => page.items)].filter(
      (file) => file.projectId === projectId,
    );
    return { files: newestFirst(own), truncated: first.lastPage > MAX_FILE_PAGES };
  },

  /** multipart/form-data, as the OpenAPI documents (UploadFileRequest). */
  upload: (input: UploadFileInput) => {
    const data = new FormData();
    data.set('file', input.file);
    data.set('project_id', String(input.projectId));
    if (input.name) data.set('name', input.name);
    return http.post('/files', uploadedFileSchema, { body: data });
  },

  download: (id: number, signal?: AbortSignal) =>
    http.download(`/files/${id}/download`, { ...(signal && { signal }) }),
};
