'use client'

import React, { useState } from 'react'
import { Plus, Pencil, Trash2, Star, Search, RefreshCw, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useApiData, apiPost, apiPut, apiDelete, qs } from '@/lib/api-client'
import { useLanguage, DAY_SHORT } from '@/lib/i18n'
import { Loader, EmptyState } from '@/components/medora/ui'
import { ImageField } from '@/components/medora/admin/form-fields'
import { toast } from 'sonner'
import type { Doctor, Department } from '@/lib/types'

const DEFAULT_SLOTS = '09:00,09:30,10:00,10:30,11:00,11:30,14:00,14:30,15:00,15:30,16:00,16:30'

interface DoctorFormState {
  nameEn: string; nameBn: string
  specialtyEn: string; specialtyBn: string
  designationEn: string; designationBn: string
  qualificationsEn: string; qualificationsBn: string
  bioEn: string; bioBn: string
  photo: string
  departmentId: string
  experienceYears: number
  consultationFee: number
  languages: string
  locationEn: string; locationBn: string
  rating: number
  reviewCount: number
  isFeatured: boolean
  isActive: boolean
  days: { day: number; slots: string; enabled: boolean }[]
}

function emptyForm(): DoctorFormState {
  return {
    nameEn: '', nameBn: '', specialtyEn: '', specialtyBn: '',
    designationEn: 'Senior Consultant', designationBn: 'সিনিয়র কনসালট্যান্ট',
    qualificationsEn: '', qualificationsBn: '',
    bioEn: '', bioBn: '', photo: '', departmentId: '',
    experienceYears: 10, consultationFee: 1000,
    languages: 'English, Bangla', locationEn: 'MEDORA Advanced Medical Center, Gulshan, Dhaka', locationBn: 'মেডোরা অ্যাডভান্সড মেডিকেল সেন্টার, গুলশান, ঢাকা',
    rating: 4.8, reviewCount: 120, isFeatured: false, isActive: true,
    days: Array.from({ length: 7 }, (_, d) => ({ day: d, slots: DEFAULT_SLOTS, enabled: d >= 0 && d <= 4 })),
  }
}

function doctorToForm(d: Doctor): DoctorFormState {
  const f = emptyForm()
  const arr = (v?: string[]) => (v || []).join(', ')
  return {
    nameEn: d.nameEn, nameBn: d.nameBn,
    specialtyEn: d.specialtyEn, specialtyBn: d.specialtyBn,
    designationEn: d.designationEn, designationBn: d.designationBn,
    qualificationsEn: arr(d.qualificationsEn), qualificationsBn: arr(d.qualificationsBn),
    bioEn: d.bioEn, bioBn: d.bioBn, photo: d.photo,
    departmentId: d.departmentId,
    experienceYears: d.experienceYears, consultationFee: d.consultationFee,
    languages: arr(d.languages), locationEn: d.locationEn, locationBn: d.locationBn,
    rating: d.rating, reviewCount: d.reviewCount,
    isFeatured: d.isFeatured, isActive: d.isActive,
    days: Array.from({ length: 7 }, (_, day) => {
      const s = d.schedules?.find((x) => x.day === day)
      return { day, slots: s ? s.slots.join(',') : DEFAULT_SLOTS, enabled: !!s && s.isAvailable }
    }),
  }
}

function formToPayload(f: DoctorFormState) {
  const split = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean)
  const splitLines = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean)
  return {
    nameEn: f.nameEn, nameBn: f.nameBn,
    specialtyEn: f.specialtyEn, specialtyBn: f.specialtyBn,
    designationEn: f.designationEn, designationBn: f.designationBn,
    qualificationsEn: splitLines(f.qualificationsEn),
    qualificationsBn: splitLines(f.qualificationsBn),
    bioEn: f.bioEn, bioBn: f.bioBn, photo: f.photo,
    departmentId: f.departmentId,
    experienceYears: Number(f.experienceYears), consultationFee: Number(f.consultationFee),
    languages: split(f.languages),
    locationEn: f.locationEn, locationBn: f.locationBn,
    rating: Number(f.rating), reviewCount: Number(f.reviewCount),
    isFeatured: f.isFeatured, isActive: f.isActive,
    schedules: f.days.filter((d) => d.enabled).map((d) => ({ day: d.day, slots: split(d.slots) })),
  }
}

