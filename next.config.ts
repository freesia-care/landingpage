import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  turbopack: { root: path.resolve('.') },
  async redirects() {
    return ['about', 'admission', 'services', 'community', 'news', 'info', 'staff'].map(section => ({
      source: '/' + section + '/:path*',
      destination: '/',
      permanent: false,
    }));
  },
  poweredByHeader: false,
  devIndicators: false,
};
export default config;
