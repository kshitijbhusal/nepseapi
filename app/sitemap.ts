import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/docs', '/about', '/contact'].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '/docs' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }));
}