export function AdminDoctors() {
  const { t, lang } = useLanguage()
  const { data: departments } = useApiData<Department[]>('/api/admin/departments')
  const { data: doctors, loading, refresh } = useApiData<Doctor[]>('/api/admin/doctors')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Doctor | null>(null)
  const [form, setForm] = useState<DoctorFormState>(emptyForm())
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')

  const set = <K extends keyof DoctorFormState>(k: K, v: DoctorFormState[K]) => setForm((f) => ({ ...f, [k]: v }))

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setOpen(true) }
  const openEdit = (d: Doctor) => { setEditing(d); setForm(doctorToForm(d)); setOpen(true) }

  const save = async () => {
    setBusy(true)
    try {
      const payload = formToPayload(form)
      if (editing) {
        await apiPut(`/api/admin/doctors/${editing.id}`, payload)
        toast.success(t({ en: 'Doctor updated', bn: 'ডাক্তার আপডেট হয়েছে' }))
      } else {
        await apiPost('/api/admin/doctors', payload)
        toast.success(t({ en: 'Doctor created', bn: 'ডাক্তার যোগ হয়েছে' }))
      }
      setOpen(false)
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const deactivate = async (d: Doctor) => {
    if (!confirm(t({ en: `Deactivate ${d.nameEn}? They will disappear from the public site.`, bn: `${d.nameEn} নিষ্ক্রিয় করবেন? পাবলিক সাইট থেকে সরে যাবেন।` }))) return
    try {
      await apiDelete(`/api/admin/doctors/${d.id}`)
      toast.success(t({ en: 'Doctor deactivated', bn: 'ডাক্তার নিষ্ক্রিয় হয়েছে' }))
      refresh()
    } catch (e: any) {
      toast.error(e?.message || 'Failed')
    }
  }

  const list = (doctors || []).filter((d) =>
    !q || [d.nameEn, d.nameBn, d.specialtyEn].join(' ').toLowerCase().includes(q.toLowerCase())
  )
  const deptName = (id: string) => {
    const d = (departments || []).find((x) => x.id === id)
    return d ? (lang === 'bn' ? d.nameBn : d.nameEn) : '—'
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t({ en: 'Search doctors...', bn: 'ডাক্তার খুঁজুন...' })} className="pl-9" />
        </div>
        <Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh"><RefreshCw className="w-4 h-4" /></Button>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{t({ en: 'Add Doctor', bn: 'নতুন ডাক্তার' })}</Button>
      </div>

      {loading && !doctors ? (
        <Loader />
      ) : list.length === 0 ? (
        <EmptyState icon={<Plus className="w-10 h-10" />} title={t({ en: 'No doctors yet', bn: 'এখনো কোনো ডাক্তার নেই' })} action={<Button onClick={openCreate}>{t({ en: 'Add first doctor', bn: 'প্রথম ডাক্তার যোগ করুন' })}</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="text-left font-medium px-4 py-3">{t({ en: 'Doctor', bn: 'ডাক্তার' })}</th>
                  <th className="text-left font-medium px-4 py-3 hidden md:table-cell">{t({ en: 'Department', bn: 'বিভাগ' })}</th>
                  <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">{t({ en: 'Fee', bn: 'ফি' })}</th>
                  <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">{t({ en: 'Days', bn: 'দিন' })}</th>
                  <th className="text-left font-medium px-4 py-3">{t({ en: 'Status', bn: 'স্ট্যাটাস' })}</th>
                  <th className="text-right font-medium px-4 py-3">{t({ en: 'Actions', bn: 'অ্যাকশন' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((d) => (
                  <tr key={d.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={d.photo} alt="" className="h-10 w-10 rounded-full object-cover shrink-0 bg-muted" />
                        <div>
                          <p className="font-medium inline-flex items-center gap-1.5">{lang === 'bn' ? d.nameBn : d.nameEn} {d.isFeatured && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />}</p>
                          <p className="text-xs text-muted-foreground">{lang === 'bn' ? d.specialtyBn : d.specialtyEn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">{deptName(d.departmentId)}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">৳{d.consultationFee}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs">{d.schedules?.filter((s) => s.isAvailable).length || 0} / 7</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium border ${d.isActive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/30'}`}>
                        {d.isActive ? t({ en: 'Active', bn: 'সক্রিয়' }) : t({ en: 'Inactive', bn: 'নিষ্ক্রিয়' })}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEdit(d)}><Pencil className="w-3.5 h-3.5" /></Button>
                        {d.isActive && <Button size="sm" variant="outline" className="text-rose-600" onClick={() => deactivate(d)}><Trash2 className="w-3.5 h-3.5" /></Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto scroll-slim">
          <DialogHeader>
            <DialogTitle>{editing ? t({ en: 'Edit doctor', bn: 'ডাক্তার সম্পাদনা' }) : t({ en: 'Add new doctor', bn: 'নতুন ডাক্তার যোগ করুন' })}</DialogTitle>
            <DialogDescription>{t({ en: 'All fields support English and Bangla. Availability defines real bookable slots.', bn: 'সব ফিল্ড ইংরেজি ও বাংলা সমর্থন করে। উপলব্ধতা থেকেই বুকিং স্লট তৈরি হয়।' })}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Fld label={{ en: 'Name (English)', bn: 'নাম (ইংরেজি)' }} value={form.nameEn} onChange={(v) => set('nameEn', v)} />
            <Fld label={{ en: 'Name (Bangla)', bn: 'নাম (বাংলা)' }} value={form.nameBn} onChange={(v) => set('nameBn', v)} />
            <Fld label={{ en: 'Specialty (EN)', bn: 'বিশেষত্ব (ইং)' }} value={form.specialtyEn} onChange={(v) => set('specialtyEn', v)} half />
            <Fld label={{ en: 'Specialty (BN)', bn: 'বিশেষত্ব (বাং)' }} value={form.specialtyBn} onChange={(v) => set('specialtyBn', v)} half />
            <Fld label={{ en: 'Designation (EN)', bn: 'পদবি (ইং)' }} value={form.designationEn} onChange={(v) => set('designationEn', v)} half />
            <Fld label={{ en: 'Designation (BN)', bn: 'পদবি (বাং)' }} value={form.designationBn} onChange={(v) => set('designationBn', v)} half />

            <div className="space-y-1.5 half">
              <Label>{t({ en: 'Department', bn: 'বিভাগ' })}</Label>
              <select value={form.departmentId} onChange={(e) => set('departmentId', e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">{t({ en: 'Select department', bn: 'বিভাগ নির্বাচন' })}</option>
                {(departments || []).map((d) => <option key={d.id} value={d.id}>{lang === 'bn' ? d.nameBn : d.nameEn}</option>)}
              </select>
            </div>
            <NumFld label={{ en: 'Experience (years)', bn: 'অভিজ্ঞতা (বছর)' }} value={form.experienceYears} onChange={(v) => set('experienceYears', v)} half />
            <NumFld label={{ en: 'Consultation fee (৳)', bn: 'পরামর্শ ফি (৳)' }} value={form.consultationFee} onChange={(v) => set('consultationFee', v)} half />

            <Fld label={{ en: 'Qualifications (EN, comma separated)', bn: 'যোগ্যতা (ইং, কমা দিয়ে)' }} value={form.qualificationsEn} onChange={(v) => set('qualificationsEn', v)} half placeholder={{ en: 'MBBS, FCPS (Cardiology)', bn: '' }} />
            <Fld label={{ en: 'Qualifications (BN)', bn: 'যোগ্যতা (বাং)' }} value={form.qualificationsBn} onChange={(v) => set('qualificationsBn', v)} half />
            <Fld label={{ en: 'Languages spoken', bn: 'ভাষা' }} value={form.languages} onChange={(v) => set('languages', v)} half />
            <NumFld label={{ en: 'Rating (0-5)', bn: 'রেটিং (০-৫)' }} value={form.rating} onChange={(v) => set('rating', v)} half />
            <Fld label={{ en: 'Location (EN)', bn: 'চেম্বার (ইং)' }} value={form.locationEn} onChange={(v) => set('locationEn', v)} half />
            <Fld label={{ en: 'Location (BN)', bn: 'চেম্বার (বাং)' }} value={form.locationBn} onChange={(v) => set('locationBn', v)} half />

            <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <AreaFld label={{ en: 'Biography (English)', bn: 'জীবনবৃত্তান্ত (ইং)' }} value={form.bioEn} onChange={(v) => set('bioEn', v)} rows={4} />
              <AreaFld label={{ en: 'Biography (Bangla)', bn: 'জীবনবৃত্তান্ত (বাং)' }} value={form.bioBn} onChange={(v) => set('bioBn', v)} rows={4} />
            </div>

            <div className="col-span-full"><ImageField value={form.photo} onChange={(v) => set('photo', v)} label={t({ en: 'Profile photo', bn: 'প্রোফাইল ছবি' })} /></div>

            {/* Weekly schedule editor */}
            <div className="col-span-full">
              <Label className="mb-2 block">{t({ en: 'Weekly availability — this defines the real bookable slots', bn: 'সাপ্তাহিক উপলব্ধতা — এখান থেকেই বুকিং স্লট তৈরি হয়' })}</Label>
              <div className="space-y-2">
                {form.days.map((d, i) => (
                  <div key={d.day} className={`rounded-lg border p-3 ${d.enabled ? 'border-accent/40 bg-accent/5' : 'opacity-60'}`}>
                    <div className="flex items-center gap-3">
                      <Switch checked={d.enabled} onCheckedChange={(v) => set('days', form.days.map((x, xi) => xi === i ? { ...x, enabled: v } : x))} />
                      <span className="font-medium text-sm w-16">{DAY_SHORT[lang][d.day]}</span>
                      <Input
                        value={d.slots}
                        onChange={(e) => set('days', form.days.map((x, xi) => xi === i ? { ...x, slots: e.target.value } : x))}
                        placeholder="09:00,09:30,..."
                        className="flex-1 font-mono text-xs"
                        disabled={!d.enabled}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-full grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>{t({ en: 'Featured', bn: 'ফিচার্ড' })}</Label>
                <Switch checked={form.isFeatured} onCheckedChange={(v) => set('isFeatured', v)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>{t({ en: 'Active (visible)', bn: 'সক্রিয় (দৃশ্যমান)' })}</Label>
                <Switch checked={form.isActive} onCheckedChange={(v) => set('isActive', v)} />
              </div>
              <NumFld label={{ en: 'Reviews count', bn: 'রিভিউ সংখ্যা' }} value={form.reviewCount} onChange={(v) => set('reviewCount', v)} />
            </div>

            <div className="col-span-full flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>{t({ en: 'Cancel', bn: 'বাতিল' })}</Button>
              <Button onClick={save} disabled={busy} className="gap-2">
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? t({ en: 'Save changes', bn: 'সংরক্ষণ' }) : t({ en: 'Create doctor', bn: 'ডাক্তার তৈরি করুন' })}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Fld({ label, value, onChange, half, placeholder }: { label: { en: string; bn: string }; value: string; onChange: (v: string) => void; half?: boolean; placeholder?: { en: string; bn: string } }) {
  const { t } = useLanguage()
  return (
    <div className={`space-y-1.5 ${half ? '' : 'col-span-full'}`}>
      <Label>{t(label)}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ? t(placeholder) : ''} />
    </div>
  )
}

function NumFld({ label, value, onChange, half }: { label: { en: string; bn: string }; value: number; onChange: (v: number) => void; half?: boolean }) {
  const { t } = useLanguage()
  return (
    <div className={`space-y-1.5 ${half ? '' : 'col-span-full'}`}>
      <Label>{t(label)}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

function AreaFld({ label, value, onChange, rows }: { label: { en: string; bn: string }; value: string; onChange: (v: string) => void; rows?: number }) {
  const { t } = useLanguage()
  return (
    <div className="space-y-1.5">
      <Label>{t(label)}</Label>
      <textarea
        rows={rows || 3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  )
}
