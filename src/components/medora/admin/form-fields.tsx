'use client'

import React, { useRef, useState } from 'react'
import { Upload, Loader2, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { apiPost } from '@/lib/api-client'
import { useLanguage } from '@/lib/i18n'
import type { Bilingual } from '@/lib/types'
import { toast } from 'sonner'

export interface FieldDef {
  key: string
  label: Bilingual
  type: 'text' | 'textarea' | 'number' | 'switch' | 'image' | 'list' | 'select' | 'password' | 'html'
  options?: string[]
  placeholder?: Bilingual
  half?: boolean
  rows?: number
}

export function ImageField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const { t } = useLanguage()
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const doUpload = async (file: File) => {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd, credentials: 'same-origin' })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || 'Upload failed')
      onChange(json.data.url)
      toast.success(t({ en: 'Image uploaded', bn: 'ছবি আপলোড হয়েছে' }))
    } catch (e: any) {
      toast.error(e?.message || t({ en: 'Upload failed', bn: 'আপলোড ব্যর্থ' }))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2 items-start">
        <div className="relative h-16 w-24 rounded-lg border bg-muted overflow-hidden shrink-0">
          {value ? <img src={value} alt={label || 'preview'} className="h-full w-full object-cover" /> : null}
        </div>
        <div className="flex-1 space-y-2">
          <Input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://... or /uploads/..." />
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {t({ en: 'Upload', bn: 'আপলোড' })}
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" className="gap-1 text-muted-foreground" onClick={() => onChange('')}>
                <X className="w-3.5 h-3.5" />{t({ en: 'Clear', bn: 'মুছুন' })}
              </Button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) doUpload(f)
              e.target.value = ''
            }}
          />
        </div>
      </div>
    </div>
  )
}

export function FieldRenderer({
  def,
  value,
  onChange,
}: {
  def: FieldDef
  value: unknown
  onChange: (v: unknown) => void
}) {
  const { t } = useLanguage()
  const label = t(def.label)

  const asText = (v: unknown): string => {
    if (Array.isArray(v)) return v.join('\n')
    return v === undefined || v === null ? '' : String(v)
  }

  switch (def.type) {
    case 'textarea':
    case 'list':
      return (
        <div className={`space-y-1.5 ${def.half ? '' : 'col-span-full'}`}>
          <Label>{label}{def.type === 'list' ? ` (${t({ en: 'one per line', bn: 'প্রতি লাইনে একটি' })})` : ''}</Label>
          <Textarea
            value={asText(value)}
            rows={def.rows || (def.type === 'list' ? 4 : 3)}
            onChange={(e) => onChange(def.type === 'list' ? e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) : e.target.value)}
            placeholder={def.placeholder ? t(def.placeholder) : ''}
          />
        </div>
      )
    case 'html':
      return (
        <div className="space-y-1.5 col-span-full">
          <Label>{label} ({t({ en: 'blank line = new paragraph', bn: 'ফাঁকা লাইন = নতুন অনুচ্ছেদ' })})</Label>
          <Textarea value={asText(value)} rows={def.rows || 8} onChange={(e) => onChange(e.target.value)} className="font-mono text-[13px]" />
        </div>
      )
    case 'number':
      return (
        <div className={`space-y-1.5 ${def.half ? '' : 'col-span-full'}`}>
          <Label>{label}</Label>
          <Input type="number" value={value === undefined || value === null ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
        </div>
      )
    case 'switch':
      return (
        <div className={`space-y-1.5 ${def.half ? '' : 'col-span-full'} flex items-center justify-between rounded-lg border p-3`}>
          <Label>{label}</Label>
          <Switch checked={!!value} onCheckedChange={(v) => onChange(v)} />
        </div>
      )
    case 'select':
      return (
        <div className={`space-y-1.5 ${def.half ? '' : 'col-span-full'}`}>
          <Label>{label}</Label>
          <select
            value={asText(value)}
            onChange={(e) => onChange(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {(def.options || []).map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      )
    case 'image':
      return <div className="col-span-full"><ImageField value={asText(value)} onChange={onChange} label={label} /></div>
    default:
      return (
        <div className={`space-y-1.5 ${def.half ? '' : 'col-span-full'}`}>
          <Label>{label}</Label>
          <Input value={asText(value)} onChange={(e) => onChange(e.target.value)} placeholder={def.placeholder ? t(def.placeholder) : ''} />
        </div>
      )
  }
}
