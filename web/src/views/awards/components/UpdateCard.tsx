'use client'

import { Icon } from '@iconify/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/Button'
import { CLink } from '@/components/ui/Link'
import { cn } from '@/lib/cn'
import { resolveImageUrl } from '@/lib/imageUrl'
import type { AwardNominee } from '@/types/awards.type'

interface UpdateCardProps {
	candidate: AwardNominee
	onVote: () => void
	selected: boolean
	disabled?: boolean
}

export function UpdateCard({
	candidate,
	onVote,
	selected,
	disabled = false,
}: UpdateCardProps) {
	const t = useTranslations('awards')
	const avatar = resolveImageUrl(candidate.avatar_url)

	return (
		<article
			className={cn(
				'grid overflow-hidden rounded-2xl bg-card shadow-lg ring-2 ring-primary/20 transition-all duration-300 md:grid-cols-[minmax(0,220px)_1fr]',
				selected && 'bg-primary/10 ring-primary'
			)}
		>
			<div className="relative aspect-16/10 overflow-hidden bg-muted md:aspect-auto md:min-h-44">
				{avatar ? (
					<Image
						alt={candidate.name}
						className="object-cover"
						fill
						sizes="(max-width: 768px) 100vw, 220px"
						src={avatar}
					/>
				) : (
					<div className="flex h-full min-h-44 items-center justify-center bg-primary/10">
						<Icon
							className="text-4xl text-primary"
							icon="lucide:package-open"
						/>
					</div>
				)}
				<div className="absolute inset-0 bg-linear-to-t from-card/70 via-transparent to-transparent md:bg-linear-to-r" />
				<span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 font-medium text-xs backdrop-blur">
					<Icon
						className="text-primary text-sm"
						icon="lucide:package-open"
					/>
					{t('kind.updates')}
				</span>
			</div>

			<div className="flex flex-col gap-2 p-4">
				<div className="flex flex-wrap items-center gap-2">
					{candidate.date && (
						<span className="inline-flex items-center gap-1 font-medium text-muted-foreground text-xs">
							<Icon className="text-sm" icon="lucide:calendar" />
							{candidate.date}
						</span>
					)}
					{selected && (
						<span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 font-semibold text-primary-foreground text-xs">
							<Icon className="text-sm" icon="lucide:check" />
							{t('alreadyVoted')}
						</span>
					)}
				</div>

				<h3 className="font-semibold text-lg tracking-tight">
					{candidate.name}
				</h3>
				<p className="line-clamp-3 max-w-2xl text-muted-foreground text-xs">
					{candidate.description}
				</p>

				<div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
					{candidate.patch_url && (
						<CLink
							className="h-8 gap-1.5 text-xs"
							externalIcon={false}
							href={candidate.patch_url}
							size="sm"
							variant="outline"
						>
							<Icon className="text-sm" icon="lucide:file-text" />
							Патчноут
						</CLink>
					)}
					<Button
						aria-pressed={selected}
						className="h-8 gap-1.5 text-xs"
						disabled={disabled}
						onClick={onVote}
						size="sm"
						variant={selected ? 'primary' : 'bordered'}
					>
						<Icon
							className="text-sm"
							icon={selected ? 'lucide:check' : 'lucide:vote'}
						/>
						{selected ? t('alreadyVoted') : t('vote')}
					</Button>
				</div>
			</div>
		</article>
	)
}
