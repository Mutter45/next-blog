import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = {
  devIndicators: false,
  distDir: process.env.MUTTER_NEXT_DIST_DIR ?? '.next',
  turbopack: {
    root: process.cwd(),
  },
}

export default withNextIntl(nextConfig)
