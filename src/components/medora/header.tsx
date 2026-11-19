'use client'

import React, { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import {
  Siren, Phone, Mail, Moon, Sun, Menu, ChevronDown, CalendarPlus, LayoutDashboard,
  UserRound, Globe, X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Logo } from '@/components/medora/logo'
import { A, useActivePath } from '@/lib/router'
import { useLanguage } from '@/lib/i18n'
import { useApiData } from '@/lib/api-client'
import type { Department, SiteSettings } from '@/lib/types'
import { MedIcon } from '@/components/medora/ui'
import { cn } from '@/lib/utils'

function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted && theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'h-9 w-9 inline-flex items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary transition-colors',
        className
      )}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage()
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card p-0.5" role="group" aria-label="Language">
      {(['en', 'bn'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          className={cn(
            'px-2.5 h-7 rounded-full text-xs font-semibold transition-colors',
            lang === l ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          )}
          aria-pressed={lang === l}
        >
          {l === 'en' ? (compact ? 'EN' : 'English') : (compact ? 'বাং' : 'বাংলা')}
        </button>
      ))}
    </div>
  )
}

function NavItem({ href, children, active }: { href: string; children: React.ReactNode; active: boolean }) {
  return (
    <A
      href={href}
      className={cn(
        'text-[13.5px] font-medium px-3 py-2 rounded-lg transition-colors',
        active ? 'text-accent bg-accent/10' : 'text-foreground/80 hover:text-accent hover:bg-secondary'
      )}
    >
      {children}
    </A>
  )
}

