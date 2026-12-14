import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const ERRORS = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar. Enviamos um link para sua caixa de entrada.',
  user_already_exists: 'Já existe uma conta com esse e-mail. Tente entrar.',
  weak_password: 'Senha fraca. Use ao menos 8 caracteres.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde um instante e tente de novo.',
  unavailable: 'Login indisponível neste ambiente.',
}
const errorText = (err) => ERRORS[err.code] ?? 'Não foi possível concluir. Tente novamente.'

function Field({ id, label, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} {...props} />
    </div>
  )
}

export function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { user, loading, signIn, signUp } = useAuth()
  const nav = useNavigate()
  const from = useLocation().state?.from ?? '/conta'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  if (!loading && user) return <Navigate to={from} replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    if (isSignup) {
      if (f.get('password') !== f.get('confirm')) {
        setBusy(false)
        return setError('As senhas não conferem.')
      }
      const { data, error: err } = await signUp({
        email: f.get('email').trim(),
        password: f.get('password'),
        name: f.get('name').trim(),
        phone: f.get('phone').replace(/\D/g, ''),
        acceptsPromo: f.get('promo') === 'on',
      })
      setBusy(false)
      if (err) return setError(errorText(err))
      if (!data.session) return setNotice('Conta criada! Enviamos um link de confirmação para o seu e-mail.')
      return nav(from, { replace: true })
    }
    const { error: err } = await signIn(f.get('email').trim(), f.get('password'))
    setBusy(false)
    if (err) return setError(errorText(err))
    nav(from, { replace: true })
  }

  return (
    <main className="container-page">
      <div className="checkout">
        <div className="pix-card auth-card">
          <p className="eyebrow">Sua conta Flow</p>
          <h1 className="font-display" style={{ fontSize: '1.6rem', margin: '12px 0 8px' }}>{isSignup ? 'Cadastre-se' : 'Entrar'}</h1>
          <p style={{ color: 'var(--text-2)', lineHeight: 1.6 }}>
            {isSignup ? 'Guarde seus pedidos e códigos num só lugar. Comprar sem conta continua valendo.' : 'Acompanhe seus pedidos e recupere seus códigos.'}
          </p>
          {notice ? (
            <p role="status" style={{ color: 'var(--acid)', fontWeight: 800, marginTop: 20, lineHeight: 1.5 }}>{notice}</p>
          ) : (
            <form onSubmit={onSubmit} className="auth-form" noValidate={false}>
              {isSignup && <Field id="name" label="Nome" required autoComplete="name" maxLength={120} />}
              <Field id="email" label="E-mail" type="email" required autoComplete="email" />
              {isSignup && <Field id="phone" label="WhatsApp" type="tel" required autoComplete="tel" placeholder="(11) 99999-9999" pattern="[\d\s()+\-]{10,20}" />}
              <Field id="password" label="Senha" type="password" required minLength={8} autoComplete={isSignup ? 'new-password' : 'current-password'} />
              {isSignup && <Field id="confirm" label="Confirmar senha" type="password" required minLength={8} autoComplete="new-password" />}
              {isSignup && (
                <label className="check-row"><input type="checkbox" name="promo" /> Quero receber ofertas e cupons</label>
              )}
              {error && <p role="alert" className="coupon-msg err">{error}</p>}
              <button className="btn-acid" disabled={busy} style={{ marginTop: 6 }}>{busy ? 'Aguarde…' : isSignup ? 'Criar conta' : 'Entrar'}</button>
            </form>
          )}
          <p style={{ color: 'var(--text-2)', fontSize: 14, marginTop: 20 }}>
            {isSignup ? <>Já tem conta? <Link to="/entrar" state={{ from }} className="auth-link">Entrar</Link></> : <>Primeira vez? <Link to="/cadastro" state={{ from }} className="auth-link">Criar conta</Link></>}
          </p>
        </div>
      </div>
    </main>
  )
}
