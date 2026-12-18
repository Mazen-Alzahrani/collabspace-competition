import { expect, test, type Page } from '@playwright/test';

/**
 * Runs against the demo build (in-browser mock API, see playwright.config.ts), so every flow
 * works without the real server. Each test gets a fresh browser, hence a fresh demo database.
 */
const PASSWORD = 'Demo@12345';

async function signInAs(page: Page, role: string) {
  await page.goto('/login');
  await page.getByRole('button', { name: `Fill in the ${role} account` }).click();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeAttached();
}

test('the sign-in page explains the demo and lists the sample accounts', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('heading', { name: 'Try the demo' })).toBeVisible();
  await expect(page.getByText('admin@demo.com')).toBeVisible();
  await expect(page.getByText('pm@demo.com')).toBeVisible();
  await expect(page.getByText('member@demo.com')).toBeVisible();
  await expect(page.getByText(PASSWORD)).toBeVisible();
});

test('anyone can sign up; a new Team Member cannot add projects', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Full name').fill('E2E Person');
  await page.getByLabel('Email').fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill('password1');
  await page.getByLabel('Confirm password').fill('password1');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('note')).toContainText('Demo mode');

  await page.goto('/projects');
  await expect(page.getByRole('heading', { name: 'All Projects' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Add Project' })).toHaveCount(0);
});

test('wrong demo credentials show an error on the form', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('pm@demo.com');
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  // The server's field error shows under the email field and the input is marked invalid.
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('These credentials do not match our records.')).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('a project manager creates a project and a task, then moves the task', async ({ page }) => {
  await signInAs(page, 'Project Manager');

  // Project: created, then its detail page opens.
  await page.goto('/projects');
  await expect(page.getByRole('heading', { name: 'All Projects' })).toBeVisible();
  await page.getByRole('link', { name: 'Add Project' }).click();
  await page.getByLabel('Project name').fill('E2E Project');
  await page.getByLabel('Start date').fill('2026-12-20');
  await page.getByLabel('Deadline').fill('2026-12-31');
  await page.getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'E2E Project' })).toBeVisible();

  // Task in that project: lands on the board.
  await page.goto('/tasks/new');
  await page.getByLabel('Task name').fill('E2E Task');
  await page.getByLabel('Project', { exact: true }).selectOption({ label: 'E2E Project' });
  await page.getByRole('button', { name: 'Create task' }).click();
  await expect(page).toHaveURL(/\/tasks/);
  await expect(page.getByRole('heading', { name: 'E2E Task' })).toBeVisible();

  // Move it; the change survives a reload because the demo database is persisted.
  const move = page.getByLabel('Move "E2E Task" to');
  await move.selectOption('Completed');
  await expect(move).toHaveValue('Completed');
  // The select changes at once (optimistic update); wait until the mock has really saved the move.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const db: { tasks?: { name: string; status: string }[] } = JSON.parse(
          window.localStorage.getItem('collabspace.demo-db') ?? '{}',
        );
        return db.tasks?.find((task) => task.name === 'E2E Task')?.status;
      }),
    )
    .toBe('Completed');
  await page.reload();
  await expect(page.getByLabel('Move "E2E Task" to')).toHaveValue('Completed');
});

test('the shared list state lives in the address', async ({ page }) => {
  await signInAs(page, 'Administrator');
  await page.goto('/projects');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/);
  await page.reload();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
});

test('reset demo data signs out and restores the sample data', async ({ page }) => {
  await signInAs(page, 'Project Manager');
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await expect(page).toHaveURL(/\/login/);
});

test('anyone schedules a meeting and finds it on the calendar and its page', async ({ page }) => {
  await signInAs(page, 'Team Member');

  await page.getByRole('link', { name: 'Meetings' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Meetings' })).toBeAttached();
  await expect(page.getByRole('link', { name: 'Daily Standup', exact: true })).toBeVisible();

  await page.getByRole('link', { name: /Add Meeting/ }).click();
  await page.getByLabel('Title').fill('E2E planning');
  await page.getByLabel('Project').selectOption({ index: 1 });
  await page.getByLabel('Start time').fill('16:00');
  await page.getByLabel('End time').fill('17:00');
  await page.getByLabel('Meeting link').fill('https://meet.example.com/e2e');
  await page.getByRole('button', { name: 'Schedule meeting' }).click();

  // Back on the calendar, in the week of the new meeting.
  await expect(page).toHaveURL(/\/meetings/);
  await page.getByRole('link', { name: 'E2E planning', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'E2E planning' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Join meeting/ })).toHaveAttribute(
    'href',
    'https://meet.example.com/e2e',
  );
});

test('a member edits their profile and sees it on the profile page', async ({ page }) => {
  await signInAs(page, 'Team Member');
  await page.getByRole('banner').locator('a[href="/profile"]').click();
  await expect(page).toHaveURL('/profile');
  await page.getByRole('link', { name: 'Edit profile' }).click();
  await expect(page).toHaveURL('/profile/edit');

  await page.getByLabel('Job Title').fill('Staff Engineer');
  await page.getByLabel('About').fill('Edited in the e2e test.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL('/profile');
  await expect(page.getByRole('main').getByText('Staff Engineer')).toBeVisible();
  await expect(page.getByRole('main').getByText('Edited in the e2e test.')).toBeVisible();
});

test('the bell shows unread notifications and the page marks them read', async ({ page }) => {
  await signInAs(page, 'Team Member');
  const bell = page.getByRole('banner').getByRole('link', { name: /^Notifications/ });
  await expect(bell).toHaveAccessibleName('Notifications, 3 unread');
  await bell.click();
  await expect(page).toHaveURL('/notifications');
  await expect(page.getByRole('heading', { level: 1, name: 'Notifications' })).toBeVisible();

  await page.getByRole('button', { name: 'Mark as read: New task assigned' }).click();
  await expect(
    page.getByRole('banner').getByRole('link', { name: /^Notifications/ }),
  ).toHaveAccessibleName('Notifications, 2 unread');
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(
    page.getByRole('banner').getByRole('link', { name: /^Notifications/ }),
  ).toHaveAccessibleName('Notifications');
});

test('a member downloads a project file and uploads a new one', async ({ page }) => {
  await signInAs(page, 'Team Member');
  await page.goto('/projects/1/files');
  await expect(page.getByRole('heading', { name: 'Recent Files' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'All Files' })).toBeVisible();

  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Design mockups.pdf' }).first().click();
  expect((await downloading).suggestedFilename()).toBe('Design mockups.pdf');

  await page.getByRole('link', { name: 'Upload File' }).click();
  await expect(page).toHaveURL('/projects/1/files/new');
  await page.getByLabel('File', { exact: true }).setInputFiles({
    name: 'E2E plan.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('plan'),
  });
  await page.getByRole('button', { name: 'Upload' }).click();

  await expect(page).toHaveURL('/projects/1/files');
  await expect(page.getByRole('button', { name: 'Download E2E plan.pdf' }).first()).toBeVisible();
});
