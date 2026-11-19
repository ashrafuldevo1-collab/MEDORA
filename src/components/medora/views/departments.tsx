'use client'

import React from 'react'
import { ArrowRight, LayoutGrid, RefreshCw, Stethoscope, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageHero, SectionHeading, EmptyState } from '@/components/medora/ui'
import { DepartmentCard } from '@/components/medora/cards'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import { A } from '@/lib/router'
import { IMG } from '@/lib/images'
import type { Department } from '@/lib/types'

function DepartmentSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="aspect-[16/9] bg-muted animate-pulse" />
          <div className="p-4 space-y-2.5">
            <div className="h-3.5 w-2/3 bg-muted rounded animate-pulse" />
            <div className="h-3 w-full bg-muted rounded animate-pulse" />
            <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function DepartmentsView() {
  const { t } = useLanguage()
  const { data: departmentsData, loading, error, refresh } = useApiData<Department[]>('/api/departments')
  const departments = departmentsData ?? []

  return (
    <div>
      <PageHero
        image={IMG.departmentsHero}
        badge={t({ en: 'Our Departments', bn: 'আমাদের বিভাগসমূহ' })}
        title={t({ en: 'Explore Our Departments', bn: 'আমাদের বিভাগসমূহ দেখুন' })}
        subtitle={t({
          en: 'Specialised care across every medical discipline — each department is led by senior consultants.',
          bn: 'প্রতিটি চিকিৎসা শাখায় বিশেষায়িত সেবা — প্রতিটি বিভাগ পরিচালিত হয় সিনিয়র কনসালট্যান্টদের নেতৃত্বে।',
        })}
      />

      {/* Department grid */}
      <section className="container-x py-14 md:py-20">
        <SectionHeading
          eyebrow={t({ en: 'Full Directory', bn: 'সম্পূর্ণ তালিকা' })}
          title={t({ en: 'All Departments', bn: 'সকল বিভাগ' })}
          subtitle={t({
            en: 'Choose a department to see its specialists, services and highlights.',
            bn: 'যেকোনো বিভাগ বেছে নিন — বিশেষজ্ঞ, সেবা ও বিশেষ সুবিধা দেখে নিন।',
          })}
        />

        <div className="mt-8">
          {loading && departments.length === 0 ? (
            <DepartmentSkeletonGrid />
          ) : error && departments.length === 0 ? (
            <EmptyState
              icon={<WifiOff className="w-10 h-10" />}
              title={t({ en: 'Unable to load departments', bn: 'বিভাগসমূহ লোড করা যায়নি' })}
              message={t({ en: 'Please check your connection and try again.', bn: 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' })}
              action={
                <Button variant="outline" className="gap-2" onClick={refresh}>
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  {t({ en: 'Try again', bn: 'আবার চেষ্টা করুন' })}
                </Button>
              }
            />
          ) : departments.length === 0 ? (
            <EmptyState
              icon={<LayoutGrid className="w-10 h-10" />}
              title={t({ en: 'No departments available', bn: 'কোনো বিভাগ পাওয়া যায়নি' })}
              message={t({
                en: 'Departments will appear here once published.',
                bn: 'প্রকাশ করা হলে বিভাগসমূহ এখানে দেখা যাবে।',
              })}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {departments.map((d, i) => (
                <DepartmentCard key={d.id} department={d} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom info band */}
      <section className="container-x pb-14 md:pb-20">
        <Card className="bg-primary text-primary-foreground border-0 overflow-hidden card-lift">
          <CardContent className="p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center gap-6">
            <span className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <Stethoscope className="w-7 h-7 text-accent" aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-2xl sm:text-3xl font-bold">
                {t({ en: 'Not sure which department?', bn: 'কোন বিভাগে যাবেন নিশ্চিত নন?' })}
              </h3>
              <p className="mt-2 text-sm text-primary-foreground/75 max-w-xl leading-relaxed">
                {t({
                  en: 'Describe your symptoms in our guided search and we will point you to the right specialist.',
                  bn: 'আমাদের গাইডেড সার্চে আপনার উপসর্গের কথা লিখুন — আমরা আপনাকে সঠিক বিশেষজ্ঞের কাছে পৌঁছে দেব।',
                })}
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 shrink-0 w-full sm:w-auto"
            >
              <A href="/find-doctor">
                {t({ en: 'Find a Doctor', bn: 'ডাক্তার খুঁজুন' })}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </A>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