export function Header() {
  const { t } = useLanguage()
  const active = useActivePath()
  const [open, setOpen] = useState(false)
  const [deptOpen, setDeptOpen] = useState(false)
  const { data: departments } = useApiData<Department[]>('/api/departments')
  const { data: settings } = useApiData<SiteSettings>('/api/settings')

  const emergencyPhone = settings?.emergencyPhone || '+880 1811-MEDORA'
  const email = settings?.contactEmail || 'care@medora.health'

  useEffect(() => { setOpen(false) }, [active])

  const mainLinks = [
    { href: '/', label: { en: 'Home', bn: 'হোম' } },
    { href: '/about', label: { en: 'About', bn: 'আমাদের সম্পর্কে' } },
    { href: '/doctors', label: { en: 'Doctors', bn: 'ডাক্তারগণ' } },
    { href: '/services', label: { en: 'Services', bn: 'সেবাসমূহ' } },
    { href: '/packages', label: { en: 'Packages', bn: 'প্যাকেজ' } },
  ]

  const moreLinks = [
    { href: '/diagnostics', label: { en: 'Diagnostics', bn: 'ডায়াগনস্টিকস' } },
    { href: '/emergency', label: { en: 'Emergency Care', bn: 'ইমার্জেন্সি সেবা' } },
    { href: '/facilities', label: { en: 'Facilities', bn: 'সুবিধাসমূহ' } },
    { href: '/insurance', label: { en: 'Insurance', bn: 'ইনস্যুরেন্স' } },
    { href: '/news', label: { en: 'News', bn: 'সংবাদ' } },
    { href: '/articles', label: { en: 'Health Articles', bn: 'স্বাস্থ্য নিবন্ধ' } },
    { href: '/gallery', label: { en: 'Gallery', bn: 'গ্যালারি' } },
    { href: '/track', label: { en: 'Track Appointment', bn: 'অ্যাপয়েন্টমেন্ট ট্র্যাক' } },
    { href: '/faq', label: { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' } },
    { href: '/contact', label: { en: 'Contact', bn: 'যোগাযোগ' } },
  ]

  return (
    <header className="sticky top-0 z-50">
      {/* Utility bar */}
      <div className="bg-[#0b2545] text-white/85 text-xs hidden md:block">
        <div className="container-x flex items-center justify-between h-9">
          <div className="flex items-center gap-5">
            <a href={`tel:${emergencyPhone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <Siren className="w-3.5 h-3.5 text-rose-400" />
              <span className="uppercase tracking-wide text-[10px] text-white/60">{t({ en: 'Emergency', bn: 'ইমার্জেন্সি' })}</span>
              <span className="font-semibold">{emergencyPhone}</span>
            </a>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5" />{email}
            </a>
          </div>
          <div className="flex items-center gap-2.5">
            <A href="/patient" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <UserRound className="w-3.5 h-3.5" />{t({ en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' })}
            </A>
            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
            <A href="/admin" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <LayoutDashboard className="w-3.5 h-3.5" />{t({ en: 'Admin', bn: 'অ্যাডমিন' })}
            </A>
            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
            <LanguageSwitcher compact />
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="bg-background/92 dark:bg-background/85 backdrop-blur-md border-b border-border shadow-[0_1px_0_rgba(0,0,0,0.02)]">
        <div className="container-x flex items-center justify-between h-[68px] gap-4">
          <Logo />

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main">
            {mainLinks.slice(0, 3).map((l) => (
              <NavItem key={l.href} href={l.href} active={active === l.href}>{t(l.label)}</NavItem>
            ))}

            {/* Departments dropdown */}
            <div className="relative group">
              <button
                type="button"
                className={cn(
                  'text-[13.5px] font-medium px-3 py-2 rounded-lg transition-colors inline-flex items-center gap-1',
                  active.startsWith('/departments') ? 'text-accent bg-accent/10' : 'text-foreground/80 hover:text-accent hover:bg-secondary'
                )}
                aria-haspopup="true"
              >
                {t({ en: 'Departments', bn: 'বিভাগসমূহ' })}
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute left-0 top-full pt-1 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
                <div className="w-[560px] rounded-xl border border-border bg-popover text-popover-foreground shadow-xl p-3 grid grid-cols-2 gap-1">
                  {(departments || []).slice(0, 12).map((d) => (
                    <A
                      key={d.id}
                      href={`/departments/${d.slug}`}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-secondary transition-colors"
                    >
                      <span className="h-8 w-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                        <MedIcon name={d.icon} className="w-4 h-4" />
                      </span>
                      <span className="text-[13px] font-medium truncate">{t({ en: d.nameEn, bn: d.nameBn })}</span>
                    </A>
                  ))}
                </div>
              </div>
            </div>

            {mainLinks.slice(3).map((l) => (
              <NavItem key={l.href} href={l.href} active={active === l.href}>{t(l.label)}</NavItem>
            ))}

            {/* More dropdown */}
            <div className="relative group">
              <button
                type="button"
                className={cn(
                  'text-[13.5px] font-medium px-3 py-2 rounded-lg transition-colors inline-flex items-center gap-1',
                  moreLinks.some((l) => active === l.href) ? 'text-accent bg-accent/10' : 'text-foreground/80 hover:text-accent hover:bg-secondary'
                )}
              >
                {t({ en: 'More', bn: 'আরও' })}
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute right-0 top-full pt-1 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
                <div className="w-56 rounded-xl border border-border bg-popover text-popover-foreground shadow-xl p-2">
                  {moreLinks.map((l) => (
                    <A
                      key={l.href}
                      href={l.href}
                      className={cn(
                        'block px-3 py-2 rounded-lg text-[13px] font-medium hover:bg-secondary transition-colors',
                        active === l.href && 'text-accent bg-accent/10'
                      )}
                    >
                      {t(l.label)}
                    </A>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Button asChild className="hidden sm:inline-flex gap-2 shadow-sm">
              <A href="/appointment">
                <CalendarPlus className="w-4 h-4" />
                <span className="hidden md:inline">{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট নিন' })}</span>
                <span className="md:hidden">{t({ en: 'Book', bn: 'বুক' })}</span>
              </A>
            </Button>

            {/* Mobile */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[320px] p-0 flex flex-col">
                <div className="flex items-center justify-between p-4 border-b">
                  <SheetTitle>
                    <Logo compact />
                  </SheetTitle>
                  <button onClick={() => setOpen(false)} aria-label="Close menu" className="h-8 w-8 inline-flex items-center justify-center rounded-lg hover:bg-secondary">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto scroll-slim p-4 space-y-1">
                  {mainLinks.map((l) => (
                    <A
                      key={l.href}
                      href={l.href}
                      className={cn('block px-3 py-2.5 rounded-lg text-sm font-medium', active === l.href ? 'text-accent bg-accent/10' : 'hover:bg-secondary')}
                    >
                      {t(l.label)}
                    </A>
                  ))}

                  <Collapsible open={deptOpen} onOpenChange={setDeptOpen}>
                    <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-secondary">
                      {t({ en: 'Departments', bn: 'বিভাগসমূহ' })}
                      <ChevronDown className={cn('w-4 h-4 transition-transform', deptOpen && 'rotate-180')} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-2">
                      {(departments || []).map((d) => (
                        <A key={d.id} href={`/departments/${d.slug}`} className="block px-3 py-2 rounded-lg text-[13px] text-muted-foreground hover:bg-secondary">
                          {t({ en: d.nameEn, bn: d.nameBn })}
                        </A>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>

                  <p className="pt-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{t({ en: 'More', bn: 'আরও' })}</p>
                  {moreLinks.map((l) => (
                    <A
                      key={l.href}
                      href={l.href}
                      className={cn('block px-3 py-2 rounded-lg text-[13px] font-medium', active === l.href ? 'text-accent bg-accent/10' : 'hover:bg-secondary')}
                    >
                      {t(l.label)}
                    </A>
                  ))}
                </div>
                <div className="p-4 border-t space-y-3">
                  <Button asChild className="w-full gap-2">
                    <A href="/appointment"><CalendarPlus className="w-4 h-4" />{t({ en: 'Book Appointment', bn: 'অ্যাপয়েন্টমেন্ট নিন' })}</A>
                  </Button>
                  <div className="flex items-center justify-between">
                    <LanguageSwitcher compact />
                    <A href="/patient" className="text-xs inline-flex items-center gap-1 text-muted-foreground hover:text-accent">
                      <UserRound className="w-3.5 h-3.5" />{t({ en: 'Patient Portal', bn: 'পেশেন্ট পোর্টাল' })}
                    </A>
                  </div>
                  <a
                    href={`tel:${emergencyPhone.replace(/\s/g, '')}`}
                    className="flex items-center justify-center gap-2 w-full rounded-lg bg-rose-600/10 text-rose-600 dark:text-rose-400 py-2 text-sm font-semibold"
                  >
                    <Phone className="w-4 h-4" />{t({ en: 'Emergency', bn: 'ইমার্জেন্সি' })}: {emergencyPhone}
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
