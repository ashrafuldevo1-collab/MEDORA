'use client'

import React, { useMemo, useState } from 'react'
import {
  Search, Eye, CheckCircle2, XCircle, Ban, CheckCheck, CalendarRange, RefreshCw, Inbox, MoreHorizontal, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useApiData, apiPatch, qs } from '@/lib/api-client'
import { useLanguage, formatDateTime } from '@/lib/i18n'
import { StatusBadge } from '@/components/medora/cards'
import { Loader, EmptyState } from '@/components/medora/ui'
import { toast } from 'sonner'
import type { Appointment } from '@/lib/types'

export function AdminAppointments() {
  const { t, lang } = useLanguage()
  const [status, setStatus] = useState('ALL')
  const [q, setQ] = useState('')
  const [query, setQuery] = useState('')
  const url = '/api/admin/appointments' + qs({ status, q: query })
  const { data, loading, refresh } = useApiData<Appointment[]>(url)
  const [detail, setDetail] = useState<Appointment | null>(null)
  const [resched, setResched] = useState<Appointment | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [rDate, setRDate] = useState('')
  const [rTime, setRTime] = useState('')

  const act = async (appt: Appointment, action: string, extra?: Record<string, unknown>) => {
    setBusy(appt.id + action)
    try {
      await apiPatch(`/api/admin/appointments/${appt.id}`, { action, ...extra })
      toast.success(t({ en: 'Appointment updated', bn: 'অ্যাপয়েন্টমেন্ট আপডেট হয়েছে' }))
      refresh()
      setDetail(null)
      setResched(null)
    } catch (e: any) {
      toast.error(e?.message || 'Action failed')
    } finally {
      setBusy(null)
    }
  }

  const submitReschedule = () => {
    if (!resched || !rDate || !rTime) return
    act(resched, 'reschedule', { date: rDate, time: rTime })
  }

  const requests = useMemo(() => (data || []).filter((a) => a.status === 'CANCEL_REQUESTED' || a.status === 'RESCHEDULE_REQUESTED'), [data])

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => { e.preventDefault(); setQuery(q) }}
          className="relative flex-1 min-w-[220px] max-w-sm"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t({ en: 'Search reference, phone or name...', bn: 'রেফারেন্স, ফোন বা নাম খুঁজুন...' })} className="pl-9" />
        </form>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t({ en: 'All statuses', bn: 'সব স্ট্যাটাস' })}</SelectItem>
            <SelectItem value="PENDING">{t({ en: 'Pending', bn: 'অপেক্ষমাণ' })}</SelectItem>
            <SelectItem value="CONFIRMED">{t({ en: 'Confirmed', bn: 'নিশ্চিত' })}</SelectItem>
            <SelectItem value="RESCHEDULE_REQUESTED">{t({ en: 'Reschedule requested', bn: 'সময় পরিবর্তনের অনুরোধ' })}</SelectItem>
            <SelectItem value="CANCEL_REQUESTED">{t({ en: 'Cancel requested', bn: 'বাতিলের অনুরোধ' })}</SelectItem>
            <SelectItem value="COMPLETED">{t({ en: 'Completed', bn: 'সম্পন্ন' })}</SelectItem>
            <SelectItem value="REJECTED">{t({ en: 'Rejected', bn: 'প্রত্যাখ্যাত' })}</SelectItem>
            <SelectItem value="CANCELLED">{t({ en: 'Cancelled', bn: 'বাতিল' })}</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh"><RefreshCw className="w-4 h-4" /></Button>
      </div>

      {/* Pending requests banner */}
      {requests.length > 0 && (
        <Card className="p-4 border-amber-500/40 bg-amber-500/5">
          <p className="text-sm font-medium inline-flex items-center gap-2"><Inbox className="w-4 h-4 text-amber-500" />{t({ en: `${requests.length} patient request(s) awaiting your review — filter by "Reschedule requested" or "Cancel requested".`, bn: `${requests.length} টি রোগীর অনুরোধ পর্যালোচনার অপেক্ষায় — "সময় পরিবর্তনের অনুরোধ" বা "বাতিলের অনুরোধ" ফিল্টার করুন।` })}</p>
        </Card>
      )}

      {/* Table */}
      <Card className="overflow-hidden">
        {loading && !data ? (
          <Loader label={t({ en: 'Loading appointments...', bn: 'অ্যাপয়েন্টমেন্ট লোড হচ্ছে...' })} />
        ) : (data || []).length === 0 ? (
          <div className="p-6"><EmptyState icon={<Search className="w-10 h-10" />} title={t({ en: 'No appointments found', bn: 'কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি' })} /></div>
        ) : (
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="text-left font-medium px-4 py-3">{t({ en: 'Reference', bn: 'রেফারেন্স' })}</th>
                  <th className="text-left font-medium px-4 py-3">{t({ en: 'Patient', bn: 'রোগী' })}</th>
                  <th className="text-left font-medium px-4 py-3 hidden md:table-cell">{t({ en: 'Doctor', bn: 'ডাক্তার' })}</th>
                  <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">{t({ en: 'Schedule', bn: 'সময়সূচি' })}</th>
                  <th className="text-left font-medium px-4 py-3">{t({ en: 'Status', bn: 'স্ট্যাটাস' })}</th>
                  <th className="text-right font-medium px-4 py-3">{t({ en: 'Actions', bn: 'অ্যাকশন' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(data || []).map((a) => (
                  <tr key={a.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono text-xs">{a.reference}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{a.patientName}</p>
                      <p className="text-xs text-muted-foreground">{a.phone}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p>{a.doctorName}</p>
                      <p className="text-xs text-muted-foreground">{a.departmentName}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-xs">
                      {a.date} · {a.time}
                      {a.status === 'RESCHEDULE_REQUESTED' && a.rescheduleDate && (
                        <p className="text-amber-600 dark:text-amber-400 mt-0.5">→ {a.rescheduleDate} {a.rescheduleTime}</p>
                      )}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => setDetail(a)} aria-label="Details"><Eye className="w-4 h-4" /></Button>
                        {a.status === 'PENDING' && (
                          <>
                            <Button size="sm" className="gap-1" onClick={() => act(a, 'confirm')} disabled={busy === a.id + 'confirm'}>
                              <CheckCircle2 className="w-3.5 h-3.5" />{t({ en: 'Confirm', bn: 'নিশ্চিত' })}
                            </Button>
                            <Button size="sm" variant="outline" className="text-rose-600" onClick={() => act(a, 'reject')} disabled={busy === a.id + 'reject'}>
                              <XCircle className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                        {a.status === 'CANCEL_REQUESTED' && (
                          <>
                            <Button size="sm" onClick={() => act(a, 'approve_cancel')}>{t({ en: 'Approve', bn: 'অনুমোদন' })}</Button>
                            <Button size="sm" variant="outline" onClick={() => act(a, 'reject_cancel')}>{t({ en: 'Decline', bn: 'বাতিল' })}</Button>
                          </>
                        )}
                        {a.status === 'RESCHEDULE_REQUESTED' && a.rescheduleDate && (
                          <>
                            <Button size="sm" onClick={() => act(a, 'apply_reschedule')} title={`${a.rescheduleDate} ${a.rescheduleTime}`}>{t({ en: 'Apply', bn: 'প্রয়োগ' })}</Button>
                            <Button size="sm" variant="outline" onClick={() => act(a, 'reject_reschedule')}>{t({ en: 'Decline', bn: 'বাতিল' })}</Button>
                          </>
                        )}
                        {(a.status === 'CONFIRMED' || a.status === 'PENDING') && (
                          <Button size="sm" variant="outline" onClick={() => { setResched(a); setRDate(a.date); setRTime(a.time) }} aria-label="Reschedule"><CalendarRange className="w-3.5 h-3.5" /></Button>
                        )}
                        {a.status === 'CONFIRMED' && (
                          <Button size="sm" variant="outline" onClick={() => act(a, 'complete')} aria-label="Complete"><CheckCheck className="w-3.5 h-3.5" /></Button>
                        )}
                        {['PENDING', 'CONFIRMED', 'RESCHEDULE_REQUESTED'].includes(a.status) && (
                          <Button size="sm" variant="outline" className="text-rose-600" onClick={() => act(a, 'cancel')} aria-label="Cancel"><Ban className="w-3.5 h-3.5" /></Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Detail dialog */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto scroll-slim">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-base">{detail.reference}</span>
                  <StatusBadge status={detail.status} />
                </DialogTitle>
                <DialogDescription>{detail.departmentName}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <Info label={t({ en: 'Patient', bn: 'রোগী' })} value={detail.patientName} />
                  <Info label={t({ en: 'Phone', bn: 'ফোন' })} value={detail.phone} />
                  <Info label={t({ en: 'Email', bn: 'ইমেইল' })} value={detail.email || '—'} />
                  <Info label={t({ en: 'Doctor', bn: 'ডাক্তার' })} value={detail.doctorName} />
                  <Info label={t({ en: 'Date', bn: 'তারিখ' })} value={detail.date} />
                  <Info label={t({ en: 'Time', bn: 'সময়' })} value={detail.time} />
                  <Info label={t({ en: 'Type', bn: 'ধরন' })} value={detail.type.replace('_', ' ')} />
                  <Info label={t({ en: 'Booked at', bn: 'বুকিং সময়' })} value={formatDateTime(detail.createdAt, lang)} />
                </div>
                {detail.message && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t({ en: 'Patient message', bn: 'রোগীর বার্তা' })}</p>
                    <p className="rounded-lg bg-muted p-3 text-[13px]">{detail.message}</p>
                  </div>
                )}
                {detail.status === 'RESCHEDULE_REQUESTED' && detail.rescheduleDate && (
                  <p className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-[13px]">
                    {t({ en: `Patient requested: ${detail.rescheduleDate} at ${detail.rescheduleTime}`, bn: `রোগীর অনুরোধ: ${detail.rescheduleDate} ${detail.rescheduleTime}` })}
                  </p>
                )}
                {detail.status === 'CANCEL_REQUESTED' && (
                  <p className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-[13px]">
                    {t({ en: 'Cancellation requested', bn: 'বাতিলের অনুরোধ করা হয়েছে' })}{detail.cancelReason ? ` — ${detail.cancelReason}` : ''}
                  </p>
                )}
                <div>
                  <p className="text-xs text-muted-foreground mb-2">{t({ en: 'Status history', bn: 'স্ট্যাটাস ইতিহাস' })}</p>
                  <ol className="space-y-2 border-l-2 border-border ml-2 pl-4">
                    {(detail.history || []).map((h, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
                        <p className="text-[13px] font-medium">{h.status.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted-foreground">{h.actor} · {formatDateTime(h.createdAt, lang)}{h.note ? ` — ${h.note}` : ''}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reschedule dialog */}
      <Dialog open={!!resched} onOpenChange={(o) => !o && setResched(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t({ en: 'Reschedule appointment', bn: 'অ্যাপয়েন্টমেন্ট রিশিডিউল' })}</DialogTitle>
            <DialogDescription>{resched?.reference} — {resched?.patientName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>{t({ en: 'New date', bn: 'নতুন তারিখ' })}</Label>
              <Input type="date" value={rDate} onChange={(e) => setRDate(e.target.value)} min={new Date().toISOString().slice(0, 10)} />
            </div>
            <div className="space-y-1.5">
              <Label>{t({ en: 'New time', bn: 'নতুন সময়' })}</Label>
              <Input type="time" value={rTime} onChange={(e) => setRTime(e.target.value)} />
            </div>
            <Button className="w-full" onClick={submitReschedule} disabled={busy !== null}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarRange className="w-4 h-4" />}
              {t({ en: 'Confirm reschedule', bn: 'রিশিডিউল নিশ্চিত করুন' })}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-2.5">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="font-medium text-[13px] mt-0.5 break-words">{value}</p>
    </div>
  )
}
