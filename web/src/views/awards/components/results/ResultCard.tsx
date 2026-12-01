'use client'

import { motion } from 'motion/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { RankedNominee } from '../../utils/award-results'
import type { AwardVoteDisplay } from '../../utils/award-vote-display'
import { awardVoteText } from '../../utils/award-vote-display'
import { nomineeName } from '../../utils/results-presentation'

export function ResultCard({
	nominee,
	hidden = false,
	rank,
	highlight = false,
	delay = 0,
	showPlace = true,
	voteDisplay,
	locale,
}: {
	nominee?: RankedNominee
	hidden?: boolean
	rank: number
	highlight?: boolean
	delay?: number
	showPlace?: boolean
	voteDisplay: AwardVoteDisplay
	locale?: string
}) {
	const t = useTranslations('awards')
	const [expanded, setExpanded] = useState(false)
	const avatar = resolveImageUrl(nominee?.avatar_url)
	const name = nominee ? nomineeName(nominee) : ''
	const votesLabel = nominee
		? awardVoteText(
				nominee.votes_count,
				voteDisplay,
				(count) => t('results.votes', { count }),
				locale
			)
		: null

	return (
		<motion.div
			animate={{ opacity: 1, y: 0 }}
			className={cn(
				'flex min-h-24 items-stretch gap-3 rounded-2xl border p-2.5 sm:min-h-28 sm:p-3',
				highlight
					? 'border-primary/60 bg-primary/10'
					: 'border-primary/20 bg-card/50'
			)}
			initial={{ opacity: 0, y: 16 }}
			transition={{ delay, duration: 0.35, ease: 'easeOut' }}
		>
			<div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted sm:size-24">
				{hidden ? (
					<>
						<div className="absolute inset-0 bg-gradient-to-br from-muted via-card to-muted" />
						<div className="absolute inset-0 bg-background/40 backdrop-blur-sm" />
						<span className="relative font-semibold text-2xl text-primary/60">
							?
						</span>
					</>
				) : avatar ? (
					<Image
						alt={name}
						className="object-cover"
						fill
						sizes="96px"
						src={avatar}
					/>
				) : (
					<span className="font-semibold text-2xl text-primary">
						{name.slice(0, 1).toUpperCase()}
					</span>
				)}
			</div>

			<div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
				{hidden ? (
					<div className="h-5 w-1/2 max-w-48 rounded bg-muted-foreground/20" />
				) : (
					<>
						<p className="truncate font-semibold text-sm sm:text-base">
							{name}
						</p>
						{nominee?.description && (
							<>
								<p
									className={cn(
										'text-muted-foreground text-xs',
										!expanded && 'line-clamp-2'
									)}
								>
									{nominee.description}
								</p>
								{nominee.description.length > 80 && (
									<button
										className="w-fit text-primary text-xs hover:underline"
										onClick={() =>
											setExpanded((value) => !value)
										}
										type="button"
									>
										{expanded
											? t('results.showLess')
											: t('results.showMore')}
									</button>
								)}
							</>
						)}
					</>
				)}
			</div>

			<div className="flex shrink-0 flex-col items-end justify-center gap-1 text-right">
				{showPlace ? (
					<span
						className={cn(
							'font-semibold text-sm',
							highlight ? 'text-primary' : 'text-foreground'
						)}
					>
						{t('results.place', { place: rank })}
					</span>
				) : null}
				{!hidden && votesLabel && (
					<span className="text-muted-foreground text-xs">
						{votesLabel}
					</span>
				)}
			</div>
		</motion.div>
	)
}
