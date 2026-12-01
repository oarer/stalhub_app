'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/ui/Button'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { AwardResultsCategory } from '@/types/awards.type'

export function ResultsCategorySelect({
	categories,
	onStartCategory,
	onStartOverall,
}: {
	categories: AwardResultsCategory[]
	onStartCategory: (slug: string) => void
	onStartOverall: () => void
}) {
	const t = useTranslations('awards')

	return (
		<div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
			<div className="flex flex-col gap-2 text-center">
				<span className="font-semibold text-primary text-xs uppercase tracking-[0.24em]">
					{t('results.ceremony')}
				</span>
				<h2
					className={`${mtsExtended.className} font-semibold text-3xl tracking-tight sm:text-4xl`}
				>
					{t('results.selectStart')}
				</h2>
			</div>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{categories.map((category) => {
					const image = resolveImageUrl(category.image_url)

					return (
						<button
							className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 text-left transition-colors hover:border-primary/50"
							key={category.id}
							onClick={() => onStartCategory(category.slug)}
							type="button"
						>
							<div className="relative aspect-video w-full overflow-hidden bg-muted">
								{image ? (
									<Image
										alt={category.title}
										className="object-cover transition-transform duration-500 group-hover:scale-105"
										fill
										sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
										src={image}
									/>
								) : (
									<div className="flex size-full items-center justify-center">
										<Icon
											className="text-4xl text-primary"
											icon="lucide:trophy"
										/>
									</div>
								)}
							</div>
							<div className="flex items-center justify-between gap-3 p-4">
								<p className="truncate font-medium text-sm">
									{category.title}
								</p>
								<Icon
									className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
									icon="lucide:chevron-right"
								/>
							</div>
						</button>
					)
				})}
			</div>

			<Button
				className="mx-auto"
				onClick={onStartOverall}
				variant="secondary"
			>
				<Icon icon="lucide:trophy" />
				{t('results.overall')}
			</Button>
		</div>
	)
}
