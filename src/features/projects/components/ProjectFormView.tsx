import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from '@tanstack/react-router';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, useHasAnyRole } from '@/features/auth';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { fieldErrorText, setServerErrors } from '@/shared/lib/form-errors';
import { cn } from '@/shared/lib/cn';
import { Alert, Button, buttonVariants, SelectField, TextField } from '@/shared/ui';
import { useCreateProject } from '../api/projects.mutations';
import { PROJECTS_NS } from '../i18n';
import { PROJECT_CREATOR_ROLES, PROJECT_PRIORITIES, PROJECT_STATUSES } from '../model/constants';
import { projectFormSchema, type ProjectFormValues } from '../schemas/project-form.schema';
import { LoadingBlock } from './PageState';

function Form() {
  const { t } = useTranslation(PROJECTS_NS);
  const { t: tc } = useTranslation();
  const navigate = useNavigate();
  const createProject = useCreateProject();
  const descriptionId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: '',
      description: '',
      startDate: '',
      deadline: '',
      priority: 'Medium',
      status: 'Pending',
    },
  });
  const fieldError = (error: Parameters<typeof fieldErrorText>[0]) =>
    fieldErrorText(error, (key) => t(key));

  const onSubmit = handleSubmit(async (values) => {
    try {
      const created = await createProject.mutateAsync(values);
      await navigate({ to: '/projects/$projectId', params: { projectId: String(created.id) } });
    } catch (error) {
      setServerErrors(
        toAppError(error),
        setError,
        {
          name: 'name',
          description: 'description',
          start_date: 'startDate',
          deadline: 'deadline',
          priority: 'priority',
          status: 'status',
        },
        (kind) => tc(errorMessageKey(kind)),
      );
    }
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void onSubmit(event)}
      className="flex max-w-2xl flex-col gap-5 rounded-card border border-border bg-surface p-6 sm:p-8"
    >
      {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
      <TextField
        label={t('create.fields.name')}
        placeholder={t('create.placeholders.name')}
        error={fieldError(errors.name)}
        {...register('name')}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={descriptionId} className="text-sm font-medium">
          {t('create.fields.description')}
        </label>
        <textarea
          id={descriptionId}
          rows={4}
          placeholder={t('create.placeholders.description')}
          aria-invalid={errors.description ? true : undefined}
          className={cn(
            'rounded-xl border border-border bg-field px-4 py-3 text-sm placeholder:text-muted focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary',
            errors.description && 'border-danger',
          )}
          {...register('description')}
        />
        {fieldError(errors.description) && (
          <p className="text-xs text-danger">{fieldError(errors.description)}</p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          type="date"
          label={t('create.fields.startDate')}
          error={fieldError(errors.startDate)}
          {...register('startDate')}
        />
        <TextField
          type="date"
          label={t('create.fields.deadline')}
          error={fieldError(errors.deadline)}
          {...register('deadline')}
        />
        <SelectField
          label={t('create.fields.priority')}
          error={fieldError(errors.priority)}
          {...register('priority')}
        >
          {PROJECT_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {t(`priority.${priority}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('create.fields.status')}
          error={fieldError(errors.status)}
          {...register('status')}
        >
          {PROJECT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`status.${status}`)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={isSubmitting}>
          {t('create.submit')}
        </Button>
        <Link to="/projects" className={buttonVariants({ variant: 'outline' })}>
          {t('create.back')}
        </Link>
      </div>
    </form>
  );
}

export function ProjectFormView() {
  const { t } = useTranslation(PROJECTS_NS);
  const { t: tc } = useTranslation();
  const { isPending } = useCurrentUser();
  const canCreate = useHasAnyRole(PROJECT_CREATOR_ROLES);

  let content;
  if (isPending) {
    content = <LoadingBlock label={tc('loading')} />;
  } else if (!canCreate) {
    content = (
      <Alert className="flex max-w-2xl flex-col items-start gap-3">
        <p>{t('create.forbidden')}</p>
        <Link to="/projects" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          {t('create.back')}
        </Link>
      </Alert>
    );
  } else {
    content = <Form />;
  }

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${t('create.title')} · ${tc('appName')}`}</title>
      <h1 className="text-3xl font-semibold">{t('create.title')}</h1>
      {content}
    </div>
  );
}
