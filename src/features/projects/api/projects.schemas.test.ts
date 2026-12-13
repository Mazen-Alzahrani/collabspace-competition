import { describe, expect, it, vi } from 'vitest';
import { logger } from '@/shared/lib/logger';
import {
  emptyProjectsResponse,
  projectDetailResponse,
  projectTeamsResponse,
  projectsResponse,
} from '../test-fixtures';
import { projectDetailSchema, projectListSchema, projectTeamsSchema } from './projects.schemas';

describe('projectListSchema', () => {
  it('parses the real empty list of a fresh account', () => {
    expect(projectListSchema.parse(emptyProjectsResponse.data)).toEqual({
      items: [],
      page: 1,
      lastPage: 1,
      perPage: 15,
      total: 0,
    });
  });

  it('maps items to the domain model', () => {
    const list = projectListSchema.parse(projectsResponse.data);
    expect(list.items[0]).toEqual({
      id: 1,
      name: 'Alpha',
      description: null,
      startDate: '2026-12-12T00:00:00.000000Z',
      deadline: '2026-12-14T00:00:00.000000Z',
      priority: 'High',
      status: 'In Progress',
      progress: 40,
    });
  });

  it('keeps unknown status values and skips (and logs) broken items', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const payload = structuredClone(projectsResponse.data);
    payload.data.push({ id: 3, name: 'No dates' } as never);
    (payload.data[0] as { status: string }).status = 'Archived';
    const list = projectListSchema.parse(payload);
    expect(list.items.map((item) => item.status)).toEqual(['Archived', 'Completed']);
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('projectDetailSchema', () => {
  it('maps the overview resource and coerces string counts', () => {
    const project = projectDetailSchema.parse(projectDetailResponse.data);
    expect(project).toMatchObject({
      id: 1,
      name: 'Alpha',
      progress: 42,
      due: { daysRemaining: 3, isOverdue: false },
      tasks: { total: 94, inReview: 4, completionRate: 42.5 },
      counts: { files: 5, teams: 3 },
      teams: [{ id: 1, name: 'UI/UX' }],
    });
    expect(project.members[0]).toMatchObject({ name: 'Mohanad Wahib', jobTitle: 'Team Lead' });
  });

  it('works without the optional teams, members and progress fields', () => {
    const rest: Record<string, unknown> = { ...projectDetailResponse.data };
    delete rest['teams'];
    delete rest['direct_members'];
    delete rest['progress_percentage'];
    const project = projectDetailSchema.parse(rest);
    expect(project.teams).toEqual([]);
    expect(project.members).toEqual([]);
    expect(project.progress).toBe(42.5);
  });
});

describe('projectTeamsSchema', () => {
  it('coerces string percentages and counts', () => {
    expect(projectTeamsSchema.parse(projectTeamsResponse.data)).toEqual([
      { id: 1, name: 'UI/UX', completion: 60, totalTasks: 20, completedTasks: 12 },
      { id: 2, name: 'Backend', completion: 25.4, totalTasks: 8, completedTasks: 2 },
    ]);
  });
});
