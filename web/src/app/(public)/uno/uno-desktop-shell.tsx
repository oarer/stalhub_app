'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import type { UnoDateRangeParams } from '@/types/uno/uno.type'
import UnoCalendarView from '@/views/uno/UnoCalendarView'
import UnoCompareView from '@/views/uno/UnoCompareView'
import UnoGridsView from '@/views/uno/UnoGridsView'
import UnoLeaderboardView from '@/views/uno/UnoLeaderboardView'
import UnoSeasonTiersView from '@/views/uno/UnoSeasonTiersView'

type UnoDesktopView =
	| 'leaderboard'
	| 'compare'
	| 'calendar'
	| 'grids'
	| 'tiers'

const value = (input: string | null) => input || undefined

function parseParams(params: URLSearchParams): UnoDateRangeParams {
	const mode = params.get('mode')
	return {
		from: value(params.get('from')),
		to: value(params.get('to')),
		date: value(params.get('date')),
		mode:
			mode === 'brawl' || mode === 'tournament' || mode === 'base_capture'
				? mode
				: undefined,
		season: value(params.get('season')),
		timezone: value(params.get('timezone')),
	}
}

function Inner({ view }: { view: UnoDesktopView }) {
	const params = useSearchParams()

	if (view === 'compare') {
		return (
			<UnoCompareView
				leftClanId={params.get('left') ?? params.get('clanA') ?? ''}
				rightClanId={params.get('right') ?? params.get('clanB') ?? ''}
			/>
		)
	}

	if (view === 'calendar') return <UnoCalendarView params={parseParams(params)} />
	if (view === 'grids') return <UnoGridsView params={parseParams(params)} />
	if (view === 'tiers') {
		return <UnoSeasonTiersView season={value(params.get('season'))} />
	}

	return <UnoLeaderboardView season={value(params.get('season'))} />
}

export default function UnoDesktopShell({ view }: { view: UnoDesktopView }) {
	return (
		<Suspense>
			<Inner view={view} />
		</Suspense>
	)
}
