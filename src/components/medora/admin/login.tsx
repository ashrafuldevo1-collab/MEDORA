'use client'

import React, { useState } from 'react'
import { LogIn, Loader2, ShieldCheck, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { apiPost } from '@/lib/api-client'
import { useLanguage } from '@/lib/i18n'
import { LogoMark } from '@/components/medora/logo'
import { toast } from 'sonner'

export function AdminLogin({ onLogin }: { onLogin: (admin: { name: string; email: string; role: string }) => void }) {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await apiPost<{ admin: { name: string; email: string; role: string } }>('/api/admin/login', { email, password })
      toast.success(t({ en: 'Welcome back', bn: 'স্বাগতম' }) + `, ${data.admin.name}`)
      onLogin(data.admin)
    } catch (err: any) {
      toast.error(err?.message || t({ en: 'Login failed', bn: 'লগইন ব্যর্থ হয়েছে' }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0b2545] via-[#0e2f56] to-[#123a68] p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="pb-0 text-center">
          <div className="flex flex-col items-center gap-3">
            <LogoMark size={56} />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-wide text-primary dark:text-foreground">MEDORA</h1>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-[0.18em]">{t({ en: 'Admin Console', bn: 'অ্যাডমিন কনসোল' })}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">{t({ en: 'Email', bn: 'ইমেইল' })}</Label>
              <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@medora.health" autoComplete="username" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">{t({ en: 'Password', bn: 'পাসওয়ার্ড' })}</Label>
              <Input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {t({ en: 'Sign In', bn: 'সাইন ইন' })}
            </Button>
          </form>
          <div className="mt-5 rounded-lg border border-dashed bg-muted/40 p-3 text-xs text-muted-foreground space-y-1.5">
            <p className="flex items-center gap-1.5 font-medium text-foreground/80"><Lock className="w-3.5 h-3.5" />{t({ en: 'Demo credentials', bn: 'ডেমো ক্রেডেনশিয়াল' })}</p>
            <p><span className="font-mono">admin@medora.health</span> / <span className="font-mono">Medora@2025</span></p>
            <p className="flex items-start gap-1.5"><ShieldCheck className="w-3.5 h-3.5 mt-0.5 text-emerald-500 shrink-0" />{t({ en: 'Sessions are secured with httpOnly cookies, rate-limited and audit-logged.', bn: 'সেশন httpOnly কুকি দিয়ে সুরক্ষিত, রেট-লিমিটেড এবং অডিট লগ করা।' })}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
