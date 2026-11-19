'use client'

import React, { useMemo } from 'react'
import Image from 'next/image'
import {
  ArrowLeft, Briefcase, CalendarPlus, Clock3, GraduationCap, Languages, MapPin, SearchX, Wallet,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState, Loader, RenderParagraphs, SectionHeading, Stars } from '@/components/medora/ui'
import { DoctorCard } from '@/components/medora/cards'
import { useLanguage, formatCurrency, formatTime12, DAY_NAMES } from '@/lib/i18n'
import { useApiData, qs } from '@/lib/api-client'
import { A, useRoute } from '@/lib/router'
import type { Doctor } from '@/lib/types'

function MetaRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <span className="mt-0.5 shrink-0 text-accent">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.14em] text-primary-foreground/55">{label}</p>
        <p className="text-sm text-primary-foreground/90 leading-relaxed break-words">{children}</p>
      </div>
    </div>
  )
}

export default function DoctorDetailView() {
  const { t, lang } = useLanguage()
  const { path } = useRoute()

  const slug = useMemo(() => {
    const clean = path.split('?')[0]
    return clean.split('/')[2] || ''
  }, [path])

  const doctorUrl = useMemo(() => (slug ? `/api/doctors/${encodeURIComponent(slug)}` : null), [slug])
  const { data: doctor, loading, error } = useApiData<Doctor>(doctorUrl)

  const deptSlug = doctor?.department?.slug
  const relatedUrl = useMemo(
    () => (deptSlug ? `/api/doctors${qs({ department: deptSlug })}` : null),
    [deptSlug]
  )
  const { data: relatedData } = useApiData<Doctor[]>(relatedUrl)
  const similar = (relatedData ?? []).filter((d) => d.id !== doctor?.id && d.slug !== slug).slice(0, 4)

  if (loading) {
    return <Loader label={t({ en: 'Loading doctor profile...', bn: 'ডাক্তারের প্রোফাইল লোড হচ্ছে...' })} />
  }

  if (error || !doctor) {
    return (
      <section className="container-x py-20">
        <EmptyState
          icon={<SearchX className="w-10 h-10" />}
          title={t({ en: 'Doctor not found', bn: 'ডাক্তার খুঁজে পাওয়া যায়নি' })}
          message={t({ en: 'This profile may have been removed or the link is incorrect.', bn: 'এই প্রোফাইলটি সরানো হয়েছে অথবা লিংকটি সঠিক নয়।' })}
          action={
            <Button asChild variant="outline" className="gap-2">
              <A href="/doctors">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                {t({ en: 'Back to Doctors', bn: 'ডাক্তারদের তালিকায় ফিরুন' })}
              </A>
            </Button>
          }
        />
      </section>
    )
  }

  const name = t({ en: doctor.nameEn, bn: doctor.nameBn })
  const qualifications = (lang === 'bn' ? doctor.qualificationsBn : doctor.qualificationsEn) ?? []
  const scheduleRows = (doctor.schedules ?? []).filter((s) => Array.isArray(s.slots) && s.slots.length > 0)
  const languages = (doctor.languages ?? []).join(', ')
  const bioText =
    t({ en: doctor.bioEn, bn: doctor.bioBn }) ||
    t({ en: doctor.designationEn, bn: doctor.designationBn })

  return (
    <div>
      {/* Custom header */}
      <section className="bg-primary text-primary-foreground overflow-hidden">
        <div className="container-x py-10 md:py-14">
          <div className="grid md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-7 md:gap-10 items-start">
            <div className="relative rounded-2xl overflow-hidden img-zoom aspect-[4/4.2] bg-primary-foreground/10 shadow-2xl w-full max-w-[380px] mx-auto md:mx-0">
              <Image
                src={doctor.photo}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 340px"
                className="object-cover object-top"
              />
            </div>

            <div className="min-w-0">
              <Badge className="bg-accent text-accent-foreground border-0 hover:bg-accent">
                {t({ en: doctor.specialtyEn, bn: doctor.specialtyBn })}
              </Badge>
              <h1 className="font-display text-3xl sm:text-4xl font-bold mt-3 leading-tight">{name}</h1>
              <p className="mt-1.5 text-[15px] text-primary-foreground/70">
                {t({ en: doctor.designationEn, bn: doctor.designationBn })}
              </p>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <Stars rating={doctor.rating} />
                <span className="font-semibold">{doctor.rating.toFixed(1)}</span>
                <span className="text-primary-foreground/60">
                  ({doctor.reviewCount} {t({ en: 'reviews', bn: 'রিভিউ' })})
                </span>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-4">
                <MetaRow icon={<GraduationCap className="w-5 h-5" />} label={t({ en: 'Qualifications', bn: 'শিক্ষাগত যোগ্যতা' })}>
                  {qualifications.length > 0 ? qualifications.join(' · ') : '—'}
                </MetaRow>
                <MetaRow icon={<Briefcase className="w-5 h-5" />} label={t({ en: 'Experience', bn: 'অভিজ্ঞতা' })}>
                  {doctor.experienceYears}+ {t({ en: 'years', bn: 'বছর' })}
                </MetaRow>
                <MetaRow icon={<Languages className="w-5 h-5" />} label={t({ en: 'Languages', bn: 'ভাষা' })}>
                  {languages || '—'}
                </MetaRow>
                <MetaRow icon={<MapPin className="w-5 h-5" />} label={t({ en: 'Location', bn: 'অবস্থান' })}>
                  {t({ en: doctor.locationEn, bn: doctor.locationBn }) || '—'}
                </MetaRow>
                <MetaRow icon={<Wallet className="w-5 h-5" />} label={t({ en: 'Consultation Fee', bn: 'পরামর্শ ফি' })}>
                  {formatCurrency(doctor.consultationFee, lang)}
                </MetaRow>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                  <A href={`/appointment?doctor=${doctor.slug}`}>
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    {t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}
                  </A>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white gap-2"
                >
                  <A href="/doctors">
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    {t({ en: 'Back to Doctors', bn: 'ডাক্তারদের তালিকায় ফিরুন' })}
                  </A>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="container-x py-12 md:py-16">
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {/* About */}
            <Card>
              <CardContent className="p-6 sm:p-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  {t({ en: `About ${doctor.nameEn}`, bn: `${doctor.nameBn} সম্পর্কে` })}
                </h2>
                <div className="mt-4">
                  <RenderParagraphs text={bioText} />
                </div>
              </CardContent>
            </Card>

            {/* Weekly availability */}
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold">
                    {t({ en: 'Weekly Availability', bn: 'সাপ্তাহিক সময়সূচি' })}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent bg-accent/10 rounded-full px-2.5 py-1">
                    <Clock3 className="w-3 h-3" aria-hidden="true" />
                    {t({ en: 'Slots update in real time', bn: 'স্লট রিয়েল-টাইমে আপডেট হয়' })}
                  </span>
                </div>

                <div className="mt-4">
                  {scheduleRows.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4">
                      {t({ en: 'The weekly schedule will be published soon.', bn: 'সাপ্তাহিক সময়সূচি শীঘ্রই প্রকাশ করা হবে।' })}
                    </p>
                  ) : (
                    scheduleRows.map((s) => (
                      <div
                        key={s.day}
                        className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 border-b border-border last:border-0"
                      >
                        <span className="w-24 sm:w-28 shrink-0 text-sm font-medium">
                          {DAY_NAMES[lang][s.day] ?? ''}
                        </span>
                        <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                          {s.slots.map((slot) => (
                            <span
                              key={slot}
                              className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground"
                            >
                              {formatTime12(slot)}
                            </span>
                          ))}
                        </div>
                        {!s.isAvailable && (
                          <span className="text-[11px] uppercase tracking-wide text-muted-foreground border border-border rounded-full px-2 py-0.5">
                            {t({ en: 'Closed', bn: 'বন্ধ' })}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sticky booking summary */}
          <div className="lg:sticky lg:top-[120px] min-w-0">
            <Card className="border-accent/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Image
                    src={doctor.photo}
                    alt={name}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug truncate">{name}</p>
                    {doctor.department && (
                      <A
                        href={`/departments/${doctor.department.slug}`}
                        className="text-xs text-accent hover:underline mt-0.5 inline-block max-w-full truncate"
                      >
                        {t({ en: doctor.department.nameEn, bn: doctor.department.nameBn })}
                      </A>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t({ en: 'Consultation Fee', bn: 'পরামর্শ ফি' })}
                    </p>
                    <p className="text-2xl font-bold">{formatCurrency(doctor.consultationFee, lang)}</p>
                  </div>
                  <span className="text-xs text-muted-foreground pb-1">
                    {t({ en: 'per visit', bn: 'প্রতি ভিজিটে' })}
                  </span>
                </div>

                <Button asChild className="mt-5 w-full bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                  <A href={`/appointment?doctor=${doctor.slug}`}>
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    {t({ en: 'Book Now', bn: 'এখনই বুক করুন' })}
                  </A>
                </Button>
                <p className="mt-3 text-xs text-muted-foreground text-center leading-relaxed">
                  {t({
                    en: 'No registration needed — get an instant reference number.',
                    bn: 'রেজিস্ট্রেশনের প্রয়োজন নেই — তাৎক্ষণিক রেফারেন্স নম্বর পান।',
                  })}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related doctors */}
        {similar.length > 0 && (
          <div className="mt-14 md:mt-16">
            <SectionHeading
              eyebrow={t({ en: 'You may also like', bn: 'আরও দেখুন' })}
              title={t({ en: 'Similar Specialists', bn: 'অনুরূপ বিশেষজ্ঞরা' })}
              subtitle={t({
                en: 'Other experienced doctors from the same department.',
                bn: 'একই বিভাগের অভিজ্ঞ অন্যান্য ডাক্তারগণ।',
              })}
            />
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {similar.map((d, i) => (
                <DoctorCard key={d.id} doctor={d} index={i} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
