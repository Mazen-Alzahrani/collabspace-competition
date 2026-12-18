import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectKeys } from '@/features/projects';
import type { AppError } from '@/shared/lib/app-error';
import { toAppError } from '@/shared/lib/app-error';
import { saveFile } from '../model/save-file';
import { filesApi, type UploadFileInput } from './files.api';
import { fileKeys } from './files.queries';
import type { ProjectFile } from './files.schemas';

export function useUploadFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UploadFileInput) => {
      try {
        return await filesApi.upload(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: async () => {
      // The project's file count (overview) changes too.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: fileKeys.all }),
        queryClient.invalidateQueries({ queryKey: projectKeys.all }),
      ]);
    },
  });
}

/** Fetches the file with the user's token (a plain link cannot) and saves it under its own name. */
export function useDownloadFile() {
  return useMutation<void, AppError, ProjectFile>({
    mutationFn: async (file) => {
      try {
        saveFile(await filesApi.download(file.id), file.name);
      } catch (error) {
        throw toAppError(error);
      }
    },
  });
}
