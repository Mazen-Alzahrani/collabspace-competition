import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { fieldErrorText, setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, buttonVariants, TextField } from '@/shared/ui';
import { useUploadFile } from '../api/files.mutations';
import { FILES_NS } from '../i18n';
import { uploadFormSchema, type UploadFormValues } from '../schemas/upload-form.schema';

const fileInput =
  'h-auto py-3 file:me-3 file:rounded-full file:border-0 file:bg-primary-soft file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary';

/** "Add" flow as a page: choose a file, optionally rename it, upload it to this project. */
export function FileUploadView({ projectId }: { projectId: number }) {
  const { t } = useTranslation(FILES_NS);
  const { t: tc } = useTranslation();
  const navigate = useNavigate();
  const upload = useUploadFile();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: { name: '' },
  });
  const fieldError = (error: Parameters<typeof fieldErrorText>[0]) =>
    fieldErrorText(error, (key) => t(key));
  const params = { projectId: String(projectId) };

  const onSubmit = handleSubmit(async (values) => {
    const file = values.file.item(0);
    if (!file) return;
    try {
      await upload.mutateAsync({ projectId, file, name: values.name });
      await navigate({ to: '/projects/$projectId/files', params });
    } catch (error) {
      setServerErrors(toAppError(error), setError, { file: 'file', name: 'name' }, (kind) =>
        tc(errorMessageKey(kind)),
      );
    }
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">{t('create.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('create.intro')}</p>
      </div>
      <form
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="flex max-w-2xl flex-col gap-5 rounded-card border border-border bg-surface p-6 sm:p-8"
      >
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        <TextField
          type="file"
          label={t('create.fields.file')}
          hint={t('create.hints.file')}
          error={fieldError(errors.file)}
          className={fileInput}
          {...register('file')}
        />
        <TextField
          label={t('create.fields.name')}
          placeholder={t('create.placeholders.name')}
          error={fieldError(errors.name)}
          {...register('name')}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={isSubmitting}>
            {t('create.submit')}
          </Button>
          <Link
            to="/projects/$projectId/files"
            params={params}
            className={buttonVariants({ variant: 'outline' })}
          >
            {t('create.back')}
          </Link>
        </div>
      </form>
    </div>
  );
}
