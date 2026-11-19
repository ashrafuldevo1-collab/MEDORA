'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
  Stethoscope, Building2, Users, CalendarDays, Clock3, CheckCircle2, XCircle, Ban, Inbox, Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useApiData } from '@/lib/api-client'
import { useLanguage, formatDateTime } from '@/lib/i18n'
import { StatusBadge } from '@/components/medora/cards'
import { Loader, EmptyState } from '@/components/medora/ui'
import { RecentActivityList } from '@/components/medora/admin/shell'
import type { AdminStats } from '@/lib/types'

export function AdminOverview({ onOpenAppointments }: { onOpenAppointments: () => void }) {
  const { t, lang } = useLanguage()
  const { data, loading } = useApiData<AdminStats>('/api/admin/stats')

  if (loading && !data) return <Loader label={t({ en: 'Loading dashboard...', bn: 'ড্যাশবোর্ড লোড হচ্ছে...' })} />
  if (!data) return null

  const cards = [
    { label: { en: 'Total Doctors', bn: 'মোট ডাক্তার' }, value: data.totalDoctors, icon: Stethoscope, tone: 'text-accent bg-accent/10' },
    { label: { en: 'Departments', bn: 'বিভাগসমূহ' }, value: data.totalDepartments, icon: Building2, tone: 'text-violet-500 bg-violet-500/10' },
    { label: { en: 'Registered Patients', bn: 'নিবন্ধিত রোগী' }, value: data.totalPatients, icon: Users, tone: 'text-emerald-500 bg-emerald-500/10' },
    { label: { en: "Today's Appointments", bn: 'আজকের অ্যাপয়েন্টমেন্ট' }, value: data.todayAppointments, icon: CalendarDays, tone: 'text-amber-500 bg-amber-500/10' },
    { label: { en: 'Pending', bn: 'অপেক্ষমাণ' }, value: data.pending, icon: Clock3, tone: 'text-amber-600 bg-amber-600/10' },
    { label: { en: 'Confirmed', bn: 'নিশ্চিত' }, value: data.confirmed, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-600/10' },
    { label: { en: 'Cancelled', bn: 'বাতিল' }, value: data.cancelled, icon: Ban, tone: 'text-zinc-500 bg-zinc-500/10' },
    { label: { en: 'Open Requests', bn: 'খোলা অনুরোধ' }, value: data.requests, icon: Inbox, tone: 'text-rose-500 bg-rose-500/10' },
  ]

  const maxWeekly = Math.max(...data.weekly.map((w) => w.count), 1)

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.div key={c.label.en} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{t(c.label)}</p>
                  <p className="text-3xl font-bold mt-1.5 tabular-nums">{c.value}</p>
                </div>
                <span className={`h-10 w-10 rounded-xl inline-flex items-center justify-center ${c.tone}`}>
                  <c.icon className="w-5 h-5" />
                </span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly chart */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t({ en: 'Appointments — Last 7 Days', bn: 'অ্যাপয়েন্টমেন্ট — গত ৭ দিন' })}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-44">
              {data.weekly.map((w) => (
                <div key={w.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-xs font-semibold tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">{w.count}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(4, (w.count / maxWeekly) * 100)}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="w-full max-w-[56px] rounded-t-lg bg-gradient-to-t from-accent/60 to-accent"
                    aria-label={`${w.date}: ${w.count}`}
                  />
                  <span className="text-[11px] text-muted-foreground">{w.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t({ en: 'Recent Activity', bn: 'সাম্প্রতিক কার্যক্রম' })}</CardTitle>
          </CardHeader>
          <CardContent className="max-h-72 overflow-y-auto scroll-slim">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">{t({ en: 'No activity yet', bn: 'এখনো কার্যক্রম নেই' })}</p>
            ) : (
              <RecentActivityList entries={data.recentActivity} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent appointments */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <CardTitle className="text-base">{t({ en: 'Recent Bookings', bn: 'সাম্প্রতিক বুকিং' })}</CardTitle>
          <button onClick={onOpenAppointments} className="text-sm text-accent font-medium hover:underline">
            {t({ en: 'View all', bn: 'সব দেখুন' })} →
          </button>
        </CardHeader>
        <CardContent>
          {data.recentAppointments.length === 0 ? (
            <EmptyState title={t({ en: 'No appointments yet', bn: 'এখনো অ্যাপয়েন্টমেন্ট নেই' })} message={t({ en: 'New bookings from the website will appear here.', bn: 'ওয়েবসাইট থেকে নতুন বুকিং এখানে দেখা যাবে।' })} />
          ) : (
            <div className="space-y-2.5">
              {data.recentAppointments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{a.patientName} <span className="font-normal text-muted-foreground">→ {a.doctorName}</span></p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="font-mono">{a.reference}</span> · {a.departmentName} · {a.date} {a.time}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="hidden sm:inline-flex text-[11px]">{a.type.replace('_', ' ')}</Badge>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
