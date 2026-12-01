'use client'

import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import type { AwardCategory, AwardResults } from '@/types/awards.type'
import { CategoryCard } from './CategoryCard'
import ResultsShowcase from './ResultsShowcase'

export function AwardsCategories({
	published,
	categories,
	activeSlug,
	onSelect,
	onActiveChange,
	results,
	resultsPending,
	resultsError,
}: {
	published: boolean
	categories: AwardCategory[]
	activeSlug: string
	onSelect: (slug: string) => void
	onActiveChange: (slug: string) => void
	results: AwardResults | undefined
	resultsPending: boolean
	resultsError: boolean
}) {
	const t = useTranslations()
	const featured = categories.slice(0, 4)
	const rest = categories.slice(4)

	return (
		<div className="flex w-full flex-col gap-5">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="flex flex-col gap-1">
					<p className="font-semibold text-primary text-xs uppercase tracking-[0.2em]">
						{published
							? t('awards.results.title')
							: t('awards.categories')}
					</p>
					<h2
						className={`${mtsExtended.className} mt-1 font-semibold text-2xl tracking-tight sm:text-3xl`}
					>
						{published
							? t('awards.results.categoriesTitle')
							: t('awards.chooseCategory')}
					</h2>
				</div>
			</div>

			{published ? (
				resultsPending ? (
					<div className="flex min-h-48 items-center justify-center gap-3 text-muted-foreground">
						<Icon
							className="animate-spin text-2xl text-primary"
							icon="lucide:loader-circle"
						/>
						{t('awards.loading')}
					</div>
				) : resultsError ? (
					<p className="rounded-2xl border p-6 text-center text-muted-foreground">
						{t('awards.loadError')}
					</p>
				) : results ? (
					<ResultsShowcase
						activeSlug={activeSlug}
						onSelect={onSelect}
						results={results}
					/>
				) : null
			) : (
				<>
					<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{featured.map((category) => (
							<CategoryCard
								active={category.slug === activeSlug}
								category={category}
								key={category.id}
								onCardClick={() =>
									onActiveChange(category.slug)
								}
								onVote={() => onSelect(category.slug)}
							/>
						))}
					</div>
					{rest.length > 0 && (
						<div className="mt-2 border-border/70 border-t pt-8">
							<p className="mb-6 text-center font-semibold text-muted-foreground text-xs uppercase tracking-[0.2em]">
								{t('awards.otherCategories')}
							</p>
							<div className="flex w-full flex-wrap justify-center gap-6">
								{rest.map((category) => (
									<CategoryCard
										active={category.slug === activeSlug}
										category={category}
										className="min-w-0 basis-[calc(50%_-_0.75rem)] sm:basis-[calc(25%_-_1.125rem)] lg:basis-[calc(16.666%_-_1.25rem)]"
										key={category.id}
										onCardClick={() =>
											onActiveChange(category.slug)
										}
										onVote={() => onSelect(category.slug)}
										variant="compact"
									/>
								))}
							</div>
						</div>
					)}
				</>
			)}
		</div>
	)
}
