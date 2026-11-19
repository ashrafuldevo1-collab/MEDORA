'use client'

import React, { useEffect, useState } from 'react'
import { Save, Loader2, BellRing, CheckCheck, ScrollText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useApiData, apiPut, apiPatch, qs } from '@/lib/api-client'
import { useLanguage, formatDateTime } from '@/lib/i18n'
import { Loader, EmptyState } from '@/components/medora/ui'
import { ImageField } from '@/components/medora/admin/form-fields'
import { toast } from 'sonner'
import type { SiteSettings, SiteNotification, ActivityLogEntry } from '@/lib/types'


interface SettingRow { key: string; valueEn?: string; valueBn?: string; value?: string; group: string }

const BILINGUAL_FIELDS: { key: string; group: string; label: { en: string; bn: string } }[] = [
  { key: 'hospitalNameEn', group: 'BRAND', label: { en: 'Hospital name (EN)', bn: 'হাসপাতালের নাম (ইং)' } },
  { key: 'hospitalNameBn', group: 'BRAND', label: { en: 'Hospital name (BN)', bn: 'হাসপাতালের নাম (বাং)' } },
  { key: 'taglineEn', group: 'BRAND', label: { en: 'Tagline (EN)', bn: 'ট্যাগলাইন (ইং)' } },
  { key: 'taglineBn', group: 'BRAND', label: { en: 'Tagline (BN)', bn: 'ট্যাগলাইন (বাং)' } },
  { key: 'footerAboutEn', group: 'BRAND', label: { en: 'Footer about (EN)', bn: 'ফুটার পরিচিতি (ইং)' } },
  { key: 'footerAboutBn', group: 'BRAND', label: { en: 'Footer about (BN)', bn: 'ফুটার পরিচিতি (বাং)' } },
  { key: 'heroBadgeEn', group: 'HERO', label: { en: 'Hero badge (EN)', bn: 'হিরো ব্যাজ (ইং)' } },
  { key: 'heroBadgeBn', group: 'HERO', label: { en: 'Hero badge (BN)', bn: 'হিরো ব্যাজ (বাং)' } },
  { key: 'heroTitleEn', group: 'HERO', label: { en: 'Hero title (EN)', bn: 'হিরো শিরোনাম (ইং)' } },
  { key: 'heroTitleBn', group: 'HERO', label: { en: 'Hero title (BN)', bn: 'হিরো শিরোনাম (বাং)' } },
  { key: 'heroSubtitleEn', group: 'HERO', label: { en: 'Hero subtitle (EN)', bn: 'হিরো সাবটাইটেল (ইং)' } },
  { key: 'heroSubtitleBn', group: 'HERO', label: { en: 'Hero subtitle (BN)', bn: 'হিরো সাবটাইটেল (বাং)' } },
  { key: 'addressEn', group: 'CONTACT', label: { en: 'Address (EN)', bn: 'ঠিকানা (ইং)' } },
  { key: 'addressBn', group: 'CONTACT', label: { en: 'Address (BN)', bn: 'ঠিকানা (বাং)' } },
  { key: 'contactPhone', group: 'CONTACT', label: { en: 'Contact phone', bn: 'যোগাযোগ ফোন' } },
  { key: 'emergencyPhone', group: 'CONTACT', label: { en: 'Emergency hotline', bn: 'ইমার্জেন্সি হটলাইন' } },
  { key: 'contactEmail', group: 'CONTACT', label: { en: 'Email', bn: 'ইমেইল' } },
  { key: 'openingHoursEn', group: 'HOURS', label: { en: 'Opening hours (EN)', bn: 'খোলার সময় (ইং)' } },
  { key: 'openingHoursBn', group: 'HOURS', label: { en: 'Opening hours (BN)', bn: 'খোলার সময় (বাং)' } },
  { key: 'seoTitle', group: 'SEO', label: { en: 'SEO title', bn: 'SEO শিরোনাম' } },
  { key: 'seoDescription', group: 'SEO', label: { en: 'SEO description', bn: 'SEO বর্ণনা' } },
  { key: 'socialFacebook', group: 'SOCIAL', label: { en: 'Facebook URL', bn: 'ফেসবুক লিংক' } },
  { key: 'socialInstagram', group: 'SOCIAL', label: { en: 'Instagram URL', bn: 'ইনস্টাগ্রাম লিংক' } },
  { key: 'socialTwitter', group: 'SOCIAL', label: { en: 'Twitter/X URL', bn: 'টুইটার লিংক' } },
  { key: 'socialYoutube', group: 'SOCIAL', label: { en: 'YouTube URL', bn: 'ইউটিউব লিংক' } },
  { key: 'socialLinkedin', group: 'SOCIAL', label: { en: 'LinkedIn URL', bn: 'লিংকডইন লিংক' } },
]

const IMAGE_FIELDS: { key: string; label: { en: string; bn: string } }[] = [
  { key: 'heroImage', label: { en: 'Hero banner image', bn: 'হিরো ব্যানার ছবি' } },
]

const GROUP_TITLES: Record<string, { en: string; bn: string }> = {
  BRAND: { en: 'Brand Identity', bn: 'ব্র্যান্ড পরিচিতি' },
  HERO: { en: 'Homepage Hero', bn: 'হোমপেজ হিরো' },
  CONTACT: { en: 'Contact Information', bn: 'যোগাযোগ তথ্য' },
  HOURS: { en: 'Opening Hours', bn: 'খোলার সময়' },
  SEO: { en: 'SEO Metadata', bn: 'SEO মেটাডেটা' },
  SOCIAL: { en: 'Social Media', bn: 'সোশ্যাল মিডিয়া' },
}

