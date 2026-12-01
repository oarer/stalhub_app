'use client'

import { useTranslations } from 'next-intl'
import { mtsWide } from '@/app/fonts'
import type { AwardResultsCategory } from '@/types/awards.type'
import {
	categoryVoteDisplay,
	getCategoryWinners,
	rankCategoryNominees,
} from '../../utils/award-results'
import { ConfettiBurst } from './ConfettiBurst'
import { ResultCard } from './ResultCard'

export function CategorySummary({
	category,
	locale,
}: {
	category: AwardResultsCategory
	locale?: string
}) {
	const t = useTranslations('awards')
	const ranked = rankCategoryNominees(category, category.nominees.length)
	const voteDisplay = categoryVoteDisplay(category)
	const winners = new Set(
		getCategoryWinners(category).map((nominee) => nominee.id)
	)
	const tie = winners.size > 1

	return (
		<div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
			<div className="flex items-center gap-2">
				<span
					className={`${mtsWide.className} font-semibold text-lg tracking-tight`}
				>
					{category.title}
				</span>
				{tie && (
					<span className="rounded-full bg-primary/15 px-2 py-0.5 font-semibold text-[10px] text-primary uppercase tracking-[0.16em]">
						{t('results.tie')}
					</span>
				)}
			</div>

			<div className="relative grid gap-3 sm:grid-cols-2">
				<ConfettiBurst seed={`summary-${category.id}`} />
				{ranked.map((nominee, index) => (
					<ResultCard
						delay={0.12 + index * 0.04}
						highlight={
							winners.has(nominee.id) || nominee.rank === 1
						}
						key={nominee.id}
						locale={locale}
						nominee={nominee}
						rank={nominee.rank}
						showPlace={false}
						voteDisplay={voteDisplay}
					/>
				))}
				{ranked.length === 0 && (
					<p className="rounded-2xl border p-6 text-center text-muted-foreground sm:col-span-2">
						{t('results.noWinner')}
					</p>
				)}
			</div>
		</div>
	)
}
