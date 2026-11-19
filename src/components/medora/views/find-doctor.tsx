'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { ArrowRight, RefreshCw, Search, SearchX, SlidersHorizontal, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SectionHeading, CardSkeletonGrid, EmptyState } from '@/components/medora/ui'
import { DoctorCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { useApiData, qs } from '@/lib/api-client'
import { A, useRoute } from '@/lib/router'
import type { Department, Doctor } from '@/lib/types'

export default function FindDoctorView() {
  const { t, lang } = useLanguage()
  const { path } = useRoute()

  const { data: departments } = useApiData<Department[]>('/api/departments')

  // Prefill from route query (?q=...) and auto-search once
  const routeQuery = path.split('?')[1] ?? ''
  const initialQ = useMemo(() => {
    try {
      return new URLSearchParams(routeQuery).get('q')?.trim() ?? ''
    } catch {
      return ''
    }
  }, [routeQuery])

  const [inputQ, setInputQ] = useState(initialQ)
  const [searchQ, setSearchQ] = useState(initialQ)
  const [department, setDepartment] = useState('all')

  useEffect(() => {
    if (initialQ) {
      setInputQ(initialQ)
      setSearchQ(initialQ)
    }
  }, [initialQ])

  const doctorsUrl = useMemo(
    () => `/api/doctors${qs({ q: searchQ, department: department === 'all' ? undefined : department })}`,
    [searchQ, department]
  )
  const { data: doctorsData, loading, error, refresh } = useApiData<Doctor[]>(doctorsUrl)
  const results = doctorsData ?? []

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSearchQ(inputQ.trim())
  }

  const quickDepartments = (departments ?? []).slice(0, 6)

  const countText = loading
    ? t({ en: 'Searching...', bn: 'খোঁজা হচ্ছে...' })
    : lang === 'bn'
      ? `${results.length} জন ডাক্তার পাওয়া গেছে`
      : `${results.length} ${results.length === 1 ? 'doctor found' : 'doctors found'}`

  return (
    <div>
      {/* Hero-lite: centered, no image */}
      <section className="container-x pt-14 md:pt-20 pb-8 text-center">
        <SectionHeading
          center
          eyebrow={t({ en: 'Find a Doctor', bn: 'ডাক্তার খুঁজুন' })}
          title={t({ en: 'Search our specialists', bn: 'আমাদের বিশেষজ্ঞদের খুঁজুন' })}
          subtitle={t({
            en: 'Describe what you are looking for, or pick a department — we will match you with the right specialist.',
            bn: 'আপনি যা খুঁজছেন তা লিখুন অথবা বিভাগ বেছে নিন — আমরা আপনার জন্য সঠিক বিশেষজ্ঞ খুঁজে দেব।',
          })}
        />
      </section>

      {/* Search card */}
      <section className="container-x relative z-10">
        <Card className="max-w-3xl mx-auto shadow-xl shadow-primary/5">
          <CardContent className="p-5 sm:p-6">
            <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={inputQ}
                  onChange={(e) => setInputQ(e.target.value)}
                  placeholder={t({ en: 'Search by name, specialty or condition...', bn: 'নাম, বিশেষত্ব বা সমস্যা লিখে খুঁজুন...' })}
                  aria-label={t({ en: 'Search doctors', bn: 'ডাক্তার খুঁজুন' })}
                  className="pl-9 h-11 w-full bg-background"
                />
              </div>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger
                  className="w-full sm:w-[200px] h-11 bg-background"
                  aria-label={t({ en: 'Choose department', bn: 'বিভাগ নির্বাচন করুন' })}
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
                className="h-11 px-6 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                {t({ en: 'Search', bn: 'খুঁজুন' })}
              </Button>
            </form>

            {/* Quick department chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <SlidersHorizontal className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                {t({ en: 'Popular departments:', bn: 'জনপ্রিয় বিভাগসমূহ:' })}
              </span>
              {quickDepartments.map((d) => (
                <A
                  key={d.id}
                  href={`/departments/${d.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground/75 hover:border-accent/50 hover:text-accent transition-colors"
                >
                  {t({ en: d.nameEn, bn: d.nameBn })}
                </A>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Results */}
      <section className="container-x py-10 md:py-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">{countText}</p>
          <p className="text-xs text-muted-foreground">
            {t({
              en: 'Tip: you can search by doctor name, specialty or symptom.',
              bn: 'টিপস: ডাক্তারের নাম, বিশেষত্ব বা উপসর্গ দিয়ে খুঁজতে পারেন।',
            })}
          </p>
        </div>

        {loading && results.length === 0 ? (
          <CardSkeletonGrid count={8} height="h-72" />
        ) : error && results.length === 0 ? (
          <EmptyState
            icon={<WifiOff className="w-10 h-10" />}
            title={t({ en: 'Unable to load doctors', bn: 'ডাক্তারদের তথ্য লোড করা যায়নি' })}
            message={t({ en: 'Please check your connection and try again.', bn: 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' })}
            action={
              <Button variant="outline" className="gap-2" onClick={refresh}>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
              </Button>
            }
          />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchX className="w-10 h-10" />}
            title={t({ en: 'No doctors match your search', bn: 'আপনার সন্ধানে কোনো ডাক্তার মেলেনি' })}
            message={t({
              en: 'Try shorter keywords, or browse all doctors instead.',
              bn: 'ছোট কোনো শব্দ দিয়ে আবার চেষ্টা করুন, অথবা সব ডাক্তার দেখুন।',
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
            {results.map((d, i) => (
              <DoctorCard key={d.id} doctor={d} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
