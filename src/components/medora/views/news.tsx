'use client'

import React, { useMemo } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { AlertTriangle, CalendarDays, Mail, Newspaper } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CardSkeletonGrid, EmptyState, PageHero, SectionHeading } from '@/components/medora/ui'
import { ArticleCard } from '@/components/medora/cards'
import { useLanguage, formatDate } from '@/lib/i18n'
import { A } from '@/lib/router'
import { qs, useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import type { Bilingual, MedicalArticle, SiteSettings } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const ANNOUNCEMENTS: { title: Bilingual; body: Bilingual; date: string; image: string }[] = [
  {
    title: { en: 'MEDORA commissions 3-Tesla MRI suite', bn: 'মেডোরায় চালু হলো ৩-টেসলা এমআরআই স্যুট' },
    body: {
      en: 'The new 3-Tesla MRI suite in our Diagnostics Wing delivers sharper neuro and cardiac imaging with scan times cut by nearly half. Every study is reviewed the same day by sub-specialist radiologists.',
      bn: 'ডায়াগনস্টিক উইং-এ চালু হওয়া নতুন ৩-টেসলা এমআরআই স্যুট প্রায় অর্ধেক সময়ে আরও তীক্ষ্ণ নিউরো ও কার্ডিয়াক ইমেজিং দিচ্ছে। প্রতিটি রিপোর্ট একই দিনে সাব-স্পেশালিস্ট রেডিওলজিস্ট পর্যালোচনা করেন।',
    },
    date: '2025-01-14',
    image: IMG.diagnosticsMri,
  },
  {
    title: { en: 'New internationally certified cardiac cath lab opens', bn: 'আন্তর্জাতিক স্বীকৃতিসহ নতুন কার্ডিয়াক ক্যাথ ল্যাব উদ্বোধন' },
    body: {
      en: 'Our second cardiac catheterisation laboratory opens with international accreditation for primary angioplasty and structural heart procedures. A dedicated 24/7 interventional team now covers every acute cardiac emergency.',
      bn: 'প্রাইমারি অ্যানজিওপ্লাস্টি ও স্ট্রাকচারাল হার্ট প্রসিডিওরের জন্য আন্তর্জাতিক স্বীকৃতি নিয়ে আমাদের দ্বিতীয় কার্ডিয়াক ক্যাথ ল্যাব চালু হয়েছে। নিবেদিত ২৪/৭ ইন্টারভেনশনাল টিম এখন প্রতিটি অ্যাকিউট কার্ডিয়াক ইমার্জেন্সি মোকাবিলা করছে।',
    },
    date: '2025-02-02',
    image: IMG.surgery2,
  },
  {
    title: { en: 'MEDORA launches bilingual patient portal', bn: 'মেডোরায় চালু হলো দ্বিভাষিক পেশেন্ট পোর্টাল' },
    body: {
      en: 'Patients can now book, reschedule and track appointments, download reports and message their care team in English or Bangla from one secure portal. It runs in any phone browser with no app install required.',
      bn: 'এখন একটি সুরক্ষিত পোর্টাল থেকেই রোগীরা ইংরেজি বা বাংলায় অ্যাপয়েন্টমেন্ট বুক, রিশিডিউল ও ট্র্যাক করতে, রিপোর্ট ডাউনলোড করতে এবং কেয়ার টিমকে মেসেজ করতে পারবেন। যেকোনো ফোনের ব্রাউজারেই চলে — অ্যাপ ইনস্টলের প্রয়োজন নেই।',
    },
    date: '2025-02-20',
    image: IMG.team2,
  },
]

export default function NewsView() {
  const { t, lang } = useLanguage()
  const { data: articles, loading, error, refresh } = useApiData<MedicalArticle[]>(`/api/articles${qs({ limit: 3 })}`)
  const { data: settings } = useApiData<SiteSettings>('/api/settings')
  const pressEmail = settings?.contactEmail || 'care@medora.health'
  const list = useMemo(() => articles ?? [], [articles])

  return (
    <div>
      <PageHero
        image={IMG.newsHero}
        badge={t({ en: 'Newsroom', bn: 'নিউজরুম' })}
        title={t({ en: 'MEDORA News & Updates', bn: 'মেডোরা সংবাদ ও হালনাগাদ' })}
        subtitle={t({
          en: 'Announcements, milestones and health stories from across the MEDORA campus.',
          bn: 'মেডোরা ক্যাম্পাস জুড়ে ঘোষণা, অর্জন এবং স্বাস্থ্য বিষয়ক গল্প।',
        })}
      />

      {/* Featured announcements */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Announcements', bn: 'ঘোষণা' })}
              title={t({ en: 'Featured announcements', bn: 'গুরুত্বপূর্ণ ঘোষণা' })}
              subtitle={t({
                en: 'What is new at MEDORA — technology, facilities and services built around our patients.',
                bn: 'মেডোরায় কী নতুন — রোগীদের চাহিদা ঘিরে গড়ে ওঠা প্রযুক্তি, সুযোগ-সুবিধা ও সেবা।',
              })}
            />
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ANNOUNCEMENTS.map((a, i) => (
              <motion.article
                key={a.title.en}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="h-full"
              >
                <Card className="card-lift overflow-hidden h-full p-0 gap-0 flex flex-col">
                  <div className="relative img-zoom aspect-[16/9] bg-muted">
                    <Image src={a.image} alt={t(a.title)} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                    <Badge className="absolute top-3 left-3 bg-accent/95 text-accent-foreground border-0 hover:bg-accent/95">
                      {t({ en: 'Announcement', bn: 'ঘোষণা' })}
                    </Badge>
                  </div>
                  <CardContent className="p-5 flex flex-col flex-1">
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      {formatDate(a.date, lang)}
                    </p>
                    <h3 className="mt-2 font-display font-semibold text-lg leading-snug">{t(a.title)}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t(a.body)}</p>
                  </CardContent>
                </Card>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* From our health desk */}
      <section className="py-14 md:py-20 bg-muted/30 border-y border-border/60">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Health Library', bn: 'স্বাস্থ্য লাইব্রেরি' })}
              title={t({ en: 'From our health desk', bn: 'আমাদের হেলথ ডেস্ক থেকে' })}
              subtitle={t({
                en: 'Doctor-reviewed articles on prevention, symptoms and everyday wellbeing.',
                bn: 'প্রতিরোধ, উপসর্গ ও দৈনন্দিন সুস্থতা নিয়ে চিকিৎসক-পর্যালোচিত নিবন্ধ।',
              })}
            />
          </motion.div>

          {loading ? (
            <div className="mt-10">
              <CardSkeletonGrid count={3} height="h-72" />
            </div>
          ) : error ? (
            <div className="mt-10">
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
          ) : list.length === 0 ? (
            <div className="mt-10">
              <EmptyState
                icon={<Newspaper className="w-10 h-10" />}
                title={t({ en: 'No articles yet', bn: 'এখনও কোনো নিবন্ধ নেই' })}
                message={t({
                  en: 'Our health desk is preparing new stories. Please check back soon.',
                  bn: 'আমাদের হেলথ ডেস্ক নতুন নিবন্ধ প্রস্তুত করছে। শীঘ্রই আবার দেখুন।',
                })}
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((article, i) => (
                <ArticleCard key={article.id} article={article} index={i} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <Button asChild variant="outline" className="gap-2">
              <A href="/articles">{t({ en: 'Browse all health articles', bn: 'সব স্বাস্থ্য নিবন্ধ দেখুন' })}</A>
            </Button>
          </div>
        </div>
      </section>

      {/* Press contact strip */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div
            {...fadeUp}
            className="rounded-2xl border bg-card p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 md:justify-between"
          >
            <div className="flex items-start gap-4">
              <span className="h-12 w-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display font-semibold text-xl">
                  {t({ en: 'Media & press enquiries', bn: 'মিডিয়া ও প্রেস যোগাযোগ' })}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed max-w-lg">
                  {t({
                    en: 'For interviews, fact-checking and press kits, write to our communications desk. We usually respond within one business day.',
                    bn: 'সাক্ষাৎকার, তথ্য যাচাই কিংবা প্রেস কিটের জন্য আমাদের কমিউনিকেশন ডেস্কে লিখুন — আমরা সাধারণত এক কর্মদিবসের মধ্যেই উত্তর দিই।',
                  })}
                </p>
                <a href={`mailto:${pressEmail}`} className="mt-2 inline-block text-sm font-medium text-accent hover:underline">
                  {pressEmail}
                </a>
              </div>
            </div>
            <Button asChild className="shrink-0 gap-2">
              <A href="/contact">{t({ en: 'Contact the team', bn: 'টিমের সাথে যোগাযোগ করুন' })}</A>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
