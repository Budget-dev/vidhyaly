import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://vidhyaly.com';

  const routes = [
    '',
    '/flashcards',
    '/practice',
    '/ai-tutor',
    '/smart-learn',
    '/expert-solutions',
    '/group-study',
    '/about',
    '/pricing',
    '/features',
    '/subject-areas',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split('T')[0],
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Standard Subject paths
  const subjects = ['Biology', 'Physics', 'Chemistry'].map((subject) => ({
    url: `${baseUrl}/flashcards/neet/${subject}`,
    lastModified: new Date().toISOString().split('T')[0],
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  return [...routes, ...subjects];
}
