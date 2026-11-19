'use client'

import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CardSkeletonGrid, EmptyState, PageHero } from '@/components/medora/ui'
import { ArticleCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { A } from '@/lib/router'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import type { MedicalArticle } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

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

export default function ArticlesView() {
  const { t, lang } = useLanguage()
  const { data, loading, error, refresh } = useApiData<MedicalArticle[]>('/api/articles')
  const articles = useMemo(() => data ?? [], [data])
  const [activeCat, setActiveCat] = useState<string>('ALL')

  const categories = useMemo(() => {
    const seen = new Map<string, string>()
    for (const a of articles) {
      if (a.categoryEn && !seen.has(a.categoryEn)) seen.set(a.categoryEn, a.categoryBn)
    }
    return Array.from(seen.entries()).map(([en, bn]) => ({ en, bn }))
  }, [articles])

  const filtered = useMemo(
    () => (activeCat === 'ALL' ? articles : articles.filter((a) => a.categoryEn === activeCat)),
    [articles, activeCat]
  )

  return (
    <div>
      <PageHero
        image={IMG.articlesHero}
        badge={t({ en: 'Health Library', bn: 'স্বাস্থ্য লাইব্রেরি' })}
        title={t({ en: 'Health Articles', bn: 'স্বাস্থ্য বিষয়ক নিবন্ধ' })}
        subtitle={t({
          en: 'Doctor-reviewed guidance on prevention, symptoms, treatment and everyday wellbeing.',
          bn: 'প্রতিরোধ, উপসর্গ, চিকিৎসা ও দৈনন্দিন সুস্থতা নিয়ে চিকিৎসক-পর্যালোচিত পরামর্শ।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <ChipBtn active={activeCat === 'ALL'} onClick={() => setActiveCat('ALL')} label={t({ en: 'All', bn: 'সব' })} />
              {categories.map((c) => (
                <ChipBtn
                  key={c.en}
                  active={activeCat === c.en}
                  onClick={() => setActiveCat(c.en)}
                  label={lang === 'bn' ? c.bn : c.en}
                />
              ))}
            </div>
            {!loading && !error && articles.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {t({
                  en: `Showing ${filtered.length} of ${articles.length} articles`,
                  bn: `${articles.length}টি নিবন্ধের মধ্যে ${filtered.length}টি দেখানো হচ্ছে`,
                })}
              </p>
            )}
          </motion.div>

          {loading ? (
            <div className="mt-8">
              <CardSkeletonGrid count={6} height="h-72" />
            </div>
          ) : error ? (
            <div className="mt-8">
              <EmptyState
                icon={<AlertTriangle className="w-10 h-10" />}
                title={t({ en: 'Could not load articles', bn: 'নিবন্ধ লোড করা যায়নি' })}
                message={error}
                action={
                  <Button variant="outline" onClick={refresh}>
                    {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
                  </Button>
                }
              />
            </div>
          ) : articles.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={<BookOpen className="w-10 h-10" />}
                title={t({ en: 'No articles yet', bn: 'এখনও কোনো নিবন্ধ নেই' })}
                message={t({
                  en: 'Our health desk is preparing new stories. Please check back soon.',
                  bn: 'আমাদের হেলথ ডেস্ক নতুন নিবন্ধ প্রস্তুত করছে। শীঘ্রই আবার দেখুন।',
                })}
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={<BookOpen className="w-10 h-10" />}
                title={t({ en: 'No articles in this category', bn: 'এই বিভাগে কোনো নিবন্ধ নেই' })}
                message={t({
                  en: 'Try another category or browse the full library.',
                  bn: 'অন্য কোনো বিভাগ দেখুন অথবা সম্পূর্ণ লাইব্রেরি ঘুরে আসুন।',
                })}
                action={
                  <Button variant="outline" onClick={() => setActiveCat('ALL')}>
                    {t({ en: 'View all articles', bn: 'সব নিবন্ধ দেখুন' })}
                  </Button>
                }
              />
            </div>
          ) : (
            <div key={activeCat} className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((article, i) => (
                <ArticleCard key={article.id} article={article} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA band */}
      <section className="relative overflow-hidden bg-primary">
        <img src={IMG.ctaBand} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-10" />
        <motion.div
          {...fadeUp}
          className="relative container-x py-14 md:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
        >
          <div className="max-w-xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
              {t({ en: 'Questions about your health?', bn: 'আপনার স্বাস্থ্য নিয়ে প্রশ্ন আছে?' })}
            </h2>
            <p className="mt-2 text-[15px] text-white/70 leading-relaxed">
              {t({
                en: 'Book a consultation with the right specialist — same-day slots are often available.',
                bn: 'সঠিক বিশেষজ্ঞের পরামর্শের জন্য আজই বুক করুন — সেম-ডে স্লট প্রায়ই খালি থাকে।',
              })}
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0 bg-accent text-accent-foreground hover:bg-accent/90 border-0">
            <A href="/appointment">{t({ en: 'Book a consultation', bn: 'পরামর্শ বুক করুন' })}</A>
          </Button>
        </motion.div>
      </section>
    </div>
  )
}