export function AdminSettings() {
  const { t } = useLanguage()
  const { data: rows, loading, refresh } = useApiData<SettingRow[]>('/api/admin/settings')
  const [values, setValues] = useState<Record<string, { valueEn?: string; valueBn?: string; value?: string }>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (rows) {
      const v: Record<string, { valueEn?: string; valueBn?: string; value?: string }> = {}
      for (const r of rows) v[r.key] = { valueEn: r.valueEn, valueBn: r.valueBn, value: r.value }
      setValues(v)
    }
  }, [rows])

  const setField = (key: string, part: 'valueEn' | 'valueBn' | 'value', val?: string) =>
    setValues((prev) => ({ ...prev, [key]: { ...prev[key], [part]: val } }))

  const save = async () => {
    setBusy(true)
    try {
      const settings = Object.entries(values)
        .filter(([key]) => key !== 'key')
        .map(([key, v]) => ({ key, ...v, group: rows?.find((r) => r.key === key)?.group || 'GENERAL' }))
      await apiPut('/api/admin/settings', { settings })
      toast.success(t({ en: 'Settings saved', bn: 'সেটিংস সংরক্ষিত হয়েছে' }))
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  if (loading && !rows) return <Loader />

  const groups = Array.from(new Set(BILINGUAL_FIELDS.map((f) => f.group)))

  return (
    <div className="space-y-5 max-w-4xl">
      {groups.map((g) => (
        <Card key={g}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t(GROUP_TITLES[g])}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BILINGUAL_FIELDS.filter((f) => f.group === g).map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label>{t(f.label)}</Label>
                <Input value={values[f.key]?.valueEn ?? ''} onChange={(e) => setField(f.key, 'valueEn', e.target.value)} placeholder="English" />
                <Input value={values[f.key]?.valueBn ?? ''} onChange={(e) => setField(f.key, 'valueBn', e.target.value)} placeholder="বাংলা" className="font-bangla" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t({ en: 'Media', bn: 'মিডিয়া' })}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {IMAGE_FIELDS.map((f) => (
            <ImageField key={f.key} label={t(f.label)} value={values[f.key]?.value ?? ''} onChange={(v) => setField(f.key, 'value', v)} />
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end sticky bottom-4">
        <Button onClick={save} disabled={busy} className="gap-2 shadow-lg">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {t({ en: 'Save all settings', bn: 'সব সেটিংস সংরক্ষণ' })}
        </Button>
      </div>
    </div>
  )
}

export function AdminNotifications() {
  const { t, lang } = useLanguage()
  const { data, loading, refresh } = useApiData<{ notifications: SiteNotification[]; unread: number }>('/api/admin/notifications')

  const markAll = async () => {
    try {
      await apiPatch('/api/admin/notifications', {})
      refresh()
      toast.success(t({ en: 'All marked as read', bn: 'সব পড়া হিসেবে চিহ্নিত' }))
    } catch (e: any) {
      toast.error(e?.message || 'Failed')
    }
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{data?.unread || 0} {t({ en: 'unread', bn: 'অপঠিত' })}</p>
        <Button variant="outline" className="gap-2" onClick={markAll}><CheckCheck className="w-4 h-4" />{t({ en: 'Mark all read', bn: 'সব পড়া হিসেবে চিহ্নিত করুন' })}</Button>
      </div>
      {loading && !data ? <Loader /> : (data?.notifications || []).length === 0 ? (
        <EmptyState icon={<BellRing className="w-10 h-10" />} title={t({ en: 'No notifications', bn: 'কোনো নোটিফিকেশন নেই' })} />
      ) : (
        <div className="space-y-2.5">
          {data!.notifications.map((n) => (
            <Card key={n.id} className={`p-4 ${!n.isRead ? 'border-l-4 border-l-accent' : 'opacity-70'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-sm">{t({ en: n.titleEn, bn: n.titleBn })}</p>
                  <p className="text-[13px] text-muted-foreground mt-1">{t({ en: n.bodyEn, bn: n.bodyBn })}</p>
                </div>
                <time className="text-[11px] text-muted-foreground shrink-0">{formatDateTime(n.createdAt, lang)}</time>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export function AdminActivity() {
  const { t, lang } = useLanguage()
  const { data, loading } = useApiData<ActivityLogEntry[]>('/api/admin/activity' + qs({ limit: 150 }))

  if (loading && !data) return <Loader />

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto scroll-slim max-h-[70vh] overflow-y-auto scroll-slim">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-muted-foreground sticky top-0">
            <tr>
              <th className="text-left font-medium px-4 py-3">{t({ en: 'Actor', bn: 'অভিনেতা' })}</th>
              <th className="text-left font-medium px-4 py-3">{t({ en: 'Action', bn: 'কার্যক্রম' })}</th>
              <th className="text-left font-medium px-4 py-3">{t({ en: 'Entity', bn: 'এনটিটি' })}</th>
              <th className="text-left font-medium px-4 py-3 hidden md:table-cell">{t({ en: 'Details', bn: 'বিবরণ' })}</th>
              <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">{t({ en: 'When', bn: 'সময়' })}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(data || []).map((l) => (
              <tr key={l.id} className="hover:bg-muted/40">
                <td className="px-4 py-2.5 font-medium text-[13px]">{l.actor}</td>
                <td className="px-4 py-2.5"><span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium">{l.action}</span></td>
                <td className="px-4 py-2.5 text-[13px]">{l.entity}</td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground hidden md:table-cell max-w-xs truncate">{l.details}</td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground hidden lg:table-cell">{formatDateTime(l.createdAt, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
