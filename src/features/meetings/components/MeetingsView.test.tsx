import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, meetingDto, meetingsHandler, pageOf, TODAY } from '../test-fixtures';
import { MeetingsView } from './MeetingsView';

/** The section of one calendar day (found through its <time> heading). */
function day(date: string) {
  const heading = document.querySelector(`time[datetime="${date}"]`);
  const section = heading?.closest('section');
  if (!section) throw new Error(`No column for ${date}`);
  return within(section);
}

beforeEach(() => {
  // Only the clock is faked; timers stay real so waiting and typing work normally.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});
afterEach(() => vi.useRealTimers());

describe('MeetingsView', () => {
  it('puts each meeting under its day with its time, and marks today', async () => {
    server.use(meetingsHandler());
    renderWithRouter(<MeetingsView />);
    expect(await screen.findByText('Daily Standup')).toBeInTheDocument();

    const sunday = day('2026-12-13');
    expect(sunday.getByText('Daily Standup')).toBeInTheDocument();
    expect(sunday.getByText(/9:30\s*[–-]\s*9:45\s*AM/)).toBeInTheDocument();
    expect(sunday.getByText('Today')).toBeInTheDocument();
    expect(day('2026-12-14').getByText('Design Review')).toBeInTheDocument();
    expect(day('2026-12-16').getByText('Nothing scheduled.')).toBeInTheDocument();
    // Next week's meeting is not on this week's calendar.
    expect(screen.queryByText('Next Week Planning')).not.toBeInTheDocument();
  });

  it('links each meeting to its page and opens the call in a new tab', async () => {
    server.use(meetingsHandler());
    renderWithRouter(<MeetingsView />);
    await screen.findByText('Daily Standup');
    expect(day('2026-12-13').getByRole('link', { name: 'Daily Standup' })).toHaveAttribute(
      'href',
      '/meetings/1',
    );
    const join = day('2026-12-13').getByRole('link', { name: /Join/ });
    expect(join).toHaveAttribute('href', 'https://meet.example.com/room');
    expect(join).toHaveAttribute('target', '_blank');
    expect(join).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows a cancelled meeting without a join link', async () => {
    server.use(meetingsHandler());
    renderWithRouter(<MeetingsView />);
    await screen.findByText('Vendor Call');
    const tuesday = day('2026-12-15');
    expect(tuesday.getByText('Cancelled')).toBeInTheDocument();
    expect(tuesday.queryByRole('link', { name: /Join/ })).not.toBeInTheDocument();
  });

  it('moves between weeks and keeps the week in the address', async () => {
    server.use(meetingsHandler());
    const { router } = renderWithRouter(<MeetingsView />);
    await screen.findByText('Daily Standup');

    await userEvent.click(screen.getByRole('button', { name: 'Next week' }));
    expect(await screen.findByText('Next Week Planning')).toBeInTheDocument();
    expect(screen.queryByText('Daily Standup')).not.toBeInTheDocument();
    await waitFor(() => expect(router.state.location.search).toEqual({ week: '2026-12-20' }));

    await userEvent.click(screen.getByRole('button', { name: 'This week' }));
    expect(await screen.findByText('Daily Standup')).toBeInTheDocument();
    await waitFor(() => expect(router.state.location.search).toEqual({}));
  });

  it('opens on the week named in the address', async () => {
    server.use(meetingsHandler());
    renderWithRouter(<MeetingsView />, { initialPath: '/?week=2026-12-20' });
    expect(await screen.findByText('Next Week Planning')).toBeInTheDocument();
  });

  it('has a link to add a meeting', async () => {
    server.use(meetingsHandler([]));
    renderWithRouter(<MeetingsView />);
    expect(await screen.findByRole('link', { name: /Add Meeting/ })).toHaveAttribute(
      'href',
      '/meetings/new',
    );
  });

  it('says so when the list is cut short', async () => {
    server.use(
      http.get(`${API}/meetings`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page') ?? 1);
        return HttpResponse.json(
          pageOf([meetingDto(page, `Page ${page}`, '2026-12-13', '09:00', '10:00')], page, 12),
        );
      }),
    );
    renderWithRouter(<MeetingsView />);
    expect(await screen.findByRole('note')).toHaveTextContent(
      'Showing the first 150 meetings; later ones may be missing.',
    );
  });

  it('shows an error with a retry that works', async () => {
    let fail = true;
    server.use(
      http.get(`${API}/meetings`, () =>
        fail
          ? HttpResponse.json({ message: 'Server error' }, { status: 500 })
          : HttpResponse.json(pageOf([])),
      ),
    );
    renderWithRouter(<MeetingsView />);
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the meetings.');
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findAllByText('Nothing scheduled.')).toHaveLength(7);
  });

  it('has no accessibility violations', async () => {
    server.use(meetingsHandler());
    const { container } = renderWithRouter(<MeetingsView />);
    await screen.findByText('Daily Standup');
    await expectNoA11yViolations(container);
  });
});
