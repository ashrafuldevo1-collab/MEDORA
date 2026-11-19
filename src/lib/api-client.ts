'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  })
  let json: { success?: boolean; data?: T; error?: string } | null = null
  try {
    json = await res.json()
  } catch {
    json = null
  }
  if (!res.ok || !json?.success) {
    throw new ApiError(json?.error || `Request failed (${res.status})`, res.status)
  }
  return json.data as T
}

export const apiGet = <T,>(url: string) => request<T>('GET', url)
export const apiPost = <T,>(url: string, body?: unknown) => request<T>('POST', url, body)
export const apiPut = <T,>(url: string, body?: unknown) => request<T>('PUT', url, body)
export const apiPatch = <T,>(url: string, body?: unknown) => request<T>('PATCH', url, body)
export const apiDelete = <T,>(url: string) => request<T>('DELETE', url)

/** Standard data hook: pass null url to skip fetching. */
export function useApiData<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState<boolean>(!!url)
  const [error, setError] = useState<string | null>(null)
  const mounted = useRef(true)

  const refresh = useCallback(() => {
    if (!url) return
    setLoading(true)
    setError(null)
    apiGet<T>(url)
      .then((d) => { if (mounted.current) setData(d) })
      .catch((e) => { if (mounted.current) setError(e?.message || 'Failed to load') })
      .finally(() => { if (mounted.current) setLoading(false) })
  }, [url])

  useEffect(() => {
    mounted.current = true
    refresh()
    return () => { mounted.current = false }
     
  }, [url])

  return { data, loading, error, refresh }
}

/** Build query string safely */
export function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const parts: string[] = []
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
  })
  return parts.length ? '?' + parts.join('&') : ''
}
