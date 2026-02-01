import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/api/',
        '/settings/',
        '/profile/',
        '/login',
        '/signup',
      ],
    },
    sitemap: 'https://vidhyaly.com/sitemap.xml',
  };
}
