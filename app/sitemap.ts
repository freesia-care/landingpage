import type { MetadataRoute } from 'next';
import { isPublic, publicUrl } from './site';
import { allGroups } from './navigation';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isPublic || !publicUrl) return [];
  const paths = allGroups.flatMap(group => group.items.flatMap(item => {
    const root = '/' + group.slug + '/' + item.slug;
    return [root, ...(item.tabs ?? []).filter(tab => tab.slug).map(tab => root + '/' + tab.slug)];
  }));
  return ['/', ...paths].map(path => ({url:new URL(path, publicUrl).href}));
}
