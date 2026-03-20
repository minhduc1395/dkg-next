import type { Metadata } from 'next';
import { getArticleBySlug } from '../../../../services/newsService';
import NewsDetailPage from '../../../../components/NewsDetailPage';

type Props = {
  params: Promise<{ category: string; slug: string }>
};

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { slug, category } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: 'Article Not Found | DKG',
    };
  }

  return {
    title: `${article.title} | DKG News`,
    description: article.summary || 'Read this article on DKG.',
    alternates: {
        canonical: `https://dkgoose.com/news/${category}/${slug}`
    },
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `https://dkgoose.com/news/${category}/${slug}`,
      images: article.image_url ? [article.image_url] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.summary,
      images: article.image_url ? [article.image_url] : [],
    }
  };
}

export default function NewsDetailRoute() {
  return <NewsDetailPage />;
}
