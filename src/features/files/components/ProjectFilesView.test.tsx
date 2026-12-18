import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureHttp } from '@/shared/api/http';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import '../i18n';
import { API, apiFile, listResponse, NOW } from '../test-fixtures';
import { ProjectFilesView } from './ProjectFilesView';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const hoursAgo = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000).toISOString();

const only = apiFile({ id: 1, name: 'File 1.pdf', created_at: hoursAgo(1) });

const five = [1, 2, 3, 4, 5].map((id) =>
  apiFile({ id, name: `File ${id}.pdf`, created_at: hoursAgo(id) }),
);

describe('ProjectFilesView', () => {
  it('shows the three newest files under Recent and every file under All', async () => {
    server.use(
      http.get(`${API}/files`, () => HttpResponse.json(listResponse([...five].reverse()))),
    );
    renderWithRouter(<ProjectFilesView projectId={1} />);

    const recent = await screen.findByRole('list', { name: 'Recent Files' });
    expect(
      within(recent)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      expect.stringContaining('File 1.pdf'),
      expect.stringContaining('File 2.pdf'),
      expect.stringContaining('File 3.pdf'),
    ]);
    const all = screen.getByRole('list', { name: 'Files in this project' });
    expect(within(all).getAllByRole('listitem')).toHaveLength(5);
    expect(within(all).getAllByRole('listitem')[0]).toHaveTextContent('By Ahmed Hassan');
    expect(within(all).getAllByRole('listitem')[0]).toHaveTextContent('6.4 MB • 1 hour ago');
  });

  it('asks for this project and hides files of other projects the server returned anyway', async () => {
    let query = '';
    server.use(
      http.get(`${API}/files`, ({ request }) => {
        query = new URL(request.url).search;
        return HttpResponse.json(
          listResponse([
            apiFile({ id: 1, name: 'Mine.pdf', project_id: 1 }),
            apiFile({ id: 2, name: 'Other project.pdf', project_id: 2 }),
            apiFile({ id: 3, name: 'No project.pdf', project_id: null }),
          ]),
        );
      }),
    );
    renderWithRouter(<ProjectFilesView projectId={1} />);
    const all = await screen.findByRole('list', { name: 'Files in this project' });
    expect(within(all).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('Other project.pdf')).not.toBeInTheDocument();
    expect(query).toContain('project_id=1');
  });

  it('reads the next pages too', async () => {
    const pages: string[] = [];
    server.use(
      http.get(`${API}/files`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page') ?? '1';
        pages.push(page);
        return HttpResponse.json(
          listResponse(
            [
              apiFile({
                id: Number(page),
                name: `Page ${page}.pdf`,
                created_at: hoursAgo(Number(page)),
              }),
            ],
            2,
          ),
        );
      }),
    );
    renderWithRouter(<ProjectFilesView projectId={1} />);
    expect((await screen.findAllByText('Page 2.pdf')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Page 1.pdf').length).toBeGreaterThan(0);
    expect(pages.sort()).toEqual(['1', '2']);
  });

  it('says so when the project has no files, and offers the upload page', async () => {
    server.use(http.get(`${API}/files`, () => HttpResponse.json(listResponse([]))));
    renderWithRouter(<ProjectFilesView projectId={7} />);
    expect(await screen.findByText('No files yet. Upload the first one.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Recent Files' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Upload File/ })).toHaveAttribute(
      'href',
      '/projects/7/files/new',
    );
  });

  it('shows a friendly error and can retry', async () => {
    server.use(
      http.get(`${API}/files`, () => HttpResponse.json({ message: 'boom' }, { status: 500 })),
    );
    renderWithRouter(<ProjectFilesView projectId={1} />);
    expect(
      await screen.findByText('We could not load the files of this project.'),
    ).toBeInTheDocument();
    server.use(http.get(`${API}/files`, () => HttpResponse.json(listResponse([only]))));
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('list', { name: 'Files in this project' })).toBeInTheDocument();
  });

  describe('download', () => {
    // jsdom has no object URLs and would try to navigate on a link click.
    const stubBrowser = () => {
      const create = vi.fn<(blob: Blob) => string>(() => 'blob:demo');
      const revoke = vi.fn<(url: string) => void>();
      Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
      const click = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => undefined);
      return { create, click };
    };
    afterEach(() => {
      Reflect.deleteProperty(URL, 'createObjectURL');
      Reflect.deleteProperty(URL, 'revokeObjectURL');
      configureHttp({ getToken: () => null });
    });

    it('fetches the file with the token and saves it under its name', async () => {
      const { create, click } = stubBrowser();
      configureHttp({ getToken: () => 'tok' });
      let auth: string | null = null;
      server.use(
        http.get(`${API}/files`, () => HttpResponse.json(listResponse([only]))),
        http.get(`${API}/files/1/download`, ({ request }) => {
          auth = request.headers.get('Authorization');
          return new HttpResponse('data', {
            headers: { 'Content-Type': 'application/octet-stream' },
          });
        }),
      );
      renderWithRouter(<ProjectFilesView projectId={1} />);
      const list = await screen.findByRole('list', { name: 'Files in this project' });
      await userEvent.click(within(list).getByRole('button', { name: 'Download File 1.pdf' }));
      await waitFor(() => expect(click).toHaveBeenCalledOnce());
      expect(auth).toBe('Bearer tok');
      expect(create).toHaveBeenCalledOnce();
      const link = click.mock.contexts[0] as HTMLAnchorElement;
      expect(link.download).toBe('File 1.pdf');
    });

    it('tells the user when the download fails', async () => {
      stubBrowser();
      server.use(
        http.get(`${API}/files`, () => HttpResponse.json(listResponse([only]))),
        http.get(`${API}/files/1/download`, () =>
          HttpResponse.json({ message: 'File not found.' }, { status: 404 }),
        ),
      );
      renderWithRouter(<ProjectFilesView projectId={1} />);
      const list = await screen.findByRole('list', { name: 'Files in this project' });
      await userEvent.click(within(list).getByRole('button', { name: 'Download File 1.pdf' }));
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'We could not download "File 1.pdf"',
      );
    });
  });

  it('has no accessibility violations', async () => {
    server.use(http.get(`${API}/files`, () => HttpResponse.json(listResponse(five))));
    const { container } = renderWithRouter(<ProjectFilesView projectId={1} />);
    await screen.findByRole('list', { name: 'Files in this project' });
    await expectNoA11yViolations(container);
  });
});
