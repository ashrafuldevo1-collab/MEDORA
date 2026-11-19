'use client'

import React, { useState } from 'react'
import { Plus, Pencil, Eye, EyeOff, RefreshCw, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useApiData, apiPost, apiPut, apiDelete } from '@/lib/api-client'
import { useLanguage } from '@/lib/i18n'
import { Loader, EmptyState, MedIcon } from '@/components/medora/ui'
import { ImageField } from '@/components/medora/admin/form-fields'
import { toast } from 'sonner'
import type { Department } from '@/lib/types'

interface DeptForm {
  nameEn: string; nameBn: string
  taglineEn: string; taglineBn: string
  descEn: string; descBn: string
  icon: string
  image: string
  servicesEn: string[]; servicesBn: string[]
  highlightsEn: string[]; highlightsBn: string[]
  order: number
  isActive: boolean
}

const ICON_OPTIONS = ['HeartPulse', 'Brain', 'Bone', 'Baby', 'Stethoscope', 'Eye', 'Ear', 'FlaskConical', 'ScanLine', 'Pill', 'Microscope', 'Dna', 'Ambulance', 'Activity', 'Lungs', 'Kidney', 'Smile', 'Ribbon', 'Waves', 'Syringe']

function emptyForm(): DeptForm {
  return {
    nameEn: '', nameBn: '', taglineEn: '', taglineBn: '',
    descEn: '', descBn: '', icon: 'Stethoscope', image: '',
    servicesEn: [], servicesBn: [], highlightsEn: [], highlightsBn: [],
    order: 99, isActive: true,
  }
}

