'use client'

import React, { useState } from 'react'
import { Plus, Pencil, Trash2, RefreshCw, Loader2, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useApiData, apiPost, apiPut, apiDelete } from '@/lib/api-client'
import { useLanguage } from '@/lib/i18n'
import { Loader, EmptyState } from '@/components/medora/ui'
import { FieldRenderer, type FieldDef } from '@/components/medora/admin/form-fields'
import { toast } from 'sonner'

const EN = (en: string, bn: string) => ({ en, bn })

interface EntityConfig {
  fields: FieldDef[]
  title: (row: Record<string, unknown>) => string
  subtitle?: (row: Record<string, unknown>) => string
  thumb?: (row: Record<string, unknown>) => string | undefined
  badge?: (row: Record<string, unknown>) => string | undefined
}

const CONTENT_CONFIG: Record<string, EntityConfig> = {
  services: {
    fields: [
      { key: 'titleEn', label: EN('Title (EN)', 'শিরোনাম (ইং)'), type: 'text', half: true },
      { key: 'titleBn', label: EN('Title (BN)', 'শিরোনাম (বাং)'), type: 'text', half: true },
      { key: 'descEn', label: EN('Description (EN)', 'বর্ণনা (ইং)'), type: 'textarea' },
      { key: 'descBn', label: EN('Description (BN)', 'বর্ণনা (বাং)'), type: 'textarea' },
      { key: 'icon', label: EN('Lucide icon name', 'লুসাইড আইকন'), type: 'text', half: true, placeholder: EN('e.g. ScanLine, FlaskConical', 'যেমন ScanLine') },
      { key: 'category', label: EN('Category', 'ক্যাটাগরি'), type: 'select', options: ['GENERAL', 'DIAGNOSTIC', 'EMERGENCY'], half: true },
      { key: 'image', label: EN('Image (optional)', 'ছবি (ঐচ্ছিক)'), type: 'image' },
      { key: 'order', label: EN('Display order', 'প্রদর্শন ক্রম'), type: 'number', half: true },
      { key: 'isActive', label: EN('Active', 'সক্রিয়'), type: 'switch', half: true },
    ],
    title: (r) => String(r.titleEn || ''),
    subtitle: (r) => String(r.descEn || ''),
    thumb: (r) => (r.image as string) || undefined,
    badge: (r) => String(r.category || ''),
  },
  packages: {
    fields: [
      { key: 'nameEn', label: EN('Name (EN)', 'নাম (ইং)'), type: 'text', half: true },
      { key: 'nameBn', label: EN('Name (BN)', 'নাম (বাং)'), type: 'text', half: true },
      { key: 'descEn', label: EN('Description (EN)', 'বর্ণনা (ইং)'), type: 'textarea' },
      { key: 'descBn', label: EN('Description (BN)', 'বর্ণনা (বাং)'), type: 'textarea' },
      { key: 'price', label: EN('Price (৳)', 'মূল্য (৳)'), type: 'number', half: true },
      { key: 'originalPrice', label: EN('Original price (৳)', 'মূল মূল্য (৳)'), type: 'number', half: true },
      { key: 'featuresEn', label: EN('Features (EN, one per line)', 'ফিচার (ইং)'), type: 'list' },
      { key: 'featuresBn', label: EN('Features (BN, one per line)', 'ফিচার (বাং)'), type: 'list' },
      { key: 'image', label: EN('Cover image', 'প্রচ্ছদ'), type: 'image' },
      { key: 'isPopular', label: EN('Mark as popular', 'জনপ্রিয় করুন'), type: 'switch', half: true },
      { key: 'order', label: EN('Display order', 'প্রদর্শন ক্রম'), type: 'number', half: true },
      { key: 'isActive', label: EN('Active', 'সক্রিয়'), type: 'switch', half: true },
    ],
    title: (r) => String(r.nameEn || ''),
    subtitle: (r) => String(r.descEn || ''),
    thumb: (r) => String(r.image || ''),
    badge: (r) => (r.isPopular ? 'POPULAR' : undefined),
  },
  testimonials: {
    fields: [
      { key: 'patientName', label: EN('Patient name', 'রোগীর নাম'), type: 'text', half: true },
      { key: 'rating', label: EN('Rating (1-5)', 'রেটিং (১-৫)'), type: 'number', half: true },
      { key: 'locationEn', label: EN('Location (EN)', 'এলাকা (ইং)'), type: 'text', half: true },
      { key: 'locationBn', label: EN('Location (BN)', 'এলাকা (বাং)'), type: 'text', half: true },
      { key: 'contentEn', label: EN('Testimonial (EN)', 'মন্তব্য (ইং)'), type: 'textarea', rows: 4 },
      { key: 'contentBn', label: EN('Testimonial (BN)', 'মন্তব্য (বাং)'), type: 'textarea', rows: 4 },
      { key: 'photo', label: EN('Photo (optional)', 'ছবি (ঐচ্ছিক)'), type: 'image' },
      { key: 'order', label: EN('Display order', 'প্রদর্শন ক্রম'), type: 'number', half: true },
      { key: 'isActive', label: EN('Active', 'সক্রিয়'), type: 'switch', half: true },
    ],
    title: (r) => String(r.patientName || ''),
    subtitle: (r) => String(r.contentEn || ''),
    thumb: (r) => (r.photo as string) || undefined,
    badge: (r) => `${r.rating}★`,
  },
  articles: {
    fields: [
      { key: 'titleEn', label: EN('Title (EN)', 'শিরোনাম (ইং)'), type: 'text' },
      { key: 'titleBn', label: EN('Title (BN)', 'শিরোনাম (বাং)'), type: 'text' },
      { key: 'categoryEn', label: EN('Category (EN)', 'ক্যাটাগরি (ইং)'), type: 'text', half: true },
      { key: 'categoryBn', label: EN('Category (BN)', 'ক্যাটাগরি (বাং)'), type: 'text', half: true },
      { key: 'excerptEn', label: EN('Excerpt (EN)', 'সারসংক্ষেপ (ইং)'), type: 'textarea', rows: 2 },
      { key: 'excerptBn', label: EN('Excerpt (BN)', 'সারসংক্ষেপ (বাং)'), type: 'textarea', rows: 2 },
      { key: 'contentEn', label: EN('Content (EN)', 'কনটেন্ট (ইং)'), type: 'html', rows: 9 },
      { key: 'contentBn', label: EN('Content (BN)', 'কনটেন্ট (বাং)'), type: 'html', rows: 9 },
      { key: 'author', label: EN('Author', 'লেখক'), type: 'text', half: true },
      { key: 'readMinutes', label: EN('Read minutes', 'পড়ার সময় (মিনিট)'), type: 'number', half: true },
      { key: 'image', label: EN('Cover image', 'প্রচ্ছদ'), type: 'image' },
      { key: 'isFeatured', label: EN('Featured', 'ফিচার্ড'), type: 'switch', half: true },
      { key: 'isActive', label: EN('Active', 'সক্রিয়'), type: 'switch', half: true },
    ],
    title: (r) => String(r.titleEn || ''),
    subtitle: (r) => String(r.excerptEn || ''),
    thumb: (r) => String(r.image || ''),
    badge: (r) => String(r.categoryEn || ''),
  },
  gallery: {
    fields: [
      { key: 'titleEn', label: EN('Title (EN)', 'শিরোনাম (ইং)'), type: 'text', half: true },
      { key: 'titleBn', label: EN('Title (BN)', 'শিরোনাম (বাং)'), type: 'text', half: true },
      { key: 'categoryEn', label: EN('Category (EN)', 'ক্যাটাগরি (ইং)'), type: 'text', half: true },
      { key: 'categoryBn', label: EN('Category (BN)', 'ক্যাটাগরি (বাং)'), type: 'text', half: true },
      { key: 'image', label: EN('Image', 'ছবি'), type: 'image' },
      { key: 'order', label: EN('Display order', 'প্রদর্শন ক্রম'), type: 'number', half: true },
      { key: 'isActive', label: EN('Active', 'সক্রিয়'), type: 'switch', half: true },
    ],
    title: (r) => String(r.titleEn || ''),
    thumb: (r) => String(r.image || ''),
    badge: (r) => String(r.categoryEn || ''),
  },
}

