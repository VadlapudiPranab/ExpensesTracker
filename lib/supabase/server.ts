import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Especially important if using Fluid compute: Don't put this client in a
 * global variable. Always create a new client within each function when using
 * it.
 */
// In-memory store for mock data (server-side)
let mockStore: Record<string, any[]> = {
  expenses: [],
  categories: [
    { id: '1', name: 'Food', color: '#ef4444', icon: '🍔' },
    { id: '2', name: 'Transport', color: '#3b82f6', icon: '🚗' },
    { id: '3', name: 'Entertain', color: '#8b5cf6', icon: '🎬' },
    { id: '4', name: 'Shopping', color: '#f59e0b', icon: '🛍️' },
    { id: '5', name: 'Utilities', color: '#10b981', icon: '💡' },
  ],
}

export async function createClient() {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    return {
      auth: {
        signUp: async () => ({ data: { user: { id: 'mock-user' } }, error: null }),
        signInWithPassword: async () => ({ data: { user: { id: 'mock-user' } }, error: null }),
        getUser: async () => ({ data: { user: { id: 'mock-user', email: 'mock@example.com' } }, error: null }),
        signOut: async () => ({ error: null }),
      },
      from: (table: string) => {
        const chain: any = {
          select: () => chain,
          insert: (data: any) => {
            const rows = Array.isArray(data) ? data : [data]
            if (!mockStore[table]) mockStore[table] = []
            mockStore[table].push(...rows.map(r => ({ ...r, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() })))
            return chain
          },
          update: (data: any) => chain,
          delete: () => chain,
          eq: () => chain,
          neq: () => chain,
          gt: () => chain,
          gte: () => chain,
          lt: () => chain,
          lte: () => chain,
          like: () => chain,
          ilike: () => chain,
          is: () => chain,
          in: () => chain,
          contains: () => chain,
          containedBy: () => chain,
          range: () => chain,
          order: () => chain,
          limit: () => chain,
          single: () => chain,
          maybeSingle: () => chain,
          match: () => chain,
          not: () => chain,
          or: () => chain,
          filter: () => chain,
          abortSignal: () => chain,
          then: (cb: any) => Promise.resolve(cb({ data: mockStore[table] || [], error: null })),
        }
        return chain
      },
    } as any
  }

  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // The "setAll" method was called from a Server Component.
            // This can be ignored if you have proxy refreshing
            // user sessions.
          }
        },
      },
    },
  )
}
