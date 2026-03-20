import type { Metadata } from 'next';
import Hero from '../../components/Hero';

export const metadata: Metadata = {
  title: 'About Us | DKG',
  description: 'Learn more about DKG Entertainment, our story, mission, and the team driving our agentic entertainment OS in Vietnam.',
  alternates: { canonical: 'https://dkgoose.com/aboutus' },
};

export default function AboutUsPage() {
  return <Hero />;
}
