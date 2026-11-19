'use client'

import React, { useMemo, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { AlertTriangle, Images } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { EmptyState, PageHero } from '@/components/medora/ui'
import { GalleryCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import type { GalleryItem } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const SKELETON_HEIGHTS = ['h-44', 'h-64', 'h-52', 'h-72']

function ChipBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
        active
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-card text-muted-foreground border-border hover:border-accent/60 hover:text-foreground'
      }`}
    >
      {label}
    </button>
  )
}

export default function GalleryView() {
  const { t, lang } = useLanguage()
  const { data, loading, error, refresh } = useApiData<GalleryItem[]>('/api/gallery')
  const [activeCat, setActiveCat] = useState<string>('ALL')
  const [active, setActive] = useState<GalleryItem | null>(null)

  const items = useMemo(() => (data ?? []).filter((it) => !!it.image), [data])

  const categories = useMemo(() => {
    const seen = new Map<string, string>()
    for (const it of items) {
      if (it.categoryEn && !seen.has(it.categoryEn)) seen.set(it.categoryEn, it.categoryBn)
    }
    return Array.from(seen.entries()).map(([en, bn]) => ({ en, bn }))
  }, [items])

  const filtered = useMemo(
    () => (activeCat === 'ALL' ? items : items.filter((it) => it.categoryEn === activeCat)),
    [items, activeCat]
  )

  const activeCategoryLabel = active
    ? t({ en: active.categoryEn, bn: active.categoryBn })
    : ''
  const activeTitleLabel = active ? t({ en: active.titleEn, bn: active.titleBn }) : ''

  return (
    <div>
      <PageHero
        image={IMG.galleryHero}
        badge={t({ en: 'Inside MEDORA', bn: 'মেডোরার ভেতরে' })}
        title={t({ en: 'Gallery', bn: 'গ্যালারি' })}
        subtitle={t({
          en: 'A visual tour of our campus, technology, teams and everyday care.',
          bn: 'আমাদের ক্যাম্পাস, প্রযুক্তি, টিম ও প্রতিদিনের সেবার এক ভিজ্যুয়াল ভ্রমণ।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x">
          {loading ? (
            <div className="columns-2 gap-4 md:columns-3 lg:columns-4" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="mb-4 break-inside-avoid rounded-xl overflow-hidden border bg-card">
                  <div className={`w-full bg-muted animate-pulse ${SKELETON_HEIGHTS[i % SKELETON_HEIGHTS.length]}`} />
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={<AlertTriangle className="w-10 h-10" />}
              title={t({ en: 'Could not load the gallery', bn: 'গ্যালারি লোড করা যায়নি' })}
              message={error}
              action={
                <Button variant="outline" onClick={refresh}>
                  {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
                </Button>
              }
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Images className="w-10 h-10" />}
              title={t({ en: 'No photos yet', bn: 'এখনও কোনো ছবি নেই' })}
              message={t({
                en: 'We are adding new photos of our campus and facilities. Please check back soon.',
                bn: 'আমাদের ক্যাম্পাস ও সুবিধাসমূহের নতুন ছবি যোগ করা হচ্ছে। শীঘ্রই আবার দেখুন।',
              })}
            />
          ) : (
            <>
              <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <ChipBtn
                    active={activeCat === 'ALL'}
                    onClick={() => setActiveCat('ALL')}
                    label={t({ en: 'All', bn: 'সব' })}
                  />
                  {categories.map((c) => (
                    <ChipBtn
                      key={c.en}
                      active={activeCat === c.en}
                      onClick={() => setActiveCat(c.en)}
                      label={lang === 'bn' ? c.bn : c.en}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t({ en: `${filtered.length} photos`, bn: `${filtered.length}টি ছবি` })}
                </p>
              </motion.div>

              {filtered.length === 0 ? (
                <div className="mt-8">
                  <EmptyState
                    icon={<Images className="w-10 h-10" />}
                    title={t({ en: 'No photos in this category', bn: 'এই বিভাগে কোনো ছবি নেই' })}
                    message={t({
                      en: 'Try another category or view the full gallery.',
                      bn: 'অন্য কোনো বিভাগ দেখুন অথবা সম্পূর্ণ গ্যালারি ঘুরে আসুন।',
                    })}
                    action={
                      <Button variant="outline" onClick={() => setActiveCat('ALL')}>
                        {t({ en: 'View all photos', bn: 'সব ছবি দেখুন' })}
                      </Button>
                    }
                  />
                </div>
              ) : (
                <motion.div
                  key={activeCat}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="mt-8 columns-2 gap-4 md:columns-3 lg:columns-4"
                >
                  {filtered.map((item) => (
                    <div key={item.id} className="mb-4 break-inside-avoid">
                      <GalleryCard item={item} onClick={() => setActive(item)} />
                    </div>
                  ))}
                </motion.div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <Dialog open={!!active} onOpenChange={(open) => { if (!open) setActive(null) }}>
        <DialogContent className="max-w-4xl gap-0 p-0 overflow-hidden rounded-2xl border-white/10 bg-black/90">
          {active && (
            <figure>
              <Image
                src={active.image}
                alt={activeTitleLabel}
                width={1600}
                height={1100}
                priority
                sizes="100vw"
                className="w-full h-auto max-h-[75vh] object-contain"
              />
              <figcaption className="px-5 py-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-accent font-semibold">{activeCategoryLabel}</p>
                <DialogTitle className="mt-1 text-base font-medium text-white">{activeTitleLabel}</DialogTitle>
                <DialogDescription className="sr-only">
                  {activeCategoryLabel} — {activeTitleLabel}
                </DialogDescription>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
