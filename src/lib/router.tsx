'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

interface RouterContextValue {
  path: string
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  navigate: () => {},
})

function getPathFromHash(): string {
  if (typeof window === 'undefined') return '/'
  const hash = window.location.hash.replace(/^#/, '')
  const path = hash || '/'
  return path.startsWith('/') ? path : '/' + path
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() => getPathFromHash())

  useEffect(() => {
    const onChange = () => setPath(getPathFromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return
    const next = to.startsWith('/') ? to : '/' + to
    if (getPathFromHash() === next) {
      // force re-render for same-route navigation
      setPath(next + '?t=' + Date.now())
      setTimeout(() => setPath(next), 0)
      return
    }
    window.location.hash = next
  }, [])

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export function useRoute() {
  return useContext(RouterContext)
}

export function useActivePath(): string {
  const { path } = useRoute()
  return path.split('?')[0]
}

// SPA-safe anchor component
export function A({
  href,
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useRoute()
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    navigate(href)
    rest.onClick?.(e)
  }
  return (
    <a href={`#${href}`} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
