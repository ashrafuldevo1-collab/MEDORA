'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, CalendarDays, UserRoundPlus, Building2, Package, Newspaper,
  MessageSquareQuote, Images, Stethoscope, Settings2, BellRing, ScrollText, LogOut, Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage, formatDateTime } from '@/lib/i18n'
import { Loader } from '@/components/medora/ui'
import type { ActivityLogEntry } from '@/lib/types'

export const ADMIN_SECTIONS = [
  { id: 'overview', icon: LayoutDashboard, label: { en: 'Overview', bn: 'সারসংক্ষেপ' } },
  { id: 'appointments', icon: CalendarDays, label: { en: 'Appointments', bn: 'অ্যাপয়েন্টমেন্ট' } },
  { id: 'doctors', icon: UserRoundPlus, label: { en: 'Doctors', bn: 'ডাক্তারগণ' } },
  { id: 'departments', icon: Building2, label: { en: 'Departments', bn: 'বিভাগসমূহ' } },
  { id: 'services', icon: Stethoscope, label: { en: 'Services', bn: 'সেবাসমূহ' } },
  { id: 'packages', icon: Package, label: { en: 'Health Packages', bn: 'স্বাস্থ্য প্যাকেজ' } },
  { id: 'testimonials', icon: MessageSquareQuote, label: { en: 'Testimonials', bn: 'প্রশংসাপত্র' } },
  { id: 'articles', icon: Newspaper, label: { en: 'Medical Articles', bn: 'মেডিকেল নিবন্ধ' } },
  { id: 'gallery', icon: Images, label: { en: 'Gallery', bn: 'গ্যালারি' } },
  { id: 'notifications', icon: BellRing, label: { en: 'Notifications', bn: 'নোটিফিকেশন' } },
  { id: 'settings', icon: Settings2, label: { en: 'Site Settings', bn: 'সাইট সেটিংস' } },
  { id: 'activity', icon: ScrollText, label: { en: 'Activity Log', bn: 'কার্যক্রম লগ' } },
] as const

export type AdminSectionId = (typeof ADMIN_SECTIONS)[number]['id']

export function AdminShell({
  admin,
  section,
  onSectionChange,
  onLogout,
  children,
  unreadCount = 0,
}: {
  admin: { name: string; email: string; role: string }
  section: AdminSectionId
  onSectionChange: (s: AdminSectionId) => void
  onLogout: () => void
  children: React.ReactNode
  unreadCount?: number
}) {
  const { t, lang } = useLanguage()
  const current = ADMIN_SECTIONS.find((s) => s.id === section)!

  return (
    <div className="min-h-screen flex bg-muted/40">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0b2545] dark:bg-[#0b1626] text-white/80 fixed inset-y-0 left-0 z-30">
        <div className="px-5 py-5 border-b border-white/10">
          <p className="font-display font-bold tracking-[0.18em] text-white text-lg">MEDORA</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/45 mt-1">Admin Console</p>
        </div>
        <nav className="flex-1 overflow-y-auto scroll-slim py-3 px-3 space-y-0.5" aria-label="Admin sections">
          {ADMIN_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSectionChange(s.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors text-left',
                section === s.id ? 'bg-accent text-white' : 'hover:bg-white/8 text-white/75'
              )}
            >
              <s.icon className="w-4.5 h-4.5 shrink-0" />
              <span className="flex-1">{t(s.label)}</span>
              {s.id === 'notifications' && unreadCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] inline-flex items-center justify-center px-1">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm text-white font-medium truncate">{admin.name}</p>
            <p className="text-[11px] text-white/45 truncate">{admin.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
          >
            <LogOut className="w-4.5 h-4.5" />{t({ en: 'Sign Out', bn: 'সাইন আউট' })}
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 bg-[#0b2545] text-white px-4 h-14 flex items-center justify-between shadow-md">
        <p className="font-display font-bold tracking-[0.18em]">MEDORA <span className="text-[10px] text-white/50 font-sans tracking-normal">{t({ en: 'Admin', bn: 'অ্যাডমিন' })}</span></p>
        <button type="button" onClick={onLogout} className="text-rose-300 text-sm inline-flex items-center gap-1.5"><LogOut className="w-4 h-4" />{t({ en: 'Exit', bn: 'বের হন' })}</button>
      </div>

      {/* Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <div className="pt-16 lg:pt-0">
          {/* Section header */}
          <div className="bg-background border-b px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-20">
            <h1 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2.5">
              <current.icon className="w-5 h-5 text-accent" />
              {t(current.label)}
            </h1>
            <div className="hidden lg:flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />{t({ en: 'Live database', bn: 'লাইভ ডেটাবেস' })}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1 font-medium">{admin.role}</span>
            </div>
          </div>
          {/* Mobile section nav */}
          <div className="lg:hidden bg-background border-b px-3 py-2 flex gap-2 overflow-x-auto no-scrollbar">
            {ADMIN_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSectionChange(s.id)}
                className={cn(
                  'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border',
                  section === s.id ? 'bg-accent text-white border-accent' : 'bg-background hover:bg-secondary'
                )}
              >
                <s.icon className="w-3.5 h-3.5" />{t(s.label)}
                {s.id === 'notifications' && unreadCount > 0 && <span className="bg-rose-500 text-white rounded-full text-[9px] px-1.5">{unreadCount}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <motion.div key={section} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export function AdminPageLoader() {
  return <Loader label="Loading..." />
}

export function RecentActivityList({ entries }: { entries: ActivityLogEntry[] }) {
  const { t, lang } = useLanguage()
  return (
    <ul className="space-y-3">
      {entries.map((e) => (
        <li key={e.id} className="flex items-start gap-3">
          <span className="mt-1 h-2 w-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-snug">
              <span className="font-semibold">{e.actor}</span> <span className="text-muted-foreground">{e.action.toLowerCase()} {e.entity.toLowerCase()}</span>
            </p>
            {e.details && <p className="text-xs text-muted-foreground truncate">{e.details}</p>}
          </div>
          <time className="text-[11px] text-muted-foreground shrink-0">{formatDateTime(e.createdAt, lang)}</time>
        </li>
      ))}
    </ul>
  )
}
