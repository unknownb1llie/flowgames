import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { supabase } from '../lib/supabase.js'
import { byId, fmt } from '../data/products.js'

const STATUS = { pending: 'Aguardando Pix', paid: 'Pago', awaiting_stock: 'Pago · separando seu código', fulfilled: 'Entregue' }

export function Account() {
  const { user, loading, signOut } = useAuth()
  const [state, setState] = useState({ status: 'loading', orders: [], codes: [] })

  useEffect(() => {
    if (!user || !supabase) return
    let cancelled = false
    ;(async () => {
      const [orders, codes] = await Promise.all([
        supabase.from('orders').select('id, status, amount_cents, items, created_at').order('created_at', { ascending: false }),
        supabase.from('product_codes').select('order_id, product_id, code'),
      ])
      if (cancelled) return
      if (orders.error || codes.error) {
        console.error('account: load failed', orders.error?.message ?? codes.error?.message)
        return setState({ status: 'error', orders: [], codes: [] })
      }
      setState({ status: 'ready', orders: orders.data, codes: codes.data })
    })()
    return () => { cancelled = true }
  }, [user])

  if (loading) return <main className="container-page"><p style={{ padding: '6rem 0', textAlign: 'center', color: 'var(--text-2)' }}>Carregando…</p></main>
  if (!user) return <Navigate to="/entrar" state={{ from: '/conta' }} replace />

  return (
    <main className="container-page">
      <div className="checkout" style={{ maxWidth: 760 }}>
        <p className="eyebrow">Minha conta</p>
        <h1 className="font-display" style={{ fontSize: '1.8rem', margin: '10px 0 6px' }}>Meus pedidos</h1>
        <p style={{ color: 'var(--text-2)', marginBottom: 20 }}>{user.email} · <button className="auth-link" onClick={signOut}>Sair</button></p>

        {state.status === 'loading' && <p style={{ color: 'var(--text-2)' }}>Carregando pedidos…</p>}
        {state.status === 'error' && <p role="alert" className="coupon-msg err">Não foi possível carregar seus pedidos. Recarregue a página.</p>}
        {state.status === 'ready' && state.orders.length === 0 && (
          <div className="pix-card"><p style={{ color: 'var(--text-2)', marginBottom: 16 }}>Você ainda não fez pedidos.</p><Link to="/" className="btn-acid">Ver ofertas</Link></div>
        )}
        <ul className="order-list">
          {state.orders.map((o) => (
            <li key={o.id} className="pix-card" style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <b>{fmt(o.amount_cents / 100)}</b>
                <span style={{ color: o.status === 'fulfilled' ? 'var(--acid)' : 'var(--text-2)' }}>{STATUS[o.status] ?? o.status}</span>
              </div>
              <p style={{ color: 'var(--text-3)', fontSize: 12.5, margin: '4px 0 10px' }}>{new Date(o.created_at).toLocaleString('pt-BR')}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-2)', fontSize: 14 }}>
                {o.items.map((it) => <li key={it.id}>{byId(it.id)?.name ?? it.id} × {it.qty}</li>)}
              </ul>
              {state.codes.filter((c) => c.order_id === o.id).map((c) => (
                <p key={c.code} className="copia" style={{ marginBottom: 0 }}>{c.code}</p>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
