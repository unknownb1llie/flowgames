import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase.js'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return undefined
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => sub.subscription.unsubscribe()
  }, [])

  const unavailable = () => Promise.resolve({ data: { user: null, session: null }, error: { code: 'unavailable', message: 'unavailable' } })
  const value = useMemo(() => ({
    user: session?.user ?? null,
    loading,
    signIn: (email, password) => supabase ? supabase.auth.signInWithPassword({ email, password }) : unavailable(),
    signUp: ({ email, password, name, phone, acceptsPromo }) =>
      supabase ? supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, phone, accepts_promo: acceptsPromo } },
      }) : unavailable(),
    signOut: () => supabase ? supabase.auth.signOut() : unavailable(),
  }), [session, loading])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
