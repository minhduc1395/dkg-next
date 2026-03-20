import type { Metadata } from 'next';
import CompanyPage from '../../components/CompanyPage';

export const metadata: Metadata = {
  title: 'Company Profile | DKG',
  description: 'DKG Entertainment company profile, partners, ecosystem, and corporate structure.',
  alternates: { canonical: 'https://dkgoose.com/company' },
};

export default function CompanyPageRoute() {
  return <CompanyPage />;
}
