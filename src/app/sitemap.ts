import type { MetadataRoute } from 'next';
import { indexableUrls } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableUrls.map((url) => ({ url }));
}
