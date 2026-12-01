import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

// Публичный сайт (stalhub.dev) собирается standalone-профилем по умолчанию.
// Десктоп-сборка (Tauri) использует STALHUB_STATIC_EXPORT=1 → output: 'export'.
const isStaticExport = process.env.STALHUB_STATIC_EXPORT === '1'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
	assetPrefix: undefined,
	outputFileTracingRoot: process.cwd(),
	outputFileTracingIncludes: { '/legal/tos': ['./src/app/(public)/legal/tos/tos.mdx'] },
	serverExternalPackages: ['@resvg/resvg-js'],
	output: isStaticExport ? 'export' : 'standalone',
	allowedDevOrigins: ['192.168.1.40', 'localhost'],
	images: {
		// Electron's Linux runtime can conflict with sharp/libvips. Browser-side
		// image decoding preserves images without a native optimizer dependency.
		unoptimized: true,
		qualities: [25, 50, 75, 85, 95, 100],
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'cdn.discordapp.com',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'media.discordapp.net',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'github.com',
				pathname: '/**',
			},
			{
				protocol: 'http',
				hostname: 'localhost',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'raw.githubusercontent.com',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'avatars.githubusercontent.com',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'cdn.stalhub.dev',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'api.stalhub.dev',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'static.stalhub.dev',
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: 'forum.exbo.net',
				pathname: '/**',
			},
		],
	},
}

export default withNextIntl(nextConfig)
