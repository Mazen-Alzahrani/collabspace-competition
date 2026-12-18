import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-error';
import { expectNoA11yViolations } from '@/test/axe';
import { renderWithRouter } from '@/test/test-utils';
import { filesApi } from '../api/files.api';
import '../i18n';
import { FileUploadView } from './FileUploadView';

afterEach(() => vi.restoreAllMocks());

const pdf = () => new File(['hello'], 'plan.pdf', { type: 'application/pdf' });

/** A file reported as `bytes` big without allocating that much memory. */
function fileOfSize(bytes: number) {
  const file = pdf();
  Object.defineProperty(file, 'size', { value: bytes });
  return file;
}

describe('FileUploadView', () => {
  it('asks for a file before uploading', async () => {
    const upload = vi.spyOn(filesApi, 'upload');
    renderWithRouter(<FileUploadView projectId={1} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Upload' }));
    expect(await screen.findByText('Choose a file to upload.')).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it('refuses a file over 20 MB before sending anything', async () => {
    const upload = vi.spyOn(filesApi, 'upload');
    renderWithRouter(<FileUploadView projectId={1} />);
    await userEvent.upload(await screen.findByLabelText('File'), fileOfSize(21 * 1024 * 1024));
    await userEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(await screen.findByText('The file is larger than 20 MB.')).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it('uploads the file to this project with the chosen name, then goes back to the list', async () => {
    const upload = vi.spyOn(filesApi, 'upload').mockResolvedValue({ id: 9 });
    const { router } = renderWithRouter(<FileUploadView projectId={4} />);
    await userEvent.upload(await screen.findByLabelText('File'), pdf());
    await userEvent.type(screen.getByLabelText('Name (optional)'), '  Launch plan  ');
    await userEvent.click(screen.getByRole('button', { name: 'Upload' }));

    await waitFor(() => expect(upload).toHaveBeenCalledOnce());
    expect(upload.mock.calls[0]?.[0]).toMatchObject({
      projectId: 4,
      name: 'Launch plan',
      file: { name: 'plan.pdf' },
    });
    await waitFor(() => expect(router.state.location.pathname).toBe('/projects/4/files'));
  });

  it("shows the server's message under the file field", async () => {
    vi.spyOn(filesApi, 'upload').mockRejectedValue(
      new ApiError(422, 'Invalid', {
        file: ['The file field must not be greater than 20480 kilobytes.'],
      }),
    );
    renderWithRouter(<FileUploadView projectId={1} />);
    await userEvent.upload(await screen.findByLabelText('File'), pdf());
    await userEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(
      await screen.findByText('The file field must not be greater than 20480 kilobytes.'),
    ).toBeInTheDocument();
  });

  it('shows a general message when the server fails', async () => {
    vi.spyOn(filesApi, 'upload').mockRejectedValue(new ApiError(500, 'boom'));
    renderWithRouter(<FileUploadView projectId={1} />);
    await userEvent.upload(await screen.findByLabelText('File'), pdf());
    await userEvent.click(screen.getByRole('button', { name: 'Upload' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithRouter(<FileUploadView projectId={1} />);
    await screen.findByLabelText('File');
    await expectNoA11yViolations(container);
  });
});
