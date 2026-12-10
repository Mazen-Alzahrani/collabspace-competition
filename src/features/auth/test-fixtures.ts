/** API-shaped (snake_case) payloads for auth tests. */
export const API = 'http://localhost/api/v1';

export const userDto = {
  id: 7,
  name: 'Sara Ali',
  email: 'sara@example.com',
  job_title: 'Designer',
  about: null,
  years_of_experience: 3,
  phone: null,
  avatar_url: null,
  status: 'active',
  available_status: 'available',
  current_project_id: null,
  current_project: null,
  roles: [],
  permissions: [],
  google_linked: false,
  facebook_linked: false,
  linkedin_linked: false,
  created_at: null,
  updated_at: null,
} as const;

export const tokenResponse = (message = 'Logged in successfully.') => ({
  success: true,
  message,
  data: { user: userDto, token: 'test-token-123', token_type: 'Bearer' },
});

export const meResponse = {
  success: true,
  message: 'Profile retrieved successfully.',
  data: {
    user: userDto,
    stats: { completed_tasks: 1, total_tasks: 3, hours_worked: 4.5 },
    recent_activities: [],
    teams: [],
    projects: [],
  },
};

export const validationError = (errors: Record<string, string[]>) => ({
  message: 'The given data was invalid.',
  errors,
});

export const STORAGE_KEY = 'collabspace.session';
