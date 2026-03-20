import type { Metadata } from 'next';
import SchedulePage from '../../components/SchedulePage';

export const metadata: Metadata = {
  title: 'Event Schedule | DKG',
  description: 'Stay updated with upcoming DKG events, concerts, and B2B productions in Vietnam.',
  alternates: { canonical: 'https://dkgoose.com/schedule' },
};

export default function SchedulePageRoute() {
  return <SchedulePage />;
}
