import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, type CurrentUserData } from '@/features/auth';
import { projectListQueryOptions } from '@/features/projects';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { fieldErrorText, setServerErrors } from '@/shared/lib/form-errors';
import {
  Alert,
  Button,
  buttonVariants,
  LoadError,
  LoadingBlock,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/ui';
import { useRemoveAvatar, useUpdateProfile } from '../api/profile.mutations';
import { PROFILE_NS } from '../i18n';
import { AVAILABILITIES } from '../model/constants';
import { profileFormSchema, type ProfileFormValues } from '../schemas/profile-form.schema';
import { AvatarField } from './AvatarField';

const card = 'rounded-card border border-border bg-surface p-5 sm:p-6';

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[16rem_1fr] lg:gap-8">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{hint}</p>
      </div>
      <div className={`${card} grid gap-5 sm:grid-cols-2`}>{children}</div>
    </section>
  );
}

function ProfileForm({ data }: { data: CurrentUserData }) {
  const { user } = data;
  const { t } = useTranslation(PROFILE_NS);
  const { t: tc } = useTranslation();
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const removeAvatar = useRemoveAvatar();
  const projects = useQuery(projectListQueryOptions(1));
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | undefined>();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.phone ?? '',
      availableStatus: user.availableStatus,
      jobTitle: user.jobTitle ?? '',
      yearsOfExperience: user.yearsOfExperience === null ? '' : String(user.yearsOfExperience),
      currentProjectId: user.currentProject ? String(user.currentProject.id) : '',
      about: user.about ?? '',
    },
  });
  const fieldError = (error: Parameters<typeof fieldErrorText>[0]) =>
    fieldErrorText(error, (key) => t(key));

  // The current project is always an option (it may not be on the first page of the list).
  const current = user.currentProject;
  const projectOptions = [
    ...(current ? [current] : []),
    ...(projects.data?.items ?? []).filter((project) => project.id !== current?.id),
  ];

  const onSubmit = handleSubmit(async (values) => {
    setAvatarError(undefined);
    try {
      await update.mutateAsync({ ...values, ...(avatar && { avatar }) });
      await navigate({ to: '/profile' });
    } catch (error) {
      const appError = toAppError(error);
      setServerErrors(
        appError,
        setError,
        {
          name: 'name',
          full_name: 'name',
          email: 'email',
          phone: 'phone',
          job_title: 'jobTitle',
          about: 'about',
          years_of_experience: 'yearsOfExperience',
          available_status: 'availableStatus',
          current_project_id: 'currentProjectId',
        },
        (kind) => tc(errorMessageKey(kind)),
      );
      if (appError.kind === 'validation') setAvatarError(appError.fieldErrors['avatar']?.[0]);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-8">
      {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <AvatarField
          name={user.name}
          currentUrl={user.avatarUrl}
          error={avatarError}
          removing={removeAvatar.isPending}
          onPick={setAvatar}
          onProblem={setAvatarError}
          onRemove={() => removeAvatar.mutate()}
        />
        <p className="text-3xl font-semibold break-words">{user.name}</p>
      </div>

      <Section title={t('edit.personal.title')} hint={t('edit.personal.hint')}>
        <TextField
          label={t('edit.fields.name')}
          autoComplete="name"
          error={fieldError(errors.name)}
          {...register('name')}
        />
        <TextField
          type="email"
          dir="ltr"
          label={t('edit.fields.email')}
          autoComplete="email"
          error={fieldError(errors.email)}
          {...register('email')}
        />
        <TextField
          type="tel"
          dir="ltr"
          label={t('edit.fields.phone')}
          placeholder={t('edit.placeholders.phone')}
          autoComplete="tel"
          error={fieldError(errors.phone)}
          {...register('phone')}
        />
        <SelectField
          label={t('edit.fields.status')}
          error={fieldError(errors.availableStatus)}
          {...register('availableStatus')}
        >
          {AVAILABILITIES.map((status) => (
            <option key={status} value={status}>
              {t(`availability.${status}`)}
            </option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <TextAreaField
            label={t('edit.fields.about')}
            placeholder={t('edit.placeholders.about')}
            error={fieldError(errors.about)}
            {...register('about')}
          />
        </div>
      </Section>

      <Section title={t('edit.experience.title')} hint={t('edit.experience.hint')}>
        <TextField
          label={t('edit.fields.jobTitle')}
          placeholder={t('edit.placeholders.jobTitle')}
          error={fieldError(errors.jobTitle)}
          {...register('jobTitle')}
        />
        <TextField
          type="number"
          inputMode="numeric"
          min={0}
          max={60}
          label={t('edit.fields.years')}
          error={fieldError(errors.yearsOfExperience)}
          {...register('yearsOfExperience')}
        />
        <div className="sm:col-span-2">
          <SelectField
            label={t('edit.fields.project')}
            error={fieldError(errors.currentProjectId)}
            {...register('currentProjectId')}
          >
            <option value="">{t('edit.placeholders.project')}</option>
            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </SelectField>
        </div>
      </Section>

      <div className="flex flex-wrap gap-3 border-t border-border pt-6">
        <Button type="submit" size="lg" className="flex-1" loading={isSubmitting}>
          {t('edit.save')}
        </Button>
        <Link to="/profile" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          {t('edit.cancel')}
        </Link>
      </div>
    </form>
  );
}

export function ProfileEditView() {
  const { t } = useTranslation(PROFILE_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useCurrentUser();

  return (
    <div className="relative flex flex-col gap-8">
      <title>{`${t('edit.title')} · ${tc('appName')}`}</title>
      <h1 className="sr-only">{t('edit.title')}</h1>
      {isPending && <LoadingBlock label={tc('loading')} />}
      {isError && <LoadError title={t('loadError')} error={error} onRetry={() => void refetch()} />}
      {data && <ProfileForm data={data} />}
    </div>
  );
}
