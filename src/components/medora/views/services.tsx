'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarPlus, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { A } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { IMG } from '@/lib/images'
import { PageHero, SectionHeading, MedIcon, Loader, EmptyState } from '@/components/medora/ui'
import type { HealthcareService } from '@/lib/types'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

const CATEGORIES = ['ALL', 'GENERAL', 'DIAGNOSTIC', 'EMERGENCY'] as const
type Category = (typeof CATEGORIES)[number]

const CATEGORY_LABELS: Record<Category, { en: string; bn: string }> = {
  ALL: { en: 'All Services', bn: 'সব সেবা' },
  GENERAL: { en: 'General Care', bn: 'সাধারণ সেবা' },
  DIAGNOSTIC: { en: 'Diagnostics', bn: 'ডায়াগনস্টিক' },
  EMERGENCY: { en: 'Emergency', bn: 'ইমার্জেন্সি' },
}

export function ServiceCard({ service, index = 0 }: { service: HealthcareService; index?: number }) {
  const { t } = useLanguage()
  return (
    <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: (index % 4) * 0.06 }} className="h-full">
      <Card className="card-lift overflow-hidden h-full p-0 gap-0 group">
        {service.image ? (
          <div className="relative img-zoom aspect-[16/9] bg-muted">
            <Image src={service.image} alt={t({ en: service.titleEn, bn: service.titleBn })} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
          </div>
        ) : null}
        <CardContent className="p-5 flex flex-col flex-1">
          <div className="flex items-start gap-3.5">
            <span className="shrink-0 h-11 w-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
              <MedIcon name={service.icon} className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-semibold text-[16px] leading-snug group-hover:text-accent transition-colors">
                {t({ en: service.titleEn, bn: service.titleBn })}
              </h3>
              <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {t(CATEGORY_LABELS[service.category as Category] || CATEGORY_LABELS.GENERAL)}
              </span>
            </div>
          </div>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
            {t({ en: service.descEn, bn: service.descBn })}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default function ServicesView() {
  const { t } = useLanguage()
  const [cat, setCat] = React.useState<Category>('ALL')
  const { data: services, loading, error } = useApiData<HealthcareService[]>('/api/services')

  const list = (services || []).filter((s) => s.isActive !== false && (cat === 'ALL' || s.category === cat))

  return (
    <div>
      <PageHero
        image={IMG.servicesHero}
        badge={t({ en: 'MEDORA Services', bn: 'মেডোরা সেবাসমূহ' })}
        title={t({ en: 'Medical Services', bn: 'মেডিকেল সেবা' })}
        subtitle={t({
          en: 'From routine consultations to advanced surgery — 40+ specialties across general care, diagnostics and emergency medicine.',
          bn: 'সাধারণ পরামর্শ থেকে অত্যাধুনিক সার্জারি — সাধারণ সেবা, ডায়াগনস্টিক ও ইমার্জেন্সি মেডিসিন জুড়ে ৪০+ বিশেষত্ব।',
        })}
      />

      <section className="py-14 md:py-20">
        <div className="container-x">
          <motion.div {...fadeUp}>
            <SectionHeading
              eyebrow={t({ en: 'Full Catalogue', bn: 'সম্পূর্ণ তালিকা' })}
              title={t({ en: 'Everything your health may need', bn: 'আপনার স্বাস্থ্যের যা-যা প্রয়োজন হতে পারে' })}
              subtitle={t({
                en: 'Browse the full clinical catalogue. Use the filters to jump straight to diagnostics or round-the-clock emergency services.',
                bn: 'সম্পূর্ণ ক্লিনিক্যাল সেবাতালিকা দেখুন। ফিল্টার ব্যবহার করে সরাসরি ডায়াগনস্টিক বা ২৪ ঘণ্টার ইমার্জেন্সি সেবায় যান।',
              })}
            />
          </motion.div>

          {/* Filter chips */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`rounded-full px-5 py-2 text-sm font-medium border transition-colors ${
                  cat === c
                    ? 'bg-primary text-primary-foreground border-primary shadow'
                    : 'bg-card text-foreground/80 border-border hover:border-accent hover:text-accent'
                }`}
              >
                {t(CATEGORY_LABELS[c])}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="mt-8">
            {loading ? (
              <Loader label={t({ en: 'Loading services…', bn: 'সেবাসমূহ লোড হচ্ছে…' })} />
            ) : error ? (
              <EmptyState
                icon={<ArrowRight className="w-8 h-8" />}
                title={t({ en: 'Could not load services', bn: 'সেবাসমূহ লোড করা যায়নি' })}
                message={error}
              />
            ) : list.length === 0 ? (
              <EmptyState
                title={t({ en: 'No services in this category yet', bn: 'এই ক্যাটাগরিতে এখনো কোনো সেবা নেই' })}
                message={t({ en: 'Please check back soon or try another filter.', bn: 'শীঘ্রই আবার দেখুন অথবা অন্য ফিল্টার ব্যবহার করুন।' })}
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {list.map((s, i) => (
                  <ServiceCard key={s.id} service={s} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <Image src={IMG.ctaBand} alt="" fill sizes="100vw" className="object-cover" aria-hidden="true" />
        <div className="absolute inset-0 bg-[#0b2545]/85" />
        <div className="relative container-x text-center">
          <motion.h2 {...fadeUp} className="font-display text-3xl sm:text-4xl font-bold text-white max-w-2xl mx-auto leading-tight">
            {t({ en: 'Not sure which service you need?', bn: 'কোন সেবা প্রয়োজন তা নিশ্চিত নন?' })}
          </motion.h2>
          <motion.p {...fadeUp} className="mt-3 text-white/70 max-w-xl mx-auto">
            {t({ en: 'Our care coordinators will point you to the right specialist in minutes.', bn: 'আমাদের কেয়ার কোঅর্ডিনেটররা কয়েক মিনিটেই সঠিক বিশেষজ্ঞের কাছে পৌঁছে দেবেন।' })}
          </motion.p>
          <motion.div {...fadeUp} className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="gap-2">
              <A href="/appointment"><CalendarPlus className="w-5 h-5" />{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}</A>
            </Button>
            <Button asChild size="lg" variant="outline" className="gap-2 border-white/30 text-white hover:bg-white/10 hover:text-white">
              <A href="/contact"><Phone className="w-5 h-5" />{t({ en: 'Talk to Us', bn: 'আমাদের সাথে কথা বলুন' })}</A>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
