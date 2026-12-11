import { http } from '@/shared/api/http';
import {
  createdProjectSchema,
  projectDetailSchema,
  projectListSchema,
  projectTeamsSchema,
} from './projects.schemas';

export interface CreateProjectInput {
  name: string;
  description: string;
  /** yyyy-mm-dd */
  startDate: string;
  /** yyyy-mm-dd */
  deadline: string;
  priority: string;
  status: string;
}

export const projectsApi = {
  list: (page: number, signal?: AbortSignal) =>
    http.get('/projects', projectListSchema, { query: { page }, ...(signal && { signal }) }),
  get: (id: number, signal?: AbortSignal) =>
    http.get(`/projects/${id}`, projectDetailSchema, { ...(signal && { signal }) }),
  teams: (id: number, signal?: AbortSignal) =>
    http.get(`/projects/${id}/teams`, projectTeamsSchema, { ...(signal && { signal }) }),
  create: (input: CreateProjectInput) =>
    http.post('/projects', createdProjectSchema, {
      body: {
        name: input.name,
        ...(input.description && { description: input.description }),
        // Whole-day bounds, sent without a zone so the server keeps the chosen calendar day.
        start_date: `${input.startDate}T00:00:00`,
        deadline: `${input.deadline}T23:59:59`,
        priority: input.priority,
        status: input.status,
      },
    }),
};
