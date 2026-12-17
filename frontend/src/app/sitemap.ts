import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://fanique.in';
  const now = new Date();

  // Core & High-Priority Discovery
  const coreRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/eros`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/explore`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/galary`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/help`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/mcp`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ];

  // Programmatic SEO Landing Pages
  const pSeoRoutes: MetadataRoute.Sitemap = [
    '/ai-image-studio',
    '/ai-influencer-generator',
    '/ai-female-influencer-generator',
    '/ai-male-influencer-generator',
    '/ai-fashion-influencer-generator',
    '/ai-fitness-influencer-generator',
    '/ai-instagram-influencer-generator',
    '/ai-influencer-maker',
    '/ai-influencer-studio',
    '/free-ai-influencer-generator',
    '/realistic-ai-influencer-generator',
    '/virtual-influencer-creator',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  // Creator Tools
  const toolRoutes: MetadataRoute.Sitemap = [
    '/tools/creator',
    '/tools/creator/face-swap',
    '/tools/creator/ai-influencer',
    '/tools/creator/text-to-image',
    '/tools/creator/image-generator',
    '/tools/creator/kling-video',
    '/tools/creator/motion-control',
    '/tools/creator/image-editor',
    '/tools/creator/asciikit',
    '/tools/creator/gpt-image',
    '/tools/creator/instagram-autodm',
    '/tools/image-gen',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: route === '/tools/creator/face-swap' ? 0.9 : 0.8,
  }));

  // Blog Hub & Articles
  const blogRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/blog/future-of-ai-software-development`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog/generative-ai-development-guide`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog/eromify-alternative`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog/top-10-ai-influencer-blog-post-ideas-2026`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog/what-is-eromify-future-ai-influencer-ugc-creation`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ];

  // Guides & Comparisons
  const guideRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/guides/eromify-vs-fanique`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
  ];

  // Legal & Trust
  const legalRoutes: MetadataRoute.Sitemap = [
    '/terms',
    '/privacy',
    '/cookie',
    '/cookie-policy',
    '/acceptable-use',
    '/ai-safety',
    '/content-guidelines',
    '/copyright',
    '/report-abuse',
    '/grievance-redressal',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.3,
  }));

  return [
    ...coreRoutes,
    ...pSeoRoutes,
    ...toolRoutes,
    ...blogRoutes,
    ...guideRoutes,
    ...legalRoutes,
  ];
}

