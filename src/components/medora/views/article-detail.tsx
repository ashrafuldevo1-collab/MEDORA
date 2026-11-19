'use client'

import React, { useMemo, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowLeft, CalendarDays, Check, Clock3, FileQuestion, Link2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState, Loader, RenderParagraphs, SectionHeading } from '@/components/medora/ui'
import { ArticleCard } from '@/components/medora/cards'
import { useLanguage, formatDate } from '@/lib/i18n'
import { A, useRoute } from '@/lib/router'
import { useApiData } from '@/lib/api-client'
import { toast } from 'sonner'
import type { MedicalArticle } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

interface ArticlePayload {
  article: MedicalArticle
  related: MedicalArticle[]
}

function authorInitials(name: string): string {
  const parts = (name || '').split(/\s+/).filter(Boolean)
  const initials = parts.map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  return initials || 'MD'
}

export default function ArticleDetailView() {
  const { t, lang } = useLanguage()
  const { path } = useRoute()
  const [copied, setCopied] = useState(false)

  const slug = useMemo(() => {
    const base = path.split('?')[0]
    const raw = base.split('/')[2] || ''
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  }, [path])

  const url = useMemo(() => (slug ? `/api/articles/${encodeURIComponent(slug)}` : null), [slug])
  const { data, loading, error } = useApiData<ArticlePayload>(url)

  const article = data?.article ?? null

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success(t({ en: 'Link copied to clipboard', bn: 'লিংক কপি হয়েছে' }))
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(t({ en: 'Could not copy the link', bn: 'লিংক কপি করা যায়নি' }))
    }
  }

  if (!slug || (!loading && (error || !article))) {
    return (
      <div className="container-x py-24">
        <EmptyState
          icon={<FileQuestion className="w-10 h-10" />}
          title={t({ en: 'Article not found', bn: 'নিবন্ধটি পাওয়া যায়নি' })}
          message={
            error ||
            t({
              en: 'It may have been unpublished, or the link is incorrect.',
              bn: 'নিবন্ধটি সরিয়ে ফেলা হয়েছে অথবা লিংকটি ভুল হতে পারে।',
            })
          }
          action={
            <Button asChild variant="outline" className="gap-2">
              <A href="/articles">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                {t({ en: 'Back to all articles', bn: 'সব নিবন্ধে ফিরে যান' })}
              </A>
            </Button>
          }
        />
      </div>
    )
  }

  if (loading || !article) {
    return <Loader label={t({ en: 'Loading article...', bn: 'নিবন্ধ লোড হচ্ছে...' })} />
  }

  const related = (data?.related ?? []).slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[320px] md:h-[420px] overflow-hidden">
        <Image
          src={article.image}
          alt={t({ en: article.titleEn, bn: article.titleBn })}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2545]/95 via-[#0b2545]/55 to-[#0b2545]/25" />
        <div className="relative h-full container-x flex flex-col justify-end pb-8 md:pb-10">
          <Badge className="w-fit bg-accent/95 text-accent-foreground border-0 hover:bg-accent/95">
            {t({ en: article.categoryEn, bn: article.categoryBn })}
          </Badge>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight max-w-3xl">
            {t({ en: article.titleEn, bn: article.titleBn })}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/80">
            <span className="inline-flex items-center gap-2">
              <span
                className="h-9 w-9 rounded-full bg-accent text-accent-foreground text-xs font-semibold flex items-center justify-center"
                aria-hidden="true"
              >
                {authorInitials(article.author)}
              </span>
              <span className="font-medium text-white">{article.author}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-accent" aria-hidden="true" />
              {formatDate(article.publishedAt, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="w-4 h-4 text-accent" aria-hidden="true" />
              {article.readMinutes} {t({ en: 'min read', bn: 'মিনিট পড়া' })}
            </span>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="py-12 md:py-16">
        <div className="container-x">
          <motion.div {...fadeUp} className="max-w-3xl mx-auto">
            <RenderParagraphs
              text={lang === 'bn' ? article.contentBn : article.contentEn}
              className="text-[15px] md:text-base text-foreground/85"
            />
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <span className="text-sm font-medium">{t({ en: 'Share this article', bn: 'এই নিবন্ধটি শেয়ার করুন' })}</span>
              <Button variant="outline" size="sm" onClick={copyLink} className="gap-2">
                {copied ? (
                  <Check className="w-4 h-4 text-accent" aria-hidden="true" />
                ) : (
                  <Link2 className="w-4 h-4" aria-hidden="true" />
                )}
                {copied ? t({ en: 'Copied', bn: 'কপি হয়েছে' }) : t({ en: 'Copy link', bn: 'লিংক কপি করুন' })}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-14 md:py-20 bg-muted/30 border-t border-border/60">
          <div className="container-x">
            <motion.div {...fadeUp}>
              <SectionHeading
                eyebrow={t({ en: 'Keep exploring', bn: 'আরও পড়ুন' })}
                title={t({ en: 'Related reading', bn: 'সম্পর্কিত নিবন্ধ' })}
                subtitle={t({
                  en: 'More doctor-reviewed stories from the MEDORA health library.',
                  bn: 'মেডোরা হেলথ লাইব্রেরির আরও কিছু চিকিৎসক-পর্যালোচিত নিবন্ধ।',
                })}
              />
            </motion.div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => (
                <ArticleCard key={r.id} article={r} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
