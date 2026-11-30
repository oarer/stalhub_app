import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { IS_STATIC_EXPORT } from '@/lib/isStaticExport'
import { getQueryClient } from '@/providers/QueryProvider'
import { unoQueries } from '@/queries/uno/uno.queries'
import UnoSeasonTiersView from '@/views/uno/UnoSeasonTiersView'
import UnoDesktopShell from '../../uno-desktop-shell'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const queryValue = (value: string | string[] | undefined) =>
	Array.isArray(value) ? (value[0] ?? '') : (value ?? '')

export default async function UnoSeasonTiersPage({
	searchParams,
}: {
	searchParams: SearchParams
}) {
	if (IS_STATIC_EXPORT) return <UnoDesktopShell view="tiers" />

	const query = await searchParams
	const season = queryValue(query.season) || undefined
	const queryClient = getQueryClient()
	if (season) {
		await queryClient.prefetchQuery(unoQueries.seasonTiers(season))
	}
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<UnoSeasonTiersView season={season} />
		</HydrationBoundary>
	)
}
