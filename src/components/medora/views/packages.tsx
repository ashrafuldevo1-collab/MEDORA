'use client'

import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ClipboardPlus, FileCheck, Info, ShieldCheck, Stethoscope, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardSkeletonGrid, EmptyState, PageHero, SectionHeading } from '@/components/medora/ui'
import { PackageCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { A } from '@/lib/router'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import type { Bilingual, HealthPackage } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const WHY_SCREENING: { icon: LucideIcon; title: Bilingual; body: Bilingual }[] = [
  {
    icon: ShieldCheck,
    title: { en: 'Early detection', bn: 'দ্রুত রোগ নির্ণয়' },
    body: {
      en: 'Most chronic conditions announce themselves late. Annual screening panels flag changes while they are still easiest to treat.',
      bn: 'বেশিরভাগ দীর্ঘমেয়াদি রোগ দেরিতে লক্ষণ দেখায়। বার্ষিক স্ক্রিনিং সহজে চিকিৎসাযোগ্য অবস্থায়ই শরীরের পরিবর্তন ধরে ফেলে।',
    },
  },
  {
    icon: FileCheck,
    title: { en: 'Same-day reports', bn: 'একই দিনে রিপোর্ট' },
    body: {
      en: 'Bloodwork, imaging and ECG results are compiled into one report and explained before you leave the campus.',
      bn: 'রক্ত পরীক্ষা, ইমেজিং ও ইসিজির ফলাফল একটি রিপোর্টে একত্র করে ক্যাম্পাস ছাড়ার আগেই ব্যাখ্যা করা হয়।',
    },
  },
  {
    icon: Stethoscope,
    title: { en: 'Specialist review', bn: 'বিশেষজ্ঞের পর্যালোচনা' },
    body: {
      en: 'Every package closes with a physician consultation, so any abnormal value turns into a clear, personal action plan.',
      bn: 'প্রতিটি প্যাকেজ শেষ হয় চিকিৎসকের পরামর্শ দিয়ে — যেন অস্বাভাবিক মান স্পষ্ট ও ব্যক্তিগত পরিকল্পনায় রূপ নেয়।',
    },
  },
]

export default function PackagesView() {
  const { t } = useLanguage()
  const { data, loading, error, refresh } = useApiData<HealthPackage[]>('/api/packages')
  const packages = useMemo(() => data ?? [], [data])

  return (
    <div>
      <PageHero
        image={IMG.packagesHero}
        badge={t({ en: 'Health Checkups', bn: 'হেলথ চেকআপ' })}
        title={t({ en: 'Health Packages', bn: 'হেলথ প্যাকেজ' })}
        subtitle={t({
          en: 'Preventive screening bundles that catch risks early — one visit, one price, same-day results.',
          bn: 'প্রতিরোধমূলক স্ক্রিনিং প্যাকেজ — এক ভিজিটে, এক মূল্যে দ্রুত রিপোর্টে ঝুঁকি ধরে ফেলুন।',
        })}
      />

      {/* Packages grid */}
      <section className="py-14 md:py-20">
        <div className="container-x">
          {loading ? (
            <CardSkeletonGrid count={6} height="h-80" />
          ) : error ? (
            <EmptyState
              icon={<AlertTriangle className="w-10 h-10" />}
              title={t({ en: 'Could not load packages', bn: 'প্যাকেজ লোড করা যায়নি' })}
              message={error}
              action={
                <Button variant="outline" onClick={refresh}>
                  {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
                </Button>
              }
            />
          ) : packages.length === 0 ? (
            <EmptyState
              icon={<ClipboardPlus className="w-10 h-10" />}
              title={t({ en: 'No packages available right now', bn: 'এই মুহূর্তে কোনো প্যাকেজ নেই' })}
              message={t({
                en: 'New checkup packages are being prepared. Please check back soon.',
                bn: 'নতুন চেকআপ প্যাকেজ প্রস্তুত হচ্ছে। শীঘ্রই আবার দেখুন।',
              })}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, i) => (
                <PackageCard key={pkg.id} pkg={pkg} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why annual screening matters */}
      <section className="py-14 md:py-20 bg-muted/30 border-y border-border/60">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              center
              eyebrow={t({ en: 'Prevention first', bn: 'প্রথমেই প্রতিরোধ' })}
              title={t({ en: 'Why annual screening matters', bn: 'বার্ষিক স্ক্রিনিং কেন জরুরি' })}
              subtitle={t({
                en: 'A once-a-year checkup is the simplest habit with the biggest payoff for long-term health.',
                bn: 'বছরে একবার চেকআপ করানো দীর্ঘমেয়াদি সুস্থতার জন্য সবচেয়ে সহজ ও কার্যকর অভ্যাস।',
              })}
            />
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {WHY_SCREENING.map((w, i) => {
              const Icon = w.icon
              return (
                <motion.div key={w.title.en} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                  <Card className="h-full p-6">
                    <span className="h-11 w-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-semibold">{t(w.title)}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t(w.body)}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          <motion.div {...fadeUp} className="mt-10 rounded-xl border bg-card p-5 flex items-start gap-3">
            <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t({
                en: 'All packages are priced per person and include physician interpretation of results. Compare the inclusions on each card, or ask our front desk to match a package to your age and risk profile — any package can be added to a regular consultation visit.',
                bn: 'সব প্যাকেজের মূল্য প্রতি জনের জন্য এবং ফলাফলের চিকিৎসক-ব্যাখ্যা অন্তর্ভুক্ত। প্রতিটি কার্ডের অন্তর্ভুক্তিসমূহ তুলনা করুন, অথবা আপনার বয়স ও ঝুঁকির প্রোফাইল অনুযায়ী প্যাকেজ বেছে নিতে আমাদের ফ্রন্ট ডেস্কে জানুন — যেকোনো প্যাকেজ সাধারণ পরামর্শ ভিজিটের সাথে যোগ করা যায়।',
              })}
            </p>
          </motion.div>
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
              {t({ en: 'Include a checkup in your visit', bn: 'আপনার ভিজিটে একটি চেকআপ যোগ করুন' })}
            </h2>
            <p className="mt-2 text-[15px] text-white/70 leading-relaxed">
              {t({
                en: 'Book any consultation and add a health package at the front desk — results are explained the same day.',
                bn: 'যেকোনো পরামর্শ বুক করে ফ্রন্ট ডেস্কেই হেলথ প্যাকেজ যোগ করতে পারবেন — রিপোর্টের ব্যাখ্যা মিলবে একই দিনেই।',
              })}
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0 bg-accent text-accent-foreground hover:bg-accent/90 border-0">
            <A href="/appointment">{t({ en: 'Book any consultation', bn: 'যেকোনো পরামর্শ বুক করুন' })}</A>
          </Button>
        </motion.div>
      </section>
    </div>
  )
}
