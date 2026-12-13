import type { NextConfig } from 'next';
import path from 'node:path';
const config: NextConfig = {
  turbopack: { root: path.resolve('.') },
  poweredByHeader: false,
  devIndicators: false,
};
export default config;
