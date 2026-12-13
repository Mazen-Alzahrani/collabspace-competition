import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, meetingDto } from '../test-fixtures';
import { MeetingDetailView } from './MeetingDetailView';

const respondWith = (overrides: Record<string, unknown> = {}) =>
  server.use(
    http.get(`${API}/meetings/2`, () =>
      HttpResponse.json({
        success: true,
        message: 'ok',
        data: meetingDto(2, 'Design Review', '2026-12-14', '14:00:00', '15:00:00', overrides),
      }),
    ),
  );

describe('MeetingDetailView', () => {
  it('shows the facts, the description and who is invited', async () => {
    respondWith();
    renderWithRouter(<MeetingDetailView meetingId={2} />);
    expect(
      await screen.findByRole('heading', { name: 'Design Review', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Scheduled')).toBeInTheDocument();
    expect(screen.getByText(/2:00\s*[–-]\s*3:00\s*PM/)).toBeInTheDocument();
    expect(screen.getByText('Agenda for the meeting')).toBeInTheDocument();
    const list = screen.getByRole('list');
    expect(within(list).getByText('Sara Ali')).toBeInTheDocument();
    expect(within(list).getByText('Ali Hassan')).toBeInTheDocument();
  });

  it('opens the call in a new tab', async () => {
    respondWith();
    renderWithRouter(<MeetingDetailView meetingId={2} />);
    const join = await screen.findByRole('link', { name: /Join meeting/ });
    expect(join).toHaveAttribute('href', 'https://meet.example.com/room');
    expect(join).toHaveAttribute('target', '_blank');
    expect(join).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('offers no join link for a cancelled meeting or an unsafe link', async () => {
    respondWith({ status: 'Cancelled', meeting_link: 'javascript:alert(1)' });
    renderWithRouter(<MeetingDetailView meetingId={2} />);
    expect(await screen.findByText('This meeting has no link.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Join meeting/ })).not.toBeInTheDocument();
  });

  it('says so when there is no description or nobody is invited', async () => {
    respondWith({ description: null, participants: [], participants_count: 0 });
    renderWithRouter(<MeetingDetailView meetingId={2} />);
    expect(await screen.findByText('No description yet.')).toBeInTheDocument();
    expect(screen.getByText('No participants have been added yet.')).toBeInTheDocument();
  });

  it('shows an error with a way back when the meeting does not exist', async () => {
    server.use(
      http.get(`${API}/meetings/2`, () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 }),
      ),
    );
    renderWithRouter(<MeetingDetailView meetingId={2} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load this meeting.');
    expect(screen.getByRole('link', { name: 'Back to meetings' })).toHaveAttribute(
      'href',
      '/meetings',
    );
  });

  it('has no accessibility violations', async () => {
    respondWith();
    const { container } = renderWithRouter(<MeetingDetailView meetingId={2} />);
    await screen.findByRole('heading', { name: 'Design Review', level: 1 });
    await expectNoA11yViolations(container);
  });
});
