import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  turbopack: { root: path.resolve('.') },
  async redirects() {
    const redirects = ['about', 'admission', 'services', 'community', 'news', 'info', 'staff'].map(section => ({
      source: '/' + section + '/:path*',
      destination: '/',
      permanent: false,
    }));
    return [
      { source: '/admission/consultation', destination: '/?open=consultation#consultation', permanent: false },
      { source: '/admission/fees', destination: '/?open=fees#fees', permanent: false },
      ...redirects,
    ];
  },
  poweredByHeader: false,
  devIndicators: false,
};
export default config;
