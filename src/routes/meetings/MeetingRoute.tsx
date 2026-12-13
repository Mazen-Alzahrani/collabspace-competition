import { useParams } from '@tanstack/react-router';
import { MeetingDetailView } from '@/features/meetings';
import { NotFoundRoute } from '@/routes/NotFoundRoute';

export function MeetingRoute() {
  const { meetingId } = useParams({ strict: false });
  const id = Number(meetingId);
  if (!Number.isInteger(id) || id <= 0) return <NotFoundRoute />;
  return <MeetingDetailView meetingId={id} />;
}
