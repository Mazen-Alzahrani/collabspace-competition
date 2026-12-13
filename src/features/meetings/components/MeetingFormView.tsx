import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { projectListQueryOptions } from '@/features/projects';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { fieldErrorText, setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, buttonVariants, SelectField, TextAreaField, TextField } from '@/shared/ui';
import { useCreateMeeting } from '../api/meetings.mutations';
import { MEETINGS_NS } from '../i18n';
import { startOfWeek, toDay } from '../model/week';
import { meetingFormSchema, type MeetingFormValues } from '../schemas/meeting-form.schema';

export function MeetingFormView() {
  const { t } = useTranslation(MEETINGS_NS);
  const { t: tc } = useTranslation();
  const navigate = useNavigate();
  const createMeeting = useCreateMeeting();
  const projects = useQuery(projectListQueryOptions(1));
  const [today] = useState(() => toDay(new Date()));
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingFormSchema),
    defaultValues: {
      title: '',
      projectId: '',
      date: today,
      startTime: '',
      endTime: '',
      link: '',
      description: '',
    },
  });
  const fieldError = (error: Parameters<typeof fieldErrorText>[0]) =>
    fieldErrorText(error, (key) => t(key));
  const noProjects = projects.isSuccess && projects.data.items.length === 0;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createMeeting.mutateAsync({ ...values, projectId: Number(values.projectId) });
      // Land on the week of the new meeting so it is right there.
      await navigate({ to: '/meetings', search: { week: startOfWeek(values.date) } });
    } catch (error) {
      setServerErrors(
        toAppError(error),
        setError,
        {
          title: 'title',
          project_id: 'projectId',
          meeting_date: 'date',
          start_time: 'startTime',
          end_time: 'endTime',
          meeting_link: 'link',
          description: 'description',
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
          label={t('create.fields.title')}
          placeholder={t('create.placeholders.title')}
          error={fieldError(errors.title)}
          {...register('title')}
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
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField
            type="date"
            label={t('create.fields.date')}
            error={fieldError(errors.date)}
            {...register('date')}
          />
          <TextField
            type="time"
            label={t('create.fields.startTime')}
            error={fieldError(errors.startTime)}
            {...register('startTime')}
          />
          <TextField
            type="time"
            label={t('create.fields.endTime')}
            error={fieldError(errors.endTime)}
            {...register('endTime')}
          />
        </div>
        <TextField
          type="url"
          dir="ltr"
          inputMode="url"
          label={t('create.fields.link')}
          placeholder={t('create.placeholders.link')}
          error={fieldError(errors.link)}
          {...register('link')}
        />
        <TextAreaField
          label={t('create.fields.description')}
          placeholder={t('create.placeholders.description')}
          error={fieldError(errors.description)}
          {...register('description')}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={isSubmitting} disabled={noProjects}>
            {t('create.submit')}
          </Button>
          <Link to="/meetings" className={buttonVariants({ variant: 'outline' })}>
            {t('create.back')}
          </Link>
        </div>
      </form>
    </div>
  );
}
