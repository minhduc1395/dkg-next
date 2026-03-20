import type { Metadata } from 'next';
import BusinessPage from '../../components/BusinessPage';

export const metadata: Metadata = {
  title: 'Business & Venue | DKG',
  description: 'Explore DKG business opportunities, B2B services, and capital theatre stage venue for your next big event in Vietnam.',
  alternates: { canonical: 'https://dkgoose.com/business' },
};

export default function BusinessPageRoute() {
  return <BusinessPage />;
}
