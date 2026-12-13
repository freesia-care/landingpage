import type { MetadataRoute } from 'next';
import { isPublic, publicUrl } from './site';

export default function sitemap(): MetadataRoute.Sitemap {
  return isPublic && publicUrl ? [{ url: new URL('/', publicUrl).href }] : [];
}