export function AdminDepartments() {
  const { t, lang } = useLanguage()
  const { data, loading, refresh } = useApiData<Department[]>('/api/admin/departments')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState<DeptForm>(emptyForm())
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof DeptForm>(k: K, v: DeptForm[K]) => setForm((f) => ({ ...f, [k]: v }))

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setOpen(true) }
  const openEdit = (d: Department) => {
    setEditing(d)
    setForm({
      nameEn: d.nameEn, nameBn: d.nameBn, taglineEn: d.taglineEn, taglineBn: d.taglineBn,
      descEn: d.descEn, descBn: d.descBn, icon: d.icon, image: d.image,
      servicesEn: d.servicesEn, servicesBn: d.servicesBn,
      highlightsEn: d.highlightsEn, highlightsBn: d.highlightsBn,
      order: d.order, isActive: d.isActive,
    })
    setOpen(true)
  }

  const save = async () => {
    setBusy(true)
    try {
      if (editing) {
        await apiPut(`/api/admin/departments/${editing.id}`, form)
        toast.success(t({ en: 'Department updated', bn: 'বিভাগ আপডেট হয়েছে' }))
      } else {
        await apiPost('/api/admin/departments', form)
        toast.success(t({ en: 'Department created', bn: 'বিভাগ তৈরি হয়েছে' }))
      }
      setOpen(false)
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const hide = async (d: Department) => {
    try {
      await apiDelete(`/api/admin/departments/${d.id}`)
      toast.success(t({ en: 'Department hidden', bn: 'বিভাগ লুকানো হয়েছে' }))
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Failed')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{t({ en: 'Departments power navigation, booking and public pages.', bn: 'বিভাগগুলো নেভিগেশন, বুকিং ও পাবলিক পেজ চালায়।' })}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh"><RefreshCw className="w-4 h-4" /></Button>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{t({ en: 'Add Department', bn: 'নতুন বিভাগ' })}</Button>
        </div>
      </div>

      {loading && !data ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data || []).map((d) => (
            <Card key={d.id} className={`overflow-hidden p-0 gap-0 ${!d.isActive ? 'opacity-60' : ''}`}>
              <div className="relative h-28 bg-muted">
                <img src={d.image} alt="" className="h-full w-full object-cover" />
                <span className="absolute top-2 right-2 h-9 w-9 rounded-lg bg-white/95 dark:bg-[#101b2d]/95 text-accent flex items-center justify-center shadow">
                  <MedIcon name={d.icon} className="w-4.5 h-4.5" />
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{lang === 'bn' ? d.nameBn : d.nameEn}</h3>
                    <p className="text-xs text-muted-foreground">{d.doctorCount ?? 0} {t({ en: 'doctors', bn: 'ডাক্তার' })} · /{d.slug}</p>
                  </div>
                  {!d.isActive && <span className="text-[11px] rounded-full border border-zinc-400/40 px-2 py-0.5 text-zinc-500">{t({ en: 'Hidden', bn: 'লুকানো' })}</span>}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => openEdit(d)}><Pencil className="w-3.5 h-3.5" />{t({ en: 'Edit', bn: 'সম্পাদনা' })}</Button>
                  {d.isActive && <Button size="sm" variant="outline" className="gap-1.5 text-rose-600" onClick={() => hide(d)}><EyeOff className="w-3.5 h-3.5" /></Button>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto scroll-slim">
          <DialogHeader>
            <DialogTitle>{editing ? t({ en: 'Edit department', bn: 'বিভাগ সম্পাদনা' }) : t({ en: 'Add department', bn: 'নতুন বিভাগ' })}</DialogTitle>
            <DialogDescription>{t({ en: 'Bilingual content, icon, image and services list.', bn: 'দ্বিভাষিক কনটেন্ট, আইকন, ছবি ও সেবার তালিকা।' })}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>{t({ en: 'Name (EN)', bn: 'নাম (ইং)' })}</Label><Input value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Name (BN)', bn: 'নাম (বাং)' })}</Label><Input value={form.nameBn} onChange={(e) => set('nameBn', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Tagline (EN)', bn: 'ট্যাগলাইন (ইং)' })}</Label><Input value={form.taglineEn} onChange={(e) => set('taglineEn', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Tagline (BN)', bn: 'ট্যাগলাইন (বাং)' })}</Label><Input value={form.taglineBn} onChange={(e) => set('taglineBn', e.target.value)} /></div>
            <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>{t({ en: 'Description (EN)', bn: 'বর্ণনা (ইং)' })}</Label><Textarea rows={4} value={form.descEn} onChange={(e) => set('descEn', e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t({ en: 'Description (BN)', bn: 'বর্ণনা (বাং)' })}</Label><Textarea rows={4} value={form.descBn} onChange={(e) => set('descBn', e.target.value)} /></div>
            </div>
            <div className="col-span-full"><ImageField value={form.image} onChange={(v) => set('image', v)} label={t({ en: 'Department image', bn: 'বিভাগের ছবি' })} /></div>
            <div className="space-y-1.5">
              <Label>{t({ en: 'Icon', bn: 'আইকন' })}</Label>
              <select value={form.icon} onChange={(e) => set('icon', e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {ICON_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="space-y-1.5"><Label>{t({ en: 'Display order', bn: 'প্রদর্শন ক্রম' })}</Label><Input type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Services (EN, one per line)', bn: 'সেবা (ইং, প্রতি লাইনে)' })}</Label><Textarea rows={4} value={form.servicesEn.join('\n')} onChange={(e) => set('servicesEn', e.target.value.split('\n').filter(Boolean))} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Services (BN)', bn: 'সেবা (বাং)' })}</Label><Textarea rows={4} value={form.servicesBn.join('\n')} onChange={(e) => set('servicesBn', e.target.value.split('\n').filter(Boolean))} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Highlights (EN)', bn: 'হাইলাইট (ইং)' })}</Label><Textarea rows={3} value={form.highlightsEn.join('\n')} onChange={(e) => set('highlightsEn', e.target.value.split('\n').filter(Boolean))} /></div>
            <div className="space-y-1.5"><Label>{t({ en: 'Highlights (BN)', bn: 'হাইলাইট (বাং)' })}</Label><Textarea rows={3} value={form.highlightsBn.join('\n')} onChange={(e) => set('highlightsBn', e.target.value.split('\n').filter(Boolean))} /></div>
            <div className="col-span-full flex items-center justify-between rounded-lg border p-3">
              <Label>{t({ en: 'Active (visible on site)', bn: 'সক্রিয় (সাইটে দৃশ্যমান)' })}</Label>
              <Switch checked={form.isActive} onCheckedChange={(v) => set('isActive', v)} />
            </div>
            <div className="col-span-full flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>{t({ en: 'Cancel', bn: 'বাতিল' })}</Button>
              <Button onClick={save} disabled={busy} className="gap-2">
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? t({ en: 'Save changes', bn: 'সংরক্ষণ' }) : t({ en: 'Create', bn: 'তৈরি করুন' })}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
