import type { MetadataRoute } from 'next';
import { isPublic, publicUrl } from './site';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', ...(isPublic ? { allow: '/' } : { disallow: '/' }) }, ...(isPublic ? { sitemap: new URL('/sitemap.xml', publicUrl).href } : {}) };
}
