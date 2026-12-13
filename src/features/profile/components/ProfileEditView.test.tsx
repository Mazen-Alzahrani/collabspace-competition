import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { profileApi } from '../api/profile.api';
import '../i18n';
import { API, meHandler, projectsHandler } from '../test-fixtures';
import { ProfileEditView } from './ProfileEditView';

const ok = { success: true, message: 'ok', data: { id: 7 } };
const save = () => screen.findByRole('button', { name: 'Save' });
const picture = (type = 'image/png', size = 10) =>
  new File([new Uint8Array(size)], 'me.png', { type });

afterEach(() => {
  vi.restoreAllMocks();
  // jsdom has no object URLs; the picture test adds them.
  Reflect.deleteProperty(URL, 'createObjectURL');
  Reflect.deleteProperty(URL, 'revokeObjectURL');
});

describe('ProfileEditView', () => {
  it('starts with what the server knows about the user', async () => {
    server.use(meHandler(), projectsHandler());
    renderWithRouter(<ProfileEditView />);
    expect(await screen.findByLabelText('Full Name')).toHaveValue('Sara Ali');
    expect(screen.getByLabelText('Email Address')).toHaveValue('sara@example.com');
    expect(screen.getByLabelText('Phone Number')).toHaveValue('+20 123 456 9878');
    expect(screen.getByLabelText('Availability Status')).toHaveValue('available');
    expect(screen.getByLabelText('Job Title')).toHaveValue('UI/UX Designer');
    expect(screen.getByLabelText('Years of Experience')).toHaveValue(6);
    expect(screen.getByLabelText('About')).toHaveValue(
      'Experienced designer.\nLoves design systems.',
    );
    expect(await screen.findByRole('option', { name: 'SepetGo' })).toBeInTheDocument();
    expect(screen.getByLabelText('Current Project')).toHaveValue('1');
  });

  it('checks the fields before sending anything', async () => {
    server.use(meHandler(), projectsHandler());
    renderWithRouter(<ProfileEditView />);
    const name = await screen.findByLabelText('Full Name');
    await userEvent.clear(name);
    await userEvent.clear(screen.getByLabelText('Email Address'));
    await userEvent.type(screen.getByLabelText('Phone Number'), 'abc');
    await userEvent.clear(screen.getByLabelText('Years of Experience'));
    await userEvent.type(screen.getByLabelText('Years of Experience'), '99');
    await userEvent.click(await save());
    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText(/Use only digits/)).toBeInTheDocument();
    expect(screen.getByText('Enter a whole number from 0 to 60.')).toBeInTheDocument();
  });

  it('sends the form as multipart and goes back to the profile', async () => {
    let sent: FormData | undefined;
    server.use(
      meHandler(),
      projectsHandler(),
      http.post(`${API}/auth/profile`, async ({ request }) => {
        sent = await request.formData();
        return HttpResponse.json(ok);
      }),
    );
    const { router } = renderWithRouter(<ProfileEditView />);
    const name = await screen.findByLabelText('Full Name');
    await userEvent.clear(name);
    await userEvent.type(name, '  Sara Ahmed ');
    await userEvent.selectOptions(screen.getByLabelText('Availability Status'), 'busy');
    await screen.findByRole('option', { name: 'SepetGo' });
    await userEvent.selectOptions(screen.getByLabelText('Current Project'), 'SepetGo');
    await userEvent.click(await save());
    await waitFor(() => expect(router.state.location.pathname).toBe('/profile'));
    expect(sent?.get('name')).toBe('Sara Ahmed');
    expect(sent?.get('email')).toBe('sara@example.com');
    expect(sent?.get('available_status')).toBe('busy');
    expect(sent?.get('current_project_id')).toBe('2');
    expect(sent?.get('years_of_experience')).toBe('6');
    expect(sent?.has('avatar')).toBe(false);
  });

  it('leaves the years out when the box is empty', async () => {
    let sent: FormData | undefined;
    server.use(
      meHandler(),
      projectsHandler(),
      http.post(`${API}/auth/profile`, async ({ request }) => {
        sent = await request.formData();
        return HttpResponse.json(ok);
      }),
    );
    renderWithRouter(<ProfileEditView />);
    await userEvent.clear(await screen.findByLabelText('Years of Experience'));
    await userEvent.click(await save());
    await waitFor(() => expect(sent).toBeDefined());
    expect(sent?.has('years_of_experience')).toBe(false);
  });

  it("shows the server's reasons next to the fields", async () => {
    server.use(
      meHandler(),
      projectsHandler(),
      http.post(`${API}/auth/profile`, () =>
        HttpResponse.json(
          {
            success: false,
            message: 'The given data was invalid.',
            errors: {
              email: ['The email has already been taken.'],
              years_of_experience: ['The years of experience may not be greater than 60.'],
              avatar: ['The avatar must be an image.'],
            },
          },
          { status: 422 },
        ),
      ),
    );
    renderWithRouter(<ProfileEditView />);
    await userEvent.click(await save());
    expect(await screen.findByText('The email has already been taken.')).toBeInTheDocument();
    expect(
      screen.getByText('The years of experience may not be greater than 60.'),
    ).toBeInTheDocument();
    expect(screen.getByText('The avatar must be an image.')).toBeInTheDocument();
  });

  it('says so when the server refuses the whole request', async () => {
    server.use(
      meHandler(),
      projectsHandler(),
      http.post(`${API}/auth/profile`, () =>
        HttpResponse.json({ success: false, message: 'Forbidden' }, { status: 403 }),
      ),
    );
    renderWithRouter(<ProfileEditView />);
    await userEvent.click(await save());
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('previews a chosen picture and hands it to the save call', async () => {
    const create = vi.fn<(blob: Blob) => string>(() => 'blob:preview-1');
    const revoke = vi.fn<(url: string) => void>();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    // The file itself is not sent through fetch here: how Node streams a jsdom File differs between
    // versions. The multipart body is covered by the test above and by the mock handler tests.
    const update = vi.spyOn(profileApi, 'update').mockResolvedValue({ id: 7 });
    server.use(meHandler(), projectsHandler());
    const { router } = renderWithRouter(<ProfileEditView />);
    await screen.findByLabelText('Full Name');
    await userEvent.upload(screen.getByLabelText('Change photo'), picture());
    expect(create).toHaveBeenCalledOnce();
    await userEvent.click(await save());
    await waitFor(() => expect(update).toHaveBeenCalledOnce());
    expect(update.mock.calls[0]?.[0].avatar).toMatchObject({ size: 10, type: 'image/png' });
    await waitFor(() => expect(router.state.location.pathname).toBe('/profile'));
  });

  it('refuses a picture of the wrong type or size without sending it', async () => {
    server.use(meHandler(), projectsHandler());
    renderWithRouter(<ProfileEditView />);
    await screen.findByLabelText('Full Name');
    const input = screen.getByLabelText('Change photo');
    await userEvent.upload(input, picture('image/png', 3 * 1024 * 1024), { applyAccept: false });
    expect(await screen.findByText('The image must be 2 MB or smaller.')).toBeInTheDocument();
    await userEvent.upload(input, picture('application/pdf'), { applyAccept: false });
    expect(await screen.findByText('Choose a PNG, JPG or WebP image.')).toBeInTheDocument();
  });

  it('offers to remove a saved picture and calls the server', async () => {
    let removed = false;
    server.use(
      meHandler({ avatar_url: 'https://cdn.example.com/me.png' }),
      projectsHandler(),
      http.delete(`${API}/auth/profile/avatar`, () => {
        removed = true;
        return HttpResponse.json(ok);
      }),
    );
    renderWithRouter(<ProfileEditView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Remove photo' }));
    await waitFor(() => expect(removed).toBe(true));
  });

  it('does not offer to remove a picture that is not there', async () => {
    server.use(meHandler(), projectsHandler());
    renderWithRouter(<ProfileEditView />);
    await screen.findByLabelText('Full Name');
    expect(screen.queryByRole('button', { name: 'Remove photo' })).not.toBeInTheDocument();
  });

  it('shows an error when the profile cannot be loaded', async () => {
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json({ message: 'x' }, { status: 500 })),
    );
    renderWithRouter(<ProfileEditView />);
    expect(await screen.findByText('We could not load your profile.')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    server.use(meHandler(), projectsHandler());
    const { container } = renderWithRouter(<ProfileEditView />);
    await screen.findByLabelText('Full Name');
    await screen.findByRole('option', { name: 'SepetGo' });
    await expectNoA11yViolations(container);
  });
});
