import type { MetadataRoute } from 'next';
import { fetchSmartNews } from '../services/newsService';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://dkgoose.com';

  const defaultPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: `${baseUrl}/aboutus`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/business`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/company`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/schedule`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  try {
    const articles = await fetchSmartNews();
    const articleUrls: MetadataRoute.Sitemap = articles.map((article) => {
      let date = new Date(article.date);
      // Fallback if date is invalid
      if (isNaN(date.getTime())) {
        date = new Date();
      }
      return {
        url: `${baseUrl}/news/${article.category}/${article.slug}`,
        lastModified: date,
        changeFrequency: 'monthly',
        priority: 0.7,
      };
    });
    return [...defaultPages, ...articleUrls];
  } catch (error) {
    return defaultPages;
  }
}