const EN_BN_LABELS: Record<string, { en: string; bn: string }> = {
  services: { en: 'Medical Services', bn: 'মেডিকেল সেবা' },
  packages: { en: 'Health Packages', bn: 'স্বাস্থ্য প্যাকেজ' },
  testimonials: { en: 'Testimonials', bn: 'প্রশংসাপত্র' },
  articles: { en: 'Medical Articles', bn: 'মেডিকেল নিবন্ধ' },
  gallery: { en: 'Gallery', bn: 'গ্যালারি' },
}

export function AdminContent({ entity }: { entity: string }) {
  const { t } = useLanguage()
  const config = CONTENT_CONFIG[entity]
  const { data, loading, refresh } = useApiData<Record<string, unknown>[]>(`/api/admin/content/${entity}`)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState(false)

  if (!config) return null

  const openCreate = () => {
    const init: Record<string, unknown> = { isActive: true, order: 99, rating: 5, readMinutes: 4, category: 'GENERAL' }
    setForm(init)
    setEditingId(null)
    setOpen(true)
  }
  const openEdit = (row: Record<string, unknown>) => {
    setForm({ ...row })
    setEditingId(String(row.id))
    setOpen(true)
  }

  const save = async () => {
    setBusy(true)
    try {
      if (editingId) {
        await apiPut(`/api/admin/content/${entity}/${editingId}`, form)
        toast.success(t({ en: 'Saved', bn: 'সংরক্ষিত হয়েছে' }))
      } else {
        await apiPost(`/api/admin/content/${entity}`, form)
        toast.success(t({ en: 'Created', bn: 'তৈরি হয়েছে' }))
      }
      setOpen(false)
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (row: Record<string, unknown>) => {
    if (!confirm(t({ en: 'Delete this item?', bn: 'এই আইটেম মুছবেন?' }))) return
    try {
      await apiDelete(`/api/admin/content/${entity}/${String(row.id)}`)
      toast.success(t({ en: 'Deleted', bn: 'মুছে ফেলা হয়েছে' }))
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Failed')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{(data || []).length} {t({ en: 'items', bn: 'আইটেম' })}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh"><RefreshCw className="w-4 h-4" /></Button>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{t({ en: 'Add New', bn: 'নতুন যোগ করুন' })}</Button>
        </div>
      </div>

      {loading && !data ? (
        <Loader />
      ) : (data || []).length === 0 ? (
        <EmptyState title={t({ en: 'Nothing here yet', bn: 'এখনো কিছু নেই' })} action={<Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{t({ en: 'Add first item', bn: 'প্রথম আইটেম যোগ করুন' })}</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data || []).map((row) => (
            <Card key={String(row.id)} className={`p-4 ${row.isActive === false ? 'opacity-60' : ''}`}>
              <div className="flex items-start gap-3">
                {config.thumb?.(row) ? <img src={config.thumb!(row)!} alt="" className="h-14 w-20 rounded-lg object-cover bg-muted shrink-0" /> : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">{config.title(row)}</h3>
                    {config.badge?.(row) && <Badge variant="outline" className="text-[10px] shrink-0">{config.badge(row)}</Badge>}
                  </div>
                  {config.subtitle && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{config.subtitle(row)}</p>}
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => openEdit(row)}><Pencil className="w-3.5 h-3.5" />{t({ en: 'Edit', bn: 'সম্পাদনা' })}</Button>
                <Button size="sm" variant="outline" className="text-rose-600" onClick={() => remove(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto scroll-slim">
          <DialogHeader>
            <DialogTitle>{editingId ? t({ en: 'Edit', bn: 'সম্পাদনা' }) : t({ en: 'Add', bn: 'যোগ করুন' })} {t(EN_BN_LABELS[entity])}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.fields.map((def) => (
              <FieldRenderer key={def.key} def={def} value={form[def.key]} onChange={(v) => setForm((f) => ({ ...f, [def.key]: v }))} />
            ))}
            <div className="col-span-full flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>{t({ en: 'Cancel', bn: 'বাতিল' })}</Button>
              <Button onClick={save} disabled={busy} className="gap-2">
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                {t({ en: 'Save', bn: 'সংরক্ষণ' })}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
