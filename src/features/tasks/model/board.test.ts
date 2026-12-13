import { describe, expect, it } from 'vitest';
import { taskPageSchema } from '../api/tasks.schemas';
import { pageOf, sampleTasks, taskDto } from '../test-fixtures';
import { applyBoardFilters, groupByStatus, projectOptions } from './board';

const tasks = taskPageSchema.parse(pageOf(sampleTasks()).data).items;
const none = { query: '', projectId: null, mineOnly: false };
const names = (list: readonly { name: string }[]) => list.map((task) => task.name);

describe('applyBoardFilters', () => {
  it('searches name and description, ignoring case and spacing', () => {
    expect(names(applyBoardFilters(tasks, { ...none, query: '  WIREFRAMES ' }, 7))).toEqual([
      'Create wireframes',
    ]);
    expect(names(applyBoardFilters(tasks, { ...none, query: 'main page' }, 7))).toEqual([
      'Create wireframes',
    ]);
  });
  it('filters by project', () => {
    expect(names(applyBoardFilters(tasks, { ...none, projectId: 2 }, 7))).toEqual([
      'Accessibility audit',
      'Login screen',
    ]);
  });
  it("keeps only the current user's tasks, and none while the user is unknown", () => {
    expect(names(applyBoardFilters(tasks, { ...none, mineOnly: true }, 7))).toEqual([
      'Create wireframes',
      'Login screen',
    ]);
    expect(applyBoardFilters(tasks, { ...none, mineOnly: true }, null)).toEqual([]);
  });
});

describe('groupByStatus', () => {
  it('fills the four columns and leaves unknown statuses off the board', () => {
    const extra = taskPageSchema.parse(pageOf([taskDto(9, 'Odd', 'Archived', 'Low')]).data).items;
    const grouped = groupByStatus([...tasks, ...extra]);
    expect(names(grouped.Pending)).toEqual(['Create wireframes']);
    expect(names(grouped['In Progress'])).toEqual(['Chat prototype']);
    expect(names(grouped['In Review'])).toEqual(['Accessibility audit']);
    expect(names(grouped.Completed)).toEqual(['Login screen']);
  });
});

describe('projectOptions', () => {
  it('lists each project once, sorted by name', () => {
    expect(projectOptions(tasks)).toEqual([
      { id: 1, name: 'Alpha' },
      { id: 2, name: 'SepetGo' },
    ]);
  });
});
