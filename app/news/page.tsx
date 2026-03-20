import type { Metadata } from 'next';
import { Suspense } from 'react';
import NewsPage from '../../components/NewsPage';

export const metadata: Metadata = {
  title: 'News & Insights | DKG',
  description: 'Latest news, press releases, and industry insights from DKG Entertainment.',
  alternates: { canonical: 'https://dkgoose.com/news' },
};

export default function NewsPageRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center text-white">Loading...</div>}>
      <NewsPage />
    </Suspense>
  );
}
