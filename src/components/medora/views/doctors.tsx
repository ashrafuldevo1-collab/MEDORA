'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { PhoneCall, RefreshCw, Search, SearchX, UsersRound, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHero, SectionHeading, CardSkeletonGrid, EmptyState } from '@/components/medora/ui'
import { DoctorCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { useApiData, qs } from '@/lib/api-client'
import { A } from '@/lib/router'
import { IMG } from '@/lib/images'
import type { Department, Doctor, SiteSettings } from '@/lib/types'

const DEFAULT_PHONE = '+880 1811-MEDORA'

export default function DoctorsView() {
  const { t, lang } = useLanguage()

  // Search state: input value + debounced value actually applied to the query
  const [qInput, setQInput] = useState('')
  const [q, setQ] = useState('')
  const [department, setDepartment] = useState('all')

  useEffect(() => {
    const id = setTimeout(() => setQ(qInput.trim()), 300)
    return () => clearTimeout(id)
  }, [qInput])

  const { data: departments } = useApiData<Department[]>('/api/departments')
  const { data: settings } = useApiData<SiteSettings>('/api/settings')

  const doctorsUrl = useMemo(
    () => `/api/doctors${qs({ q, department: department === 'all' ? undefined : department })}`,
    [q, department]
  )
  const { data: doctorsData, loading, error, refresh } = useApiData<Doctor[]>(doctorsUrl)
  const results = doctorsData ?? []

  const phone = settings?.contactPhone || DEFAULT_PHONE

  const clearFilters = () => {
    setQInput('')
    setQ('')
    setDepartment('all')
  }

  const countText = loading
    ? t({ en: 'Searching...', bn: 'খোঁজা হচ্ছে...' })
    : lang === 'bn'
      ? `${results.length} জন বিশেষজ্ঞ পাওয়া গেছে`
      : `${results.length} ${results.length === 1 ? 'specialist found' : 'specialists found'}`

  return (
    <div>
      <PageHero
        image={IMG.doctorsHero}
        badge={t({ en: 'Our Specialists', bn: 'আমাদের বিশেষজ্ঞরা' })}
        title={t({ en: 'Meet Our Doctors', bn: 'আমাদের ডাক্তারগণ দেখুন' })}
        subtitle={t({
          en: 'Experienced specialists across every department — find the right doctor and book instantly, no registration required.',
          bn: 'প্রতিটি বিভাগে অভিজ্ঞ বিশেষজ্ঞরা — সঠিক ডাক্তার খুঁজে নিন এবং রেজিস্ট্রেশন ছাড়াই তাৎক্ষণিক অ্যাপয়েন্টমেন্ট নিন।',
        })}
      />

      {/* Filter bar — sticky under the hero */}
      <section className="container-x relative z-20 -mt-10">
        <div className="sticky top-[68px] md:top-[104px] rounded-2xl border border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 shadow-lg shadow-primary/5 p-3 sm:p-4">
          <form
            className="flex flex-col md:flex-row gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              setQ(qInput.trim())
            }}
          >
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder={t({ en: 'Search by name or specialty...', bn: 'নাম বা বিশেষত্ব লিখে খুঁজুন...' })}
                aria-label={t({ en: 'Search doctors', bn: 'ডাক্তার খুঁজুন' })}
                className="pl-9 h-10 w-full bg-background"
              />
            </div>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger
                className="w-full md:w-[230px] h-10 bg-background"
                aria-label={t({ en: 'Filter by department', bn: 'বিভাগ অনুযায়ী ফিল্টার' })}
              >
                <SelectValue placeholder={t({ en: 'All departments', bn: 'সব বিভাগ' })} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t({ en: 'All departments', bn: 'সব বিভাগ' })}</SelectItem>
                {(departments ?? []).map((d) => (
                  <SelectItem key={d.id} value={d.slug}>
                    {t({ en: d.nameEn, bn: d.nameBn })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="submit"
              className="h-10 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              {t({ en: 'Search', bn: 'খুঁজুন' })}
            </Button>
          </form>
          <div className="mt-3 pt-3 border-t border-border flex items-center gap-2 text-[13px] text-muted-foreground">
            <UsersRound className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>{countText}</span>
          </div>
        </div>
      </section>

      {/* Doctors grid */}
      <section className="container-x py-10 md:py-12">
        {loading && results.length === 0 ? (
          <CardSkeletonGrid count={8} height="h-72" />
        ) : error && results.length === 0 ? (
          <EmptyState
            icon={<WifiOff className="w-10 h-10" />}
            title={t({ en: 'Unable to load doctors', bn: 'ডাক্তারদের তথ্য লোড করা যায়নি' })}
            message={t({ en: 'Please check your connection and try again.', bn: 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' })}
            action={
              <Button variant="outline" className="gap-2" onClick={refresh}>
                <RefreshCw className="w-4 h-4" />
                {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
              </Button>
            }
          />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchX className="w-10 h-10" />}
            title={t({ en: 'No doctors found', bn: 'কোনো ডাক্তার পাওয়া যায়নি' })}
            message={t({ en: 'Try a different keyword or department filter, then search again.', bn: 'ভিন্ন কোনো শব্দ বা বিভাগ দিয়ে আবার খুঁজে দেখুন।' })}
            action={
              <Button variant="outline" className="gap-2" onClick={clearFilters}>
                {t({ en: 'Clear filters', bn: 'ফিল্টার মুছুন' })}
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {results.map((doc, i) => (
              <DoctorCard key={doc.id} doctor={doc} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Bottom CTA band */}
      <section className="container-x pb-14 md:pb-20">
        <Card className="bg-primary text-primary-foreground border-0 overflow-hidden card-lift">
          <CardContent className="p-6 sm:p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1 min-w-0">
              <SectionHeading
                light
                eyebrow={t({ en: 'Personal Guidance', bn: 'ব্যক্তিগত সহায়তা' })}
                title={t({ en: "Can't decide? Call us", bn: 'সিদ্ধান্ত নিতে দ্বিধা হচ্ছে? আমাদের কল করুন' })}
                subtitle={t({
                  en: 'Our care team will help you choose the right specialist for your condition and book your visit.',
                  bn: 'আমাদের কেয়ার টিম আপনার সমস্যা অনুযায়ী সঠিক বিশেষজ্ঞ বেছে নিতে ও ভিজিট বুক করতে সাহায্য করবে।',
                })}
              />
            </div>
            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch gap-3 shrink-0 w-full md:w-auto">
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border border-white/25 bg-white/10 text-sm font-medium text-white hover:bg-white/20 transition-colors"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                {phone}
              </a>
              <Button asChild className="h-10 bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                <A href="/appointment">{t({ en: 'Book an Appointment', bn: 'অ্যাপয়েন্টমেন্ট বুক করুন' })}</A>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
