import type { Viewport } from 'next'
import { type ReactNode, Suspense } from 'react'

import '@/shared/styles/index.css'
import Script from 'next/script'
import { getLocale, getMessages } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { montserrat, unbounded } from '@/app/fonts'
import {
	JsonLd,
	organizationJsonLd,
	websiteJsonLd,
} from '@/components/seo/JsonLd'
import { getMetadataByPath, SITE_META } from '@/constants/meta'
import { cn } from '@/lib/cn'
import LocaleProvider from '@/providers/LocaleProvider'
import Providers from '@/providers/providers'
import StaticLocaleProvider from '@/providers/StaticLocaleProvider'
import { GridBackgroundWithBeams } from '@/shared/Background'
import { AppMain } from '@/shared/layouts/AppMain'
import AppSidebar from '@/shared/layouts/AppSidebar'
import DesktopChromeGate from '@/shared/layouts/DesktopChromeGate'
import LoadingSplash from '@/shared/layouts/LoadingSplash'
import MobileNavbar from '@/shared/layouts/MobileNavbar'
import ThemeApplier from '@/shared/layouts/nav/components/theme/ThemeApplier'
import WinterMotion from '@/shared/layouts/WinterMotion'
import WinterSnowfall from '@/shared/layouts/WinterSnowfall'
/* import PageTransitionEffect from '@/shared/transitionEffects/PageTransitionEffect' */

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
}

const IS_STATIC_EXPORT = process.env.STALHUB_STATIC_EXPORT === '1'

export const generateMetadata = async () => {
	if (IS_STATIC_EXPORT) return getMetadataByPath(undefined)
	const { headers } = await import('next/headers')
	const headersList = await headers()
	const path = headersList.get('X-Path')?.split('?')[0]

	return getMetadataByPath(path)
}

const TRADING_OVERLAY_PATH = '/calcs/trading/overlay'

type LayoutProps = {
	children: ReactNode
}

export default async function RootLayout({ children }: LayoutProps) {
	const locale = await getLocale()
	const messages = await getMessages()
	const siteUrl = SITE_META.SITE_URL
	let isTradingOverlay = false
	if (!IS_STATIC_EXPORT) {
		const { headers } = await import('next/headers')
		const headersList = await headers()
		const path = headersList.get('X-Path')?.split('?')[0]
		isTradingOverlay = path === TRADING_OVERLAY_PATH
	}

	return (
		<html
			className={`${unbounded.className} ${montserrat.variable} dark`}
			data-scroll-behavior="smooth"
			lang={locale}
			suppressHydrationWarning
		>
			<body
				className={cn(
					`bg-background text-foreground transition-colors duration-500 ease-in-out`,
					IS_STATIC_EXPORT && 'tauri-app'
				)}
			>
				{!isTradingOverlay && (
					<>
						<JsonLd data={websiteJsonLd(siteUrl)} />
						<JsonLd data={organizationJsonLd(siteUrl)} />
						<GridBackgroundWithBeams
							cellSize={20}
							cols={100}
							glowIntensity={1.5}
							lineWidth={2}
							maxBeams={4}
							rows={100}
						/>
						<Script
							data-website-id="47f7941c-8d8d-4976-8cf0-690dfe79f522"
							defer
							src="https://umami.stalhub.dev/script.js"
						/>
					</>
				)}
				<Suspense fallback={<div />}>
					<ThemeProvider
						attribute="class"
						disableTransitionOnChange
						enableSystem
					>
						{IS_STATIC_EXPORT ? (
							<StaticLocaleProvider
								initialLocale={locale as 'ru'}
								initialMessages={messages}
							>
								<DesktopChromeGate>
									{children}
								</DesktopChromeGate>
							</StaticLocaleProvider>
						) : (
							<>
								{isTradingOverlay ? (
									<LocaleProvider
										locale={locale}
										messages={messages}
									>
										<main className="min-h-screen">
											{children}
										</main>
									</LocaleProvider>
								) : (
									<>
										<ThemeApplier />
										<LocaleProvider
											locale={locale}
											messages={messages}
										>
											<ThemeApplier />
											<Providers>
												<LoadingSplash />
												<AppSidebar />
												<MobileNavbar />
												{/* <PageTransitionEffect> */}
												<AppMain>{children}</AppMain>
												{/* </PageTransitionEffect> */}
											</Providers>
										</LocaleProvider>
									</>
								)}
							</>
						)}
						{!isTradingOverlay && (
							<>
								<WinterMotion />
								<WinterSnowfall />
							</>
						)}
					</ThemeProvider>
				</Suspense>
			</body>
		</html>
	)
}
