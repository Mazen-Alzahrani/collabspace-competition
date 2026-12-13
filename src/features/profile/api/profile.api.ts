import { http } from '@/shared/api/http';
import { profileAckSchema } from './profile.schemas';
import type { ProfileFormValues } from '../schemas/profile-form.schema';

export interface UpdateProfileInput extends ProfileFormValues {
  avatar?: File;
}

/** The OpenAPI only documents multipart/form-data for this endpoint, so the body is a FormData. */
function toFormData(input: UpdateProfileInput): FormData {
  const data = new FormData();
  data.set('name', input.name);
  data.set('email', input.email);
  // An empty string clears the field (Laravel turns it into null).
  data.set('phone', input.phone);
  data.set('job_title', input.jobTitle);
  data.set('about', input.about);
  data.set('available_status', input.availableStatus);
  data.set('current_project_id', input.currentProjectId);
  // The server's years field is not nullable in UserResource, so leave it out rather than clear it.
  if (input.yearsOfExperience !== '') data.set('years_of_experience', input.yearsOfExperience);
  if (input.avatar) data.set('avatar', input.avatar);
  return data;
}

export const profileApi = {
  /** POST, not PUT: PHP does not read a multipart body on PUT (the API accepts both). */
  update: (input: UpdateProfileInput) =>
    http.post('/auth/profile', profileAckSchema, { body: toFormData(input) }),
  removeAvatar: () => http.delete('/auth/profile/avatar', profileAckSchema),
};
