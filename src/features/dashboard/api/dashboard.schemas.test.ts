import { describe, expect, it, vi } from 'vitest';
import { logger } from '@/shared/lib/logger';
import { dashboardEmptyResponse, dashboardPopulatedResponse } from '../test-fixtures';
import { dashboardSchema } from './dashboard.schemas';

describe('dashboardSchema', () => {
  it('parses the real (empty) response of a fresh account', () => {
    const dashboard = dashboardSchema.parse(dashboardEmptyResponse.data);
    expect(dashboard.taskStats).toMatchObject({ total: 0, pending: 0, completionRate: 0 });
    expect(dashboard.chart.points).toHaveLength(12);
    expect(dashboard.chart.points[0]).toEqual({
      label: 'Jan 2026',
      projects: 0,
      created: 0,
      completed: 0,
    });
    expect(dashboard.activeProjects).toEqual({ items: [], total: 0 });
    expect(dashboard.upcomingMeetings).toEqual([]);
  });

  it('maps items to the domain model and coerces string counts', () => {
    const dashboard = dashboardSchema.parse(dashboardPopulatedResponse.data);
    expect(dashboard.taskStats).toMatchObject({
      pending: 3,
      inProgress: 4,
      completed: 2,
      overdue: 1,
    });
    expect(dashboard.activeProjects.items[0]).toEqual({
      id: 1,
      name: 'Alpha',
      progress: 64,
      tasksTotal: 140,
      tasksCompleted: 90,
    });
    expect(dashboard.teams.items[0]).toMatchObject({ membersCount: 5, projectsCount: 2 });
    expect(dashboard.tasks.items[1]).toMatchObject({ dueDate: '2099-12-18', projectName: null });
    expect(dashboard.upcomingMeetings[0]?.participants).toHaveLength(4);
    expect(dashboard.recentFiles.items[0]).toMatchObject({
      uploadedBy: 'Mohanad',
      sizeLabel: '1.2 MB',
    });
  });

  it('skips (and logs) an item that does not match instead of failing the whole response', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const payload = structuredClone(dashboardPopulatedResponse.data);
    payload.tasks.items.push({ id: 3, name: 'Broken', priority: 'Urgent' } as never);
    const dashboard = dashboardSchema.parse(payload);
    expect(dashboard.tasks.items.map((task) => task.name)).toEqual([
      'Create wireframes',
      'User research',
    ]);
    expect(warn).toHaveBeenCalledOnce();
  });

  it('still fails when the verified parts of the response are missing', () => {
    expect(() => dashboardSchema.parse({ ...dashboardEmptyResponse.data, overview: {} })).toThrow(
      /overview/,
    );
  });
});
