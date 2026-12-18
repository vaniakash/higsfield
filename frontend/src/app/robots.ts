import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://higsfield.in';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/dashboard/',
          '/account/',
          '/api/admin/',
          '/api/payment/',
          '/api/user/',
          '/api/generate-image',
          '/payment-failed/',
          '/payment-success/',
          '/blocked/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

