import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://fanique.in';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/_next/static/',
          '/_next/image/',
          '/api/auth/',
        ],
        disallow: [
          '/api/payment/',
          '/api/admin/',
          '/api/user/',
          '/api/generate-image',
          '/admin/',
          '/dashboard/',
          '/account/',
          '/payment-failed/',
          '/payment-success/',
          '/blocked/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

