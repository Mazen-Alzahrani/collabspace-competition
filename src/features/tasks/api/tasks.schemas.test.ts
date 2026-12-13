import { describe, expect, it, vi } from 'vitest';
import { logger } from '@/shared/lib/logger';
import { emptyTasksResponse, pageOf, sampleTasks } from '../test-fixtures';
import { taskPageSchema } from './tasks.schemas';

describe('taskPageSchema', () => {
  it('parses the real empty page of a fresh account', () => {
    expect(taskPageSchema.parse(emptyTasksResponse.data)).toEqual({
      items: [],
      page: 1,
      lastPage: 1,
    });
  });

  it('maps tasks to the domain model and coerces the attachment count', () => {
    const page = taskPageSchema.parse(pageOf(sampleTasks()).data);
    expect(page.items[0]).toEqual({
      id: 1,
      name: 'Create wireframes',
      description: 'Initial layout for the main page',
      projectId: 1,
      projectName: 'Alpha',
      assigneeId: 7,
      assignee: { id: 7, name: 'Sara Ali', avatarUrl: null },
      priority: 'High',
      status: 'Pending',
      dueDate: '2026-12-12',
      attachmentsCount: 8,
    });
    expect(page.items[2]).toMatchObject({ assignee: null, assigneeId: null, attachmentsCount: 0 });
  });

  it('falls back to project_id and assigned_to when the nested objects are missing', () => {
    const page = taskPageSchema.parse(
      pageOf([
        { id: 5, name: 'Bare', priority: 'Low', status: 'Pending', project_id: 3, assigned_to: 9 },
      ]).data,
    );
    expect(page.items[0]).toMatchObject({
      projectId: 3,
      projectName: null,
      assigneeId: 9,
      assignee: null,
    });
  });

  it('skips (and logs) a broken item instead of failing the page', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const page = taskPageSchema.parse(pageOf([...sampleTasks(), { id: 9 }]).data);
    expect(page.items).toHaveLength(4);
    expect(warn).toHaveBeenCalledOnce();
  });
});
