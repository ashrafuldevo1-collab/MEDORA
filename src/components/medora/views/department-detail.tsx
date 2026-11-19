'use client'

import React, { useMemo } from 'react'
import {
  ArrowLeft, ArrowRight, CalendarPlus, CheckCircle2, LayoutGrid, PhoneCall, Sparkles, UsersRound, WifiOff,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState, Loader, MedIcon, RenderParagraphs, SectionHeading } from '@/components/medora/ui'
import { DoctorCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { A, useRoute } from '@/lib/router'
import type { Department, Doctor, SiteSettings } from '@/lib/types'

interface DepartmentDetailResponse {
  department: Department
  doctors: Doctor[]
}

const DEFAULT_PHONE = '+880 1811-MEDORA'

export default function DepartmentDetailView() {
  const { t, lang } = useLanguage()
  const { path } = useRoute()

  const slug = useMemo(() => {
    const clean = path.split('?')[0]
    return clean.split('/')[2] || ''
  }, [path])

  const detailUrl = useMemo(() => (slug ? `/api/departments/${encodeURIComponent(slug)}` : null), [slug])
  const { data, loading, error } = useApiData<DepartmentDetailResponse>(detailUrl)
  const { data: settings } = useApiData<SiteSettings>('/api/settings')

  if (loading) {
    return <Loader label={t({ en: 'Loading department...', bn: 'বিভাগ লোড হচ্ছে...' })} />
  }

  if (error || !data?.department) {
    return (
      <section className="container-x py-20">
        <EmptyState
          icon={<WifiOff className="w-10 h-10" />}
          title={t({ en: 'Department not found', bn: 'বিভাগ খুঁজে পাওয়া যায়নি' })}
          message={t({ en: 'This page may have been moved or is currently unavailable.', bn: 'এই পৃষ্ঠাটি সরানো হয়েছে অথবা বর্তমানে অপ্রাপ্য।' })}
          action={
            <Button asChild variant="outline" className="gap-2">
              <A href="/departments">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                {t({ en: 'Back to Departments', bn: 'বিভাগসমূহে ফিরুন' })}
              </A>
            </Button>
          }
        />
      </section>
    )
  }

  const department = data.department
  const doctors = data.doctors ?? []
  const name = t({ en: department.nameEn, bn: department.nameBn })
  const services = (lang === 'bn' ? department.servicesBn : department.servicesEn) ?? []
  const highlights = (lang === 'bn' ? department.highlightsBn : department.highlightsEn) ?? []
  const descText =
    t({ en: department.descEn, bn: department.descBn }) ||
    t({ en: department.taglineEn, bn: department.taglineBn }) ||
    t({ en: 'The overview for this department will be published soon.', bn: 'এই বিভাগের পরিচিতি শীঘ্রই প্রকাশ করা হবে।' })
  const doctorCount = doctors.length > 0 ? doctors.length : (department.doctorCount ?? 0)
  const phone = settings?.contactPhone || DEFAULT_PHONE

  return (
    <div>
      {/* Custom hero with department image */}
      <section className="relative h-[300px] md:h-[380px] overflow-hidden">
        <img src={department.image} alt={name} className="absolute inset-0 w-full h-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2545]/90 via-[#0b2545]/70 to-[#0b2545]/30" />
        <div className="relative h-full container-x flex flex-col justify-center">
          <span className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 border border-white/25 bg-white/10 backdrop-blur px-3 py-1.5 rounded-full">
            <MedIcon name={department.icon} className="w-3.5 h-3.5 text-accent" />
            {t({ en: 'Department', bn: 'বিভাগ' })}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-4 max-w-2xl leading-tight">
            {name}
          </h1>
          {t({ en: department.taglineEn, bn: department.taglineBn }) && (
            <p className="mt-3 text-white/75 text-[15px] max-w-xl leading-relaxed">
              {t({ en: department.taglineEn, bn: department.taglineBn })}
            </p>
          )}
        </div>
      </section>

      {/* Body */}
      <section className="container-x py-12 md:py-16">
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {/* Overview */}
            <Card>
              <CardContent className="p-6 sm:p-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  {t({ en: 'Overview', bn: 'সংক্ষিপ্ত পরিচিতি' })}
                </h2>
                <div className="mt-4">
                  <RenderParagraphs text={descText} />
                </div>
              </CardContent>
            </Card>

            {/* Services */}
            <Card>
              <CardContent className="p-6 sm:p-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  {t({ en: 'Services We Offer', bn: 'আমাদের সেবাসমূহ' })}
                </h2>
                {services.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {t({ en: 'Service details will be published soon.', bn: 'সেবার বিবরণ শীঘ্রই প্রকাশ করা হবে।' })}
                  </p>
                ) : (
                  <ul className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-3">
                    {services.map((s, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-[14px] text-foreground/85 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                        <span className="min-w-0">{s}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Highlights */}
            <Card>
              <CardContent className="p-6 sm:p-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  {t({ en: 'Highlights', bn: 'বিশেষ সুবিধাসমূহ' })}
                </h2>
                {highlights.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {t({ en: 'Highlights will be published soon.', bn: 'বিশেষ সুবিধার তথ্য শীঘ্রই প্রকাশ করা হবে।' })}
                  </p>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 rounded-xl bg-muted/60 px-4 py-3 text-[14px] text-foreground/85 leading-relaxed"
                      >
                        <Sparkles className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                        <span className="min-w-0">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sticky quick facts */}
          <div className="lg:sticky lg:top-[120px] min-w-0">
            <Card className="border-accent/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <span className="h-14 w-14 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <MedIcon name={department.icon} className="w-7 h-7" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {t({ en: 'Available Specialists', bn: 'উপলব্ধ বিশেষজ্ঞ' })}
                    </p>
                    <p className="text-2xl font-bold">
                      {doctorCount} <span className="text-sm font-medium text-muted-foreground">{t({ en: 'doctors', bn: 'জন ডাক্তার' })}</span>
                    </p>
                  </div>
                </div>

                <Button asChild className="mt-5 w-full bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                  <A href="/appointment">
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    {t({ en: 'Book an Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}
                  </A>
                </Button>
                <Button asChild variant="outline" className="mt-3 w-full gap-2">
                  <A href="/find-doctor">
                    <UsersRound className="w-4 h-4" aria-hidden="true" />
                    {t({ en: 'Find More Doctors', bn: 'আরও ডাক্তার খুঁজুন' })}
                  </A>
                </Button>

                <div className="mt-5 pt-5 border-t border-border">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {t({ en: 'Need help?', bn: 'সাহায্য দরকার?' })}
                  </p>
                  <a
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    {phone}
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Doctors in this department */}
        <div className="mt-14 md:mt-16">
          <SectionHeading
            eyebrow={t({ en: 'Meet the Team', bn: 'আমাদের টিম' })}
            title={t({ en: `Our ${department.nameEn} Specialists`, bn: 'এই বিভাগের বিশেষজ্ঞরা' })}
            subtitle={t({
              en: 'Book directly with any specialist in this department.',
              bn: 'এই বিভাগের যেকোনো বিশেষজ্ঞের সাথে সরাসরি অ্যাপয়েন্টমেন্ট নিন।',
            })}
          />
          <div className="mt-8">
            {doctors.length === 0 ? (
              <EmptyState
                icon={<LayoutGrid className="w-10 h-10" />}
                title={t({ en: 'No specialists listed yet', bn: 'এখনো কোনো বিশেষজ্ঞ যুক্ত হয়নি' })}
                message={t({
                  en: 'Please check back soon, or contact us for assistance.',
                  bn: 'শীঘ্রই আবার দেখুন, অথবা সহায়তার জন্য আমাদের সাথে যোগাযোগ করুন।',
                })}
                action={
                  <Button asChild variant="outline" className="gap-2">
                    <A href="/doctors">
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      {t({ en: 'Browse all doctors', bn: 'সব ডাক্তার দেখুন' })}
                    </A>
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {doctors.map((d, i) => (
                  <DoctorCard key={d.id} doctor={d} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
