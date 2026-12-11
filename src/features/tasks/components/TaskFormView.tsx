import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { projectListQueryOptions } from '@/features/projects';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { cn } from '@/shared/lib/cn';
import { fieldErrorText, setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, buttonVariants, SelectField, TextField } from '@/shared/ui';
import { useCreateTask } from '../api/tasks.mutations';
import { TASKS_NS } from '../i18n';
import { TASK_PRIORITIES, TASK_STATUSES, type TaskStatus } from '../model/constants';
import { taskFormSchema, type TaskFormValues } from '../schemas/task-form.schema';

export function TaskFormView({ initialStatus = 'Pending' }: { initialStatus?: TaskStatus }) {
  const { t } = useTranslation(TASKS_NS);
  const { t: tc } = useTranslation();
  const navigate = useNavigate();
  const createTask = useCreateTask();
  const projects = useQuery(projectListQueryOptions(1));
  const descriptionId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      name: '',
      projectId: '',
      description: '',
      priority: 'Medium',
      status: initialStatus,
      dueDate: '',
    },
  });
  const fieldError = (error: Parameters<typeof fieldErrorText>[0]) =>
    fieldErrorText(error, (key) => t(key));
  const noProjects = projects.isSuccess && projects.data.items.length === 0;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createTask.mutateAsync({ ...values, projectId: Number(values.projectId) });
      await navigate({ to: '/tasks' });
    } catch (error) {
      setServerErrors(
        toAppError(error),
        setError,
        {
          name: 'name',
          project_id: 'projectId',
          description: 'description',
          priority: 'priority',
          status: 'status',
          due_date: 'dueDate',
        },
        (kind) => tc(errorMessageKey(kind)),
      );
    }
  });

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${t('create.title')} · ${tc('appName')}`}</title>
      <h1 className="text-3xl font-semibold">{t('create.title')}</h1>
      <form
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="flex max-w-2xl flex-col gap-5 rounded-card border border-border bg-surface p-6 sm:p-8"
      >
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        {noProjects && <Alert>{t('create.noProjects')}</Alert>}
        <TextField
          label={t('create.fields.name')}
          placeholder={t('create.placeholders.name')}
          error={fieldError(errors.name)}
          {...register('name')}
        />
        <SelectField
          label={t('create.fields.project')}
          error={fieldError(errors.projectId)}
          disabled={!projects.isSuccess || noProjects}
          {...register('projectId')}
        >
          <option value="">{t('create.placeholders.project')}</option>
          {projects.data?.items.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </SelectField>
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
          <SelectField
            label={t('create.fields.priority')}
            error={fieldError(errors.priority)}
            {...register('priority')}
          >
            {TASK_PRIORITIES.map((priority) => (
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
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </SelectField>
          <TextField
            type="date"
            label={t('create.fields.dueDate')}
            error={fieldError(errors.dueDate)}
            {...register('dueDate')}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={isSubmitting} disabled={noProjects}>
            {t('create.submit')}
          </Button>
          <Link to="/tasks" className={buttonVariants({ variant: 'outline' })}>
            {t('create.back')}
          </Link>
        </div>
      </form>
    </div>
  );
}
