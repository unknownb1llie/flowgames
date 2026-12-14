import { useEffect, useRef, useState, useContext, createContext, useMemo } from 'react'
import { Routes, Route, Link, useParams, useNavigate, useLocation, NavLink } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import { AuthPage } from './pages/Auth.jsx'
import { Account } from './pages/Account.jsx'
import { callFunction } from './lib/supabase.js'
import { trackAddToCart, trackInitiateCheckout, trackPageView, trackPurchase, trackViewContent } from './lib/meta.js'
import { allProducts, CATEGORIES, BANNERS, PROMOS, COUPONS, FAQ, REDEEM, fmt, byCat, byId, gtaFlashOn, GTA_FLASH_ENDS } from './data/products.js'

/* ---------- context ---------- */
const CartCtx = createContext(null)
const useCart = () => useContext(CartCtx)

/* ---------- icons ---------- */
const I = {
  cart: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
  search: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  user: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  menu: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>,
  zap: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>,
  shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  msg: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>,
  head: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 0 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/></svg>,
  clock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>,
  lock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  arrow: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  chevL: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  chevR: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>,
  x: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>,
  copy: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  wallet: <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>,
  boltSm: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>,
}

function useReveal() {}

/* ---------- Header ---------- */
function Header() {
  const { count, openCart } = useCart()
  const { user } = useAuth()
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  const [topbar, setTopbar] = useState(true)
  const nav = useNavigate()
  const submitSearch = (e) => { e.preventDefault(); if (q.trim()) { nav(`/busca?q=${encodeURIComponent(q.trim())}`); setMenu(false) } }
  const links = [
    ['PlayStation', '/categoria/playstation'], ['Free Fire', '/categoria/free-fire'],
    ['Console', '/categoria/console'], ['Jogos Mobile', '/categoria/mobile'],
    ['Volta às Aulas', '/categoria/cupons'],
  ]
  return (
    <>
      {topbar && (
        <div className="topbar">
          Cupom <span className="code">FLOW20</span> · 20% OFF · <Link to="/categoria/cupons">ver cupons</Link>
          <button className="topbar-x" aria-label="Fechar" onClick={() => setTopbar(false)}>{I.x}</button>
        </div>
      )}
      <header className="header">
        <div className="container-page">
          <div className="header-in">
            <button className="icon-btn burger" aria-label="Menu" onClick={() => setMenu(!menu)}>{I.menu}</button>
            <Link to="/" className="logo"><img src="/logo-flow.png" alt="Flow" />flow<span>.</span></Link>
            <nav className="nav">
              {links.map(([t, h]) => <Link key={t} to={h} className="nav-link">{t}</Link>)}
              <span className="nav-div" />
              <Link to="/categoria/roblox" className="nav-hot roblox">Roblox</Link>
              <Link to="/gta-6" className="nav-hot gta">GTA VI</Link>
            </nav>
            <div className="header-actions">
              <search>
                <form className="search-form" onSubmit={submitSearch}>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar jogos e gift cards" />
                  <button type="submit" aria-label="Buscar">{I.search}</button>
                </form>
              </search>
              <Link to={user ? "/conta" : "/entrar"} className="entrar">{I.user}{user ? "Minha conta" : "Entrar"}</Link>
              <button className="icon-btn blue-only" aria-label="Conta" onClick={() => nav(user ? '/conta' : '/entrar')}>{I.user}</button>
              <button className="icon-btn" aria-label="Carrinho" onClick={openCart}>{I.cart}{count > 0 && <span className="cart-count">{count}</span>}</button>
            </div>
          </div>
          <nav className={`mobile-nav ${menu ? 'open' : ''}`}>
            {[...links, ['Roblox', '/categoria/roblox'], ['GTA VI', '/gta-6']].map(([t, h]) => <Link key={t} to={h} onClick={() => setMenu(false)}>{t}</Link>)}
            <search>
              <form onSubmit={submitSearch} className="coupon-form">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto" aria-label="Buscar produto" />
                <button className="btn-acid" type="submit">Buscar</button>
              </form>
            </search>
          </nav>
        </div>
      </header>
    </>
  )
}

/* ---------- Product card ---------- */
function ProductCard({ p, couponBadge }) {
  const { add } = useCart()
  const nav = useNavigate()
  return (
    <article className="pcard card-surface spotlight">
      <Link to={`/produto/${p.id}`} className="pcard-img">
        <img src={p.img} alt={p.name} loading="lazy" />
        <span className="badges-row">
          <span className="off-badge">{p.off}</span>
          {p.tag && <span className="tag-badge">{p.tag}</span>}
        </span>
        {couponBadge && <span className="coupon-badge">−20% Volta às Aulas</span>}
      </Link>
      <div className="pcard-body">
        <div className="pcard-meta">
          <span className="meta-brand"><span className="meta-dot" style={{ background: '#2f6bff' }} />{p.brand}</span>
          <span className="meta-delivery"><span className="meta-dot" style={{ background: '#34d399' }} />Entrega digital</span>
        </div>
        <Link to={`/produto/${p.id}`}><h3 className="pcard-title">{p.name}</h3></Link>
        <span className="price-old">{fmt(p.oldPrice)}</span>
        <span className="price-now">{fmt(p.price)}</span>
        <span className="price-save">Economize {fmt(p.save)}</span>
        <div className="buy-btn"><button onClick={() => { add(p, false); nav('/checkout') }}>{I.cart}Comprar</button></div>
      </div>
    </article>
  )
}

function SectionHead({ num, title, badge, badgeText, sub, codeChip, href, hrefText }) {
  return (
    <div className="sec-head" data-reveal>
      {num && <span className="sec-num text-outline">{num}</span>}
      <div className="sec-main">
        <h2>{title}</h2>
        {(badge || sub || codeChip) && (
          <div className="sec-subrow">
            {badge && <span className="count-badge">{badgeText || badge}</span>}
            {sub && <span className="sub">{sub}</span>}
            {codeChip && <span className="code-chip">{codeChip}</span>}
          </div>
        )}
      </div>
      {href && <Link className="view-all" to={href}>{hrefText || 'Ver todos'}</Link>}
    </div>
  )
}

/* ---------- Home ---------- */
function Home() {
  useReveal()
  const [slide, setSlide] = useState(0)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const { add } = useCart()

  /* showcase autoplay */
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % BANNERS.length), 5500)
    return () => clearInterval(t)
  }, [])

  const heroProducts = [byId('gta-6-standard'), byId('rbx-1700'), byId('psn-150')]
  const trust = [
    [I.boltSm, 'Código no WhatsApp', 'Enviado logo após a confirmação'],
    [I.wallet, 'Pix aprovado em segundos', 'Sem boleto, sem espera'],
    [I.shield, 'Compra segura', 'Pagamento conferido direto no banco'],
    [I.msg, 'Suporte dedicado', 'Ajuda antes e depois da compra'],
  ]
  const brands = ['PlayStation', 'Roblox', 'Free Fire', 'Xbox', 'Game Pass', 'Valorant', 'League of Legends', 'Nintendo']

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="container-page">
          <div className="hero-grid">
            <div>
              <p className="eyebrow hero-eyebrow">Gift cards, recargas e jogos digitais</p>
              <h1 className="hero-title">
                <span className="line">Crédito pra jogar,</span>
                <span className="line">na hora.</span>
              </h1>
              <p className="hero-sub">Gift cards PSN, Xbox, Roblox, Free Fire e mais com desconto. Pague no Pix e receba o código direto no seu WhatsApp.</p>
              <div className="hero-cta">
                <a className="btn-acid" href="#ofertas">Ver ofertas de hoje</a>
                <Link className="btn-ghost" to="/categoria/cupons">Cupons ativos</Link>
              </div>
              <ul className="hero-chips">
                {['Código no WhatsApp', 'Pix ou cartão', 'Sem precisar de cadastro'].map((t) => (
                  <li className="chip" key={t}>{I.check}{t}</li>
                ))}
              </ul>
            </div>
            <div className="hero-shelf">
              {heroProducts.map((p) => (
                <Link key={p.id} to={`/produto/${p.id}`} className="hero-pick">
                  <img src={p.img} alt="" />
                  <span>
                    <span className="nm">{p.name}</span>
                    <span className="pr">{fmt(p.price)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="container-page">
          <div className="trust" data-reveal-group>
            {trust.map(([ic, t, s]) => (
              <div className="trust-item" key={t}><span className="ic">{ic}</span><span><b>{t}</b><span>{s}</span></span></div>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">{[...brands, ...brands].map((b, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '2.8rem' }}>{b}<span className="mq-star">✦</span></span>
        ))}</div>
      </div>

      {/* PROMOS */}
      <section className="section" id="ofertas">
        <div className="container-page">
          <div className="promo-head" data-reveal style={{ marginBottom: '1.8rem' }}>
            <p className="eyebrow">Promoções</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem' }}>
              <h2>Ofertas que valem o clique</h2>
              <Link className="view-all" to="/categoria/cupons" style={{ paddingBottom: 8 }}>Todos os cupons</Link>
            </div>
          </div>
          <div className="promo-grid" data-reveal-group>
            {PROMOS.map((p) => (
              <Link key={p.label} to={p.href} className={`promo ${p.big ? 'promo-big' : ''}`} aria-label={p.label}>
                <img src={p.img} alt={p.label} loading="lazy" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ROBLOX */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead num="01" title="Roblox — Robux" badge="15% OFF" sub="nos melhores preços" href="/categoria/roblox" />
          <div className="grid-products cols-6" data-reveal-group>
            {byCat('roblox').map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* VITRINE */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead title="Vitrine da semana" badge={`${String(slide + 1).padStart(2, '0')} / ${String(BANNERS.length).padStart(2, '0')}`} />
          <div className="showcase" data-reveal>
            <Link to={BANNERS[slide].href}><img className="main animate-fade-in" key={slide} src={BANNERS[slide].img} alt={BANNERS[slide].title} /></Link>
            <div className="show-caption">
              <div className="show-cap-row">
                <span className="cupom-pill">Cupom</span>
                <span className="show-cap-title">{BANNERS[slide].title}</span>
              </div>
              <p className="show-cap-sub">{BANNERS[slide].sub}</p>
            </div>
            <div className="show-navs">
              <button className="show-nav" aria-label="Anterior" onClick={() => setSlide((slide - 1 + BANNERS.length) % BANNERS.length)}>{I.chevL}</button>
              <button className="show-nav" aria-label="Próximo" onClick={() => setSlide((slide + 1) % BANNERS.length)}>{I.chevR}</button>
            </div>
            <div className="show-progress" key={`bar-${slide}`} />
          </div>
          <div className="show-thumbs">
            {BANNERS.map((b, i) => (
              <button key={b.title} className={`thumb ${i === slide ? 'active' : ''}`} onClick={() => setSlide(i)} aria-label={b.title}>
                <img src={b.img} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PLAYSTATION */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead num="02" title="PlayStation" badge="10% OFF" sub="Cupom" codeChip="PLAYNASFERIAS" href="/categoria/playstation" />
          <div className="grid-products cols-6" data-reveal-group>
            {byCat('playstation').slice(0, 6).map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* FREE FIRE */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead num="03" title="Faça sua recarga" badge="16% OFF" sub="no PIX." href="/categoria/free-fire" />
          <div className="grid-products" data-reveal-group>
            {byCat('free-fire').map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <div className="steps-card" data-reveal>
            <p className="eyebrow">Como funciona</p>
            <h2 style={{ fontSize: 'clamp(1.7rem,3.6vw,2.5rem)', fontWeight: 800, letterSpacing: '-.03em', marginTop: 12 }}>Do Pix ao código em três<br />passos</h2>
            <div className="timeline" data-reveal-group>
              {[['01', 'Escolha e pague no Pix', 'Monte o carrinho, gere o QR Code e pague pelo app do seu banco.'],
                ['02', 'Confirmação automática', 'O pagamento é conferido direto com o banco. Sem precisar mandar comprovante.'],
                ['03', 'Código no WhatsApp', 'Enviamos o código no WhatsApp que você informou, pronto para resgatar.']].map(([n, t, s]) => (
                <div className="tl-item" key={n}><span className="tl-badge">{n}</span><h3>{t}</h3><p>{s}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* XBOX */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead num="04" title="Gift Card Xbox e Game Pass" badge="10% OFF" href="/categoria/xbox" />
          <div className="grid-products" data-reveal-group>
            {byCat('xbox').map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* RIOT */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <SectionHead num="05" title="Gift Cards Riot" badge="LoL & Valorant" sub="14% OFF no Pix" href="/categoria/riot" />
          <div className="grid-products cols-6" data-reveal-group>
            {byCat('riot').map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container-page">
          <div className="faq-layout">
            <div data-reveal>
              <p className="eyebrow">Dúvidas</p>
              <h2 style={{ fontSize: 'clamp(1.9rem,3.8vw,2.7rem)', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.1, margin: '12px 0 14px' }}>Compra rápida, sem<br />letra miúda</h2>
              <p style={{ color: 'var(--text-2)', lineHeight: 1.65, maxWidth: 400 }}>Tudo o que você precisa saber antes de pagar. Ainda ficou com dúvida? Chama o suporte no canto da tela.</p>
            </div>
            <FaqList items={FAQ} />
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="section" style={{ paddingTop: 0 }} id="newsletter">
        <div className="container-page">
          <div className="newsletter" data-reveal>
            <div className="nl-grid">
              <div>
                <p className="eyebrow">Newsletter</p>
                <h2>Cupons novos direto<br />no seu e-mail.</h2>
                <p>Ofertas em gift cards, recargas e créditos. Sem spam, cancele quando quiser.</p>
                <p className="nl-note">Ao se inscrever, você concorda em receber e-mails de marketing conforme a nossa <a href="#newsletter">Política de Privacidade</a>. A Flow não coleta intencionalmente dados de menores de 13 anos.</p>
              </div>
              <div>
                {subscribed ? (
                  <p style={{ color: 'var(--acid)', fontWeight: 800 }}>Quase lá — confirme pelo link que enviamos para {email}.</p>
                ) : (
                  <form className="nl-form" onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setSubscribed(true) }}>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" aria-label="E-mail" />
                    <button className="btn-acid" type="submit">Quero cupons</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function FaqList({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="faq-card" data-reveal>
      {items.map((f, i) => (
        <div key={f.q} className={`faq-item ${open === i ? 'open' : ''}`}>
          <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span>{f.q}</span><span className="plus">+</span>
          </button>
          <div className="faq-a" style={{ maxHeight: open === i ? 300 : 0 }}><p>{f.a}</p></div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Category ---------- */
function Category() {
  const { slug } = useParams()
  useReveal([slug])
  const nav = useNavigate()
  const cat = CATEGORIES[slug]
  const isCoupons = slug === 'cupons'

  if (isCoupons) {
    const c = COUPONS[0]
    return (
      <main>
        <section className="cupons-hero">
          <span className="ring" style={{ width: 560, height: 560, right: -140, top: -180 }} />
          <span className="ring" style={{ width: 380, height: 380, right: 60, top: -60 }} />
          <span className="ring" style={{ width: 240, height: 240, right: 240, top: 120 }} />
          <div className="container-page cupons-hero-in">
            <span className="camp-pill" data-reveal><span style={{ color: 'var(--acid)' }}>●</span> Campanha especial · Volta às Aulas</span>
            <h1 data-reveal>Cupons Flow</h1>
            <p className="lead" data-reveal>Volta às aulas com tudo liberado: gift cards PlayStation, Xbox, Free Fire, Riot e mais. <b>20% OFF em todos os produtos</b> com o cupom exclusivo da campanha.</p>
            <div className="coupon-block" data-reveal>
              <h2><span className="acid">20% OFF</span> · Volta às Aulas</h2>
              <p className="valid">Válido em PlayStation, Xbox, Free Fire, LoL, Valorant e toda a loja</p>
              <div className="coupon-chip-row">
                <span className="pct-pill">−20%</span>
                <CopyCouponBox code={c.code} />
              </div>
              <p className="rules"><b>Regras:</b> Cupom <span className="acid">FLOW20</span> concede 20% de desconto na campanha Volta às Aulas. Não cumulativo com outras promoções. Um uso por conta Flow. Digite o código no checkout para aplicar o desconto em qualquer produto da loja.</p>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container-page">
            <SectionHead title="Todos os produtos · Volta às Aulas" sub="Use FLOW20 no checkout e garanta 20% OFF" href="/" hrefText="Ver loja" />
            <div className="grid-products" data-reveal-group>
              {allProducts().map((p) => <ProductCard key={p.id} p={p} couponBadge />)}
            </div>
          </div>
        </section>
      </main>
    )
  }

  const products = slug === 'console' || slug === 'mobile'
    ? allProducts().filter((p) => ['playstation', 'xbox', 'free-fire', 'roblox', 'riot'].includes(p.cat))
    : byCat(slug)

  return (
    <main className="container-page">
      {cat?.banner ? (
        <div className="cat-banner" data-reveal>
          <img src={cat.banner} alt={cat.name} />
          <div className="cat-banner-overlay">
            {cat.badge && <span className="cat-pill-badge">{cat.badge}</span>}
            <h1>{cat.name}</h1>
            <p>{cat.desc}</p>
          </div>
        </div>
      ) : (
        <div className="page-head" data-reveal>
          <h1>{cat?.name || slug}</h1>
          <p>{cat?.desc || ''}</p>
        </div>
      )}
      <div className="cat-meta-row">
        <span className="cat-count">{products.length} {products.length === 1 ? 'produto' : 'produtos'}</span>
        <button className="back-home2" onClick={() => nav('/')}>← Voltar à home</button>
      </div>
      <section className="section" style={{ paddingTop: '1.4rem' }}>
        <div className="grid-products" data-reveal-group>
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>
    </main>
  )
}

function CopyCouponBox({ code }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code) } catch {}
    setDone(true); setTimeout(() => setDone(false), 2000)
  }
  return (
    <button className="coupon-box" onClick={copy} title="Copiar cupom">
      <span className="lbl">{done ? 'COPIADO!' : 'USE O CUPOM'}</span>
      <span className="cd">{code}</span>
    </button>
  )
}

/* ---------- Product ---------- */
function Product() {
  const { id } = useParams()
  useReveal([id])
  const nav = useNavigate()
  const { add, openCart } = useCart()
  const p = byId(id)
  const [openFaq, setOpenFaq] = useState(0)
  const [showSticky, setShowSticky] = useState(false)
  useEffect(() => { window.scrollTo(0, 0) }, [id])
  useEffect(() => { if (p) trackViewContent(p) }, [id])
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const remaining = document.documentElement.scrollHeight - (y + window.innerHeight)
      setShowSticky(y > 650 && remaining > 750)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!p) return <NotFound />
  const redeem = REDEEM[p.cat] || REDEEM.playstation
  const related = byCat(p.cat).filter((x) => x.id !== p.id).slice(0, 4)
  const faqs = [
    redeem,
    { q: 'Quando eu recebo o código?', a: 'Assim que o Pix for confirmado (segundos), enviamos o código no WhatsApp informado no checkout.' },
    { q: 'Posso pagar com cartão?', a: 'Sim. Além do Pix com aprovação em segundos, aceitamos cartão de crédito no checkout.' },
    { q: 'E se der algum problema?', a: 'Nosso suporte acompanha antes e depois da compra. Chame pelo botão de ajuda no canto da tela.' },
  ]
  return (
    <main>
      <div className="container-page">
        <nav className="crumbs">
          <Link to="/">Início</Link><span>/</span>
          <Link to={`/categoria/${p.cat}`}>{CATEGORIES[p.cat]?.name || p.brand}</Link>
        </nav>
        <div className="product-layout">
          <div data-reveal>
            <div className="product-media">
              <img src={p.img} alt={p.name} />
              <span className="badges-row" style={{ top: 14, left: 14 }}>
                <span className="off-badge">{p.off}</span>
                {p.tag && <span className="tag-badge">{p.tag}</span>}
              </span>
            </div>
            <div className="steps-mini">
              {[['01', 'Pague no Pix', 'QR Code ou copia e cola'], ['02', 'Confirmação automática', 'Em segundos, sem comprovante'], ['03', 'Receba o código', 'Direto no seu WhatsApp']].map(([n, t, s]) => (
                <div className="sm" key={n}><span className="n">{n}</span><b>{t}</b><span>{s}</span></div>
              ))}
            </div>
          </div>
          <div className="buy-card" data-reveal>
            <p className="eyebrow">{p.brand} · Código digital</p>
            <h1>{p.name}</h1>
            <div className="buy-price">
              <span className="now">{fmt(p.price)}</span>
              <span className="price-old" style={{ fontSize: 13 }}>{fmt(p.oldPrice)}</span>
            </div>
            <span className="save-pill">Você economiza {fmt(p.save)}</span>
            <p className="stock" style={{ marginTop: 14 }}><span className="dot" />Em estoque · código enviado no WhatsApp</p>
            <div className="buy-actions-stack">
              <button className="btn-acid" onClick={() => { add(p, false); nav('/checkout') }}>Comprar agora</button>
              <button className="btn-ghost" onClick={() => { add(p, false); openCart() }}>Adicionar ao carrinho</button>
            </div>
            <p className="pay-note2"><span className="dia">◆</span> Pix · Cartão de crédito · Pagamento seguro</p>
            <div className="buy-trust2">
              {[[I.boltSm, 'Código no WhatsApp'], [I.wallet, 'Pix aprovado em segundos'], [I.shield, 'Compra segura'], [I.msg, 'Suporte dedicado']].map(([ic, t]) => (
                <div className="trust2-item" key={t}>{ic}{t}</div>
              ))}
            </div>
          </div>
        </div>

        <section style={{ paddingBottom: '4rem' }}>
          <h2 style={{ fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 800, letterSpacing: '-.02em', marginBottom: '1.2rem' }} data-reveal>Dúvidas frequentes</h2>
          <div data-reveal style={{ maxWidth: 680 }}>
            {faqs.map((f, i) => (
              <div key={f.q} className={`faq-item ${openFaq === i ? 'open' : ''}`}>
                <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{f.q}</span><span className="plus">+</span></button>
                <div className="faq-a" style={{ maxHeight: openFaq === i ? 300 : 0 }}><p>{f.a}</p></div>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section style={{ paddingBottom: '5rem' }}>
            <h2 style={{ fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 800, letterSpacing: '-.02em', marginBottom: '1.4rem' }} data-reveal>Mais opções de {CATEGORIES[p.cat]?.name || p.brand}</h2>
            <div className="grid-products cols-4" data-reveal-group>
              {related.map((r) => <ProductCard key={r.id} p={r} />)}
            </div>
          </section>
        )}
      </div>
      <div className={`sticky-buy ${showSticky ? 'show' : ''}`}>
        <div className="container-page sticky-buy-in">
          <span className="old">{fmt(p.oldPrice)}</span>
          <span className="now">{fmt(p.price)}</span>
          <button className="btn-acid" style={{ marginLeft: 'auto' }} onClick={() => { add(p, false); nav('/checkout') }}>Comprar agora</button>
        </div>
      </div>
    </main>
  )
}

/* ---------- GTA VI ---------- */
function GtaModal({ close }) {
  const nav = useNavigate()
  const { add } = useCart()
  const [ed, setEd] = useState(gtaFlashOn() ? 'gta-6-standard' : 'gta-6-ultimate')
  const [qty, setQty] = useState(1)
  const editions = [
    { id: 'gta-6-standard', name: 'Standard', tag: 'Mais popular', desc: 'Edição base com o jogo completo no lançamento.' },
    { id: 'gta-6-ultimate', name: 'Ultimate', tag: 'Oferta Flow', tagPink: true, desc: 'Pacote premium, bônus exclusivos, melhor custo na promo.' },
  ]
  const sel = byId(ed)
  const total = sel.price * qty
  const pix = +(total * 0.95).toFixed(2)
  const dialogRef = useRef(null)
  const closeRef = useRef(close)
  closeRef.current = close
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    let pressedOutside = false
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const down = (e) => { pressedOutside = outside(e) }
    const up = (e) => { if (pressedOutside && outside(e)) dialog.close() }
    const onDialogClose = () => closeRef.current()
    dialog.addEventListener('pointerdown', down)
    dialog.addEventListener('pointerup', up)
    dialog.addEventListener('close', onDialogClose)
    return () => {
      dialog.removeEventListener('pointerdown', down)
      dialog.removeEventListener('pointerup', up)
      dialog.removeEventListener('close', onDialogClose)
      if (dialog.open) dialog.close()
    }
  }, [])
  return (
    <dialog ref={dialogRef} className="gta-modal" aria-labelledby="gta-modal-title" closedby="any">
        <div className="gta-modal-img">
          <img src="/promos/gta6-modal.png" alt="Grand Theft Auto VI" />
          <button className="gta-modal-x" onClick={() => dialogRef.current?.close()} aria-label="Fechar">{I.x}</button>
          <span className="gta-modal-badges"><span className="badge-promo">Promo Flow</span><span className="badge-psn">Gift card PSN</span></span>
        </div>
        <div className="gta-modal-body">
          <p className="gta-eyebrow">Leonida, PlayStation</p>
          <h1 id="gta-modal-title">Comprar GTA VI</h1>
          <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Escolha a edição e finalize com Pix — entrega digital na hora.</p>
          {editions.map((e) => {
            const p = byId(e.id)
            const selected = ed === e.id
            return (
              <button key={e.id} className={`ed-row ${selected ? 'sel' : ''}`} onClick={() => setEd(e.id)}>
                <span>
                  <span className="ed-name">{e.name}<span className={`ed-tag ${e.tagPink ? 'pink' : ''}`}>{e.tag}</span></span>
                  <span className="ed-desc" style={{ display: 'block' }}>{e.desc}</span>
                </span>
                <span className="ed-prices">
                  <span className="ed-old">{fmt(p.oldPrice)}</span>
                  <span className="ed-now">{fmt(p.price)}</span>
                </span>
                {selected && <span className="ed-radio" />}
              </button>
            )
          })}
          <div className="qty-row">
            <span style={{ fontWeight: 600, fontSize: 14 }}>Quantidade</span>
            <span className="qty-stepper">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Diminuir">−</button>
              {qty}
              <button onClick={() => setQty(Math.min(9, qty + 1))} aria-label="Aumentar">+</button>
            </span>
          </div>
          <div className="gta-total">
            <span><span className="lbl" style={{ display: 'block' }}>Total</span><span className="val">{fmt(total)}</span></span>
            <span className="pix"><b>{fmt(pix)} no Pix</b><span>5% OFF à vista</span></span>
          </div>
          <button className="gta-cta" onClick={() => { for (let i = 0; i < qty; i++) add(sel, false); dialogRef.current?.close(); nav('/checkout') }}>Comprar GTA VI</button>
        </div>
    </dialog>
  )
}

function Gta6() {
  useReveal([])
  const nav = useNavigate()
  const { add } = useCart()
  const [modal, setModal] = useState(false)
  const std = byId('gta-6-standard'), ult = byId('gta-6-ultimate')
  const lead = gtaFlashOn() ? std : ult
  useEffect(() => { if (lead) trackViewContent(lead) }, [lead?.id])
  const editions = [
    { p: std, name: 'Standard', popular: true, desc: 'Edição base com o jogo completo no lançamento.' },
    { p: ult, name: 'Ultimate', desc: 'Pacote premium · bônus exclusivos · melhor custo na promo.' },
  ]
  return (
    <main className="container-page">
      {modal && <GtaModal close={() => setModal(false)} />}
      <nav className="crumbs"><Link to="/">Início</Link><span>/</span><span>GTA VI · Promo</span></nav>
      <section className="gta-hero" data-reveal>
        <div className="gta-hero-in">
          <div>
            <p className="eyebrow" style={{ color: 'var(--acid)' }}>Oferta especial Flow</p>
            <h1>GTA VI<br /><span className="acid">{gtaFlashOn() ? 'Standard' : 'Ultimate'}</span></h1>
            <p style={{ color: 'var(--text-2)', lineHeight: 1.65, maxWidth: 520 }}>{gtaFlashOn() ? `Standard por ${fmt(std.price)} até as 00h. Gift card PlayStation, código digital no WhatsApp depois do Pix.` : 'Compre com gift card PlayStation, receba o código digital e deixe o saldo pronto pro lançamento.'}</p>
            <div className="buy-price" style={{ marginTop: '1.4rem' }}>
              <span className="now" style={{ fontFamily: 'var(--font-unbounded)', fontWeight: 900, fontSize: '2.2rem' }}>{fmt(lead.price)}</span>
              <span className="price-old">{fmt(lead.oldPrice)}</span>
              <span className="count-badge">{lead.off}</span>
            </div>
            <div style={{ display: 'flex', gap: '.7rem', flexWrap: 'wrap', marginTop: '1.6rem' }}>
              <button className="btn-acid" onClick={() => setModal(true)}>Comprar agora</button>
              <a className="btn-ghost" href="#edicoes">Ver edições</a>
            </div>
            <div className="gta-checks">
              {['Pix instantâneo', 'Entrega digital', 'Conta PSN BR'].map((t) => <span className="chip" key={t}>{I.check}{t}</span>)}
              <span className="chip" style={{ borderColor: '#ff5c7a80', color: '#ff5c7a' }}>18+</span>
            </div>
          </div>
          <div className="gta-img"><img src="/promos/gta6-modal.png" alt="Grand Theft Auto VI — arte promocional" /></div>
        </div>
      </section>

      <div className="steps" style={{ marginTop: '1.2rem' }} data-reveal-group>
        {[['PSN', 'Código digital', 'Código PSN por e-mail após o pagamento.'], ['PlayStation Store', 'Resgate na sua conta PSN BR.', ''], ['Pix instantâneo', 'Confirmação em segundos.', ''], ['Promo exclusiva', 'Preço especial só na Flow.', '']].slice(0, 3).map(([a, b, c]) => (
          <div className="step card-surface" key={b} style={{ padding: '1.4rem 1.6rem' }}>
            <p className="eyebrow" style={{ color: 'var(--acid)' }}>{a}</p><h3 style={{ margin: '6px 0 4px' }}>{b}</h3>{c && <p>{c}</p>}
          </div>
        ))}
        <Link to={`/produto/${ult.id}`} className="step card-surface" style={{ padding: '1.4rem 1.6rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <p className="eyebrow" style={{ color: 'var(--acid)' }}>Promo exclusiva</p>
          <h3 style={{ margin: '6px 0 4px' }}>Preço especial só na Flow.</h3>
          <p style={{ color: 'var(--flow)', fontWeight: 700 }}>Pegar promo</p>
        </Link>
      </div>

      <section className="section" id="edicoes" style={{ paddingBottom: '1rem' }}>
        <div data-reveal>
          <h2 className="font-display" style={{ fontSize: 'clamp(1.5rem,3.4vw,2.3rem)', fontWeight: 800 }}>Escolha sua edição</h2>
          <p style={{ color: 'var(--text-2)', marginTop: 8 }}>Toque para abrir a compra rápida</p>
        </div>
        <div className="editions" data-reveal-group>
          {editions.map(({ p, name, popular, desc }) => (
            <article className="edition card-surface" key={p.id}>
              {popular && <span className="popular">Mais popular</span>}
              {!popular && <span className="popular" style={{ background: 'var(--ink-3)', border: '1px solid var(--line-strong)', color: 'var(--acid)' }}>Oferta Flow</span>}
              <img src={p.img} alt={p.name} style={{ borderRadius: 14, height: 190, width: '100%', objectFit: 'cover', marginBottom: 16 }} />
              <h3>{name}</h3><p>{desc}</p>
              <div className="buy-price"><span className="now" style={{ fontFamily: 'var(--font-unbounded)', fontWeight: 800, fontSize: '1.6rem' }}>{fmt(p.price)}</span><span className="price-old">{fmt(p.oldPrice)}</span></div>
              <button className="btn-acid" style={{ marginTop: 16 }} onClick={() => setModal(true)}>Comprar</button>
            </article>
          ))}
        </div>
        <div data-reveal onClick={() => setModal(true)} style={{ marginTop: '2rem', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--line)', position: 'relative', cursor: 'pointer' }}>
          <img src="/banners/gta-psn.png" alt="Cupom GTA VI · 6x sem juros" style={{ width: '100%', height: 240, objectFit: 'cover' }} />
          <span style={{ position: 'absolute', right: 20, bottom: 20 }} className="btn-acid">Aproveitar agora</span>
        </div>
      </section>
    </main>
  )
}

/* ---------- Search ---------- */
function Search() {
  const q = new URLSearchParams(useLocation().search).get('q') || ''
  const results = useMemo(() => allProducts().filter((p) => (p.name + p.brand + p.cat).toLowerCase().includes(q.toLowerCase())), [q])
  return (
    <main className="container-page">
      <div className="page-head"><p className="eyebrow">Busca</p><h1>“{q}”</h1><p>{results.length} resultado(s) encontrado(s)</p></div>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="grid-products cols-6">{results.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        {results.length === 0 && <p style={{ color: 'var(--text-2)', padding: '2rem 0' }}>Nada por aqui. Tente “Roblox”, “PSN” ou “Free Fire”.</p>}
      </section>
    </main>
  )
}

/* ---------- Checkout ---------- */
const CHECKOUT_ERRORS = {
  invalid_coupon: 'Cupom inválido.',
  amount_too_high: 'O limite por pedido no Pix é R$ 1.000,00. Divida o carrinho em dois pedidos.',
  invalid_request: 'Confira o WhatsApp informado (com DDD).',
  unavailable: 'Pagamento indisponível neste ambiente.',
}
const inp = { background: 'var(--ink)', border: '1px solid var(--line-strong)', borderRadius: 8, padding: '.85rem 1rem', color: 'var(--text)', fontSize: 15 }

function Checkout() {
  const { items, subtotal, coupon, applyCoupon, clear } = useCart()
  const { user } = useAuth()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState(null)
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [order, setOrder] = useState(null)
  const [result, setResult] = useState(null)
  const discount = coupon ? subtotal * (coupon.pct / 100) : 0
  const total = subtotal - discount
  const chargedRef = useRef(null)

  useEffect(() => {
    try { sessionStorage.removeItem('flow-order') } catch { /* ignore */ }
  }, [])
  useEffect(() => {
    if (items.length === 0) return
    trackInitiateCheckout(items, total)
  }, [])

  const pending = order && !['paid', 'awaiting_stock', 'fulfilled'].includes(result?.status)
  useEffect(() => {
    if (!pending) return
    let stop = false
    const poll = async () => {
      const r = await callFunction('order-status', { orderId: order.orderId, accessToken: order.accessToken })
      if (stop) return
      if (r.ok) {
        setResult(r.data)
        if (r.data.status !== 'pending') {
          const charged = chargedRef.current
          if (charged?.order?.orderId === order.orderId) {
            trackPurchase({ ...charged.order, status: r.data.status }, charged.items)
          }
          clear()
        }
      } else if (r.status === 404) {
        setOrder(null)
      }
    }
    poll()
    const t = setInterval(poll, 4000)
    return () => { stop = true; clearInterval(t) }
  }, [pending, order])

  const createCharge = async () => {
    setBusy(true); setError(null)
    const r = await callFunction('create-charge', {
      items: items.map((i) => ({ id: i.p.id, qty: i.qty })),
      coupon: coupon?.code,
      phone,
      email: user?.email,
    })
    setBusy(false)
    if (!r.ok) return setError(CHECKOUT_ERRORS[r.data?.error] ?? 'Não foi possível gerar o Pix agora. Tente novamente.')
    chargedRef.current = {
      order: r.data,
      items: items.map((it) => ({ id: it.p.id, name: it.p.name, qty: it.qty })),
    }
    setResult(null)
    setOrder(r.data)
  }
  const reset = () => { setOrder(null); setResult(null) }
  const expired = order && pending && order.expiresAt && Date.now() > Date.parse(order.expiresAt)

  if (items.length === 0 && !order) {
    return (
      <main className="container-page" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
        <h1 className="font-display" style={{ fontSize: '2rem', marginBottom: 12 }}>Seu carrinho está vazio</h1>
        <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Volte à loja e pegue as ofertas de hoje.</p>
        <button className="btn-acid" onClick={() => nav('/')}>Ver ofertas</button>
      </main>
    )
  }
  const delivered = result?.status === 'fulfilled'
  const settled = result && result.status !== 'pending'
  return (
    <main className="container-page">
      <div className="checkout">
        <p className="eyebrow" style={{ textAlign: 'center' }}>Checkout · Pix</p>
        <h1 className="font-display" style={{ textAlign: 'center', fontSize: '1.8rem', margin: '10px 0 22px' }}>Pague com Pix</h1>
        <div className="pix-card" aria-live="polite">
          {settled ? (
            <>
              <h2 className="font-display" style={{ fontSize: '1.4rem', margin: '10px 0' }}>{delivered ? 'Pagamento confirmado' : 'Pagamento confirmado · separando seu código'}</h2>
              {delivered
                ? result.codes.map((c) => <p key={c.code} className="copia">{byId(c.productId)?.name ?? c.productId}<br /><b style={{ color: 'var(--acid)' }}>{c.code}</b></p>)
                : <p style={{ color: 'var(--text-2)', lineHeight: 1.65 }}>Recebemos seu Pix. O código será enviado no WhatsApp assim que o estoque for liberado.</p>}
              <button className="btn-ghost" style={{ marginTop: 22 }} onClick={() => { reset(); nav('/') }}>Voltar à loja</button>
            </>
          ) : order ? (
            <>
              <p style={{ color: 'var(--text-2)' }}>Total a pagar</p>
              <p className="font-display" style={{ fontSize: '2.2rem', fontWeight: 800, margin: '6px 0' }}>{fmt(order.amountCents / 100)}</p>
              {order.discountCents > 0 && <p style={{ color: 'var(--acid)', fontWeight: 700 }}>Desconto · −{fmt(order.discountCents / 100)}</p>}
              {expired ? (
                <>
                  <p className="coupon-msg err" role="alert" style={{ margin: '18px 0' }}>Este Pix expirou.</p>
                  <button className="btn-acid" onClick={reset}>Gerar novo Pix</button>
                </>
              ) : (
                <>
                  <img className="pix-qr" src={order.pix.qr_code} alt="QR Code Pix" width="210" height="210" />
                  <p className="copia">{order.pix.copy_paste}</p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <CopyText text={order.pix.copy_paste} label="Copiar Pix copia e cola" />
                  </div>
                  <p style={{ color: 'var(--text-2)', fontSize: 14, marginTop: 18 }}>Aguardando pagamento… a confirmação aparece aqui sozinha.</p>
                </>
              )}
            </>
          ) : (
            <>
              <p style={{ color: 'var(--text-2)' }}>Total a pagar</p>
              <p className="font-display" style={{ fontSize: '2.2rem', fontWeight: 800, margin: '6px 0' }}>{fmt(total)}</p>
              {discount > 0 && <p style={{ color: 'var(--acid)', fontWeight: 700 }}>Cupom {coupon.code} · −{fmt(discount)}</p>}
              <div className="coupon-form" style={{ marginTop: 22 }}>
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CUPOM (EX: FLOW20)" aria-label="Cupom" />
                <button className="btn-ghost" style={{ padding: '.7rem 1.3rem' }} onClick={() => { const r = applyCoupon(code); setMsg({ ok: r.ok, t: r.msg }) }}>Aplicar</button>
              </div>
              {msg && <p className={`coupon-msg ${msg.ok ? 'ok' : 'err'}`} style={{ marginTop: 10 }}>{msg.t}</p>}
              <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" placeholder="Seu WhatsApp para receber o código" aria-label="WhatsApp" style={{ ...inp, width: '100%', marginTop: 18 }} />
              {error && <p role="alert" className="coupon-msg err" style={{ marginTop: 10 }}>{error}</p>}
              <button className="btn-acid" disabled={busy || phone.replace(/\D/g, '').length < 10} style={{ width: '100%', marginTop: 14 }} onClick={createCharge}>{busy ? 'Gerando Pix…' : 'Gerar Pix'}</button>
              {!user && <p style={{ color: 'var(--text-3)', fontSize: 12.5, marginTop: 14 }}>Quer acompanhar seus pedidos? <Link to="/entrar" state={{ from: '/checkout' }} className="auth-link">Entre na sua conta</Link>.</p>}
            </>
          )}
        </div>
        <ul style={{ listStyle: 'none', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map((it) => (
            <li key={it.p.id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)', fontSize: 14 }}>
              <span>{it.p.name} × {it.qty}</span><b style={{ color: 'var(--text)' }}>{fmt(it.p.price * it.qty)}</b>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}


function CopyText({ text, label }) {
  const [done, setDone] = useState(false)
  return <button className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(text) } catch {} setDone(true); setTimeout(() => setDone(false), 1800) }}>{done ? 'Copiado!' : label}</button>
}

/* ---------- Footer ---------- */
function Footer() {
  const socials = [
    ['Facebook', <svg key="f" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>],
    ['Instagram', <svg key="i" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg>],
    ['YouTube', <svg key="y" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>],
    ['X', <svg key="x" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-6.8 7.8L24 22h-6.3l-4.9-6.4L7.2 22H4l7.3-8.3L1.5 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7 3.9H5.2L17.8 20z"/></svg>],
    ['TikTok', <svg key="tk" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.3a4.8 4.8 0 0 1-3.5-4.6h-3.4v13.9a2.9 2.9 0 1 1-2-2.7V9.4a6.3 6.3 0 1 0 5.4 6.3V8.1a8.2 8.2 0 0 0 4.7 1.4V6.9c-.4 0-.8-.2-1.2-.6z"/></svg>],
    ['Discord', <svg key="d" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.2.4a18 18 0 0 1 1.9.9 15.6 15.6 0 0 0-14.2 0 18 18 0 0 1 1.9-.9L4.6 3a19.8 19.8 0 0 0-4.9 1.4A20.4 20.4 0 0 0 .2 18a19.9 19.9 0 0 0 6 3l.5-.7a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 13.6 0l.5.4a12.9 12.9 0 0 1-2 1l.5.7a19.9 19.9 0 0 0 6-3 20.4 20.4 0 0 0-.5-13.7zM8 15.3c-1.2 0-2.1-1-2.1-2.3S6.8 10.7 8 10.7s2.2 1 2.1 2.3c0 1.2-1 2.3-2.1 2.3zm8 0c-1.2 0-2.1-1-2.1-2.3s1-2.3 2.1-2.3 2.2 1 2.1 2.3c0 1.2-.9 2.3-2.1 2.3z"/></svg>],
  ]
  return (
    <footer id="contato">
      <div className="container-page">
        <div className="footer-grid">
          <div>
            <Link to="/" className="logo"><img src="/logo-flow.png" alt="Flow" style={{ width: 26, height: 26 }} />flow<span>.</span></Link>
            <p style={{ color: 'var(--text-2)', marginTop: 14, fontSize: 14, lineHeight: 1.6, maxWidth: 300 }}>Gift cards, recargas e créditos digitais com pagamento no Pix.</p>
            <div className="socials">{socials.map(([n, ic]) => <a key={n} href="#" aria-label={n} onClick={(e) => e.preventDefault()}>{ic}</a>)}</div>
          </div>
          <div><h4>Sobre</h4><ul>
            <li><a href="#contato">Sobre a Flow</a></li><li><Link to="/cadastro">Cadastre-se</Link></li>
            <li><a href="#contato">Política de reembolso</a></li><li><a href="#contato">Política de privacidade</a></li>
            <li><a href="#contato">Regras de conduta</a></li><li><a href="#contato">Termos de uso</a></li>
          </ul></div>
          <div><h4>Suporte</h4><ul>
            <li><a href="#contato">Atendimento via ticket</a></li><li><a href="#contato">Atendimento via ticket (sem acesso à conta)</a></li>
            <li><a href="#contato">Atendimento via WhatsApp</a></li><li><a href="#contato">Atendimento por Chat</a></li>
          </ul></div>
          <div><h4>Afiliados</h4><ul><li><a href="#contato">Programa de afiliados</a></li></ul></div>
        </div>
        <div className="footer-mark" aria-hidden="true">flow.</div>
        <div className="footer-bottom">
          <p>© 2026, Flow. TODOS OS DIREITOS RESERVADOS. Todas as marcas são propriedade dos seus respectivos donos nos EUA e em outros países.</p>
          <p>Os horários do site seguem a Hora Oficial de Brasília (GMT-3).</p>
          <p>Flow · Gift cards e recargas digitais. E-mail: contato@flow.games</p>
        </div>
      </div>
    </footer>
  )
}

/* ---------- Support ---------- */
function Support() {
  const [open, setOpen] = useState(false)
  return (
    <div className="support">
      {open && (
        <div className="support-panel glass">
          <div className="sp-head">
            <b style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{I.head} Precisa de ajuda?</b>
            <p style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>Está com dúvidas? Fala com a gente.</p>
          </div>
          <div className="sp-body">
            <div className="sp-msg">Olá! Sobre qual produto você tem dúvida? Normalmente respondemos em poucos minutos.</div>
            <a href="https://wa.me/5511999999999" target="_blank" rel="noreferrer">Atendimento via WhatsApp</a>
            <a href="mailto:contato@flow.games">Atendimento via ticket</a>
            <a href="#contato" onClick={() => setOpen(false)}>Atendimento por Chat</a>
          </div>
        </div>
      )}
      <button className="support-bubble" onClick={() => setOpen(!open)}>
        <span className="sb-ic">{I.head}</span>
        <span>{open ? 'Fechar' : <>Precisa de ajuda?<b>Está com dúvidas?</b></>}</span>
      </button>
    </div>
  )
}

/* ---------- Cart drawer ---------- */
function CartDrawer({ open, close }) {
  const { items, setQty, remove, subtotal, coupon, applyCoupon, clearCoupon } = useCart()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState(null)
  const dialogRef = useRef(null)
  const closeRef = useRef(close)
  closeRef.current = close
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    let pressedOutside = false
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const down = (e) => { pressedOutside = outside(e) }
    const up = (e) => { if (pressedOutside && outside(e)) dialog.close() }
    const onDialogClose = () => closeRef.current()
    dialog.addEventListener('pointerdown', down)
    dialog.addEventListener('pointerup', up)
    dialog.addEventListener('close', onDialogClose)
    return () => {
      dialog.removeEventListener('pointerdown', down)
      dialog.removeEventListener('pointerup', up)
      dialog.removeEventListener('close', onDialogClose)
    }
  }, [])
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])
  const discount = coupon ? subtotal * (coupon.pct / 100) : 0
  return (
    <dialog ref={dialogRef} className="drawer" aria-labelledby="cart-title" closedby="any">
        <div className="drawer-head"><h1 id="cart-title">Seu carrinho</h1><button className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Fechar">{I.x}</button></div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">Seu carrinho está vazio.<br />Adicione um gift card e pague no Pix.</div>
          ) : items.map((it) => (
            <div className="cart-item" key={it.p.id}>
              <img src={it.p.img} alt="" />
              <div style={{ flex: 1 }}>
                <b>{it.p.name}</b>
                <div className="cp">{fmt(it.p.price * it.qty)}</div>
                <span className="qty">
                  <button onClick={() => setQty(it.p.id, it.qty - 1)} aria-label="Diminuir">−</button>{it.qty}
                  <button onClick={() => setQty(it.p.id, it.qty + 1)} aria-label="Aumentar">+</button>
                </span>
              </div>
              <button className="remove" onClick={() => remove(it.p.id)}>Remover</button>
            </div>
          ))}
          {items.length > 0 && (
            <>
              <div className="coupon-form">
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CUPOM (EX: FLOW20)" />
                <button className="btn-ghost" style={{ padding: '.7rem 1.2rem' }} onClick={() => { const r = applyCoupon(code); setMsg(r.ok ? { ok: true, t: r.msg } : { ok: false, t: r.msg }) }}>Aplicar</button>
              </div>
              {msg && <p className={`coupon-msg ${msg.ok ? 'ok' : 'err'}`}>{msg.t}</p>}
              {coupon && <p className="coupon-msg ok">Cupom {coupon.code} ativo (−{coupon.pct}%) <button onClick={clearCoupon} style={{ color: 'var(--danger)', fontWeight: 700, marginLeft: 6 }}>remover</button></p>}
            </>
          )}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="total-row"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            {discount > 0 && <div className="total-row"><span>Desconto ({coupon.code})</span><span style={{ color: 'var(--acid)' }}>−{fmt(discount)}</span></div>}
            <div className="total-row grand"><span>Total no Pix</span><span>{fmt(subtotal - discount)}</span></div>
            <button className="btn-acid" style={{ width: '100%', marginTop: 8 }} onClick={() => { dialogRef.current?.close(); nav('/checkout') }}>Finalizar no Pix</button>
          </div>
        )}
    </dialog>
  )
}

function NotFound() {
  return (
    <main className="container-page notfound">
      <h1>404</h1>
      <p style={{ color: 'var(--text-2)', margin: '1rem 0 1.8rem' }}>Página não encontrada.</p>
      <Link className="btn-acid" to="/">Voltar à loja</Link>
    </main>
  )
}

/* ---------- SEO: título/meta por rota (SPA) ---------- */
function useSeo(pathname) {
  useEffect(() => {
    const pm = pathname.match(/^\/produto\/([\w-]+)/)
    const cm = pathname.match(/^\/categoria\/([\w-]+)/)
    const p = pm && byId(pm[1])
    const c = cm && CATEGORIES[cm[1]]
    let title = 'Flow — Gift cards, recargas e créditos digitais com desconto no Pix'
    let desc = 'Gift cards PSN, Xbox, Roblox, Free Fire, Game Pass e mais com até 20% OFF. Pague no Pix e receba o código no WhatsApp em segundos. Sem cadastro.'
    if (p) {
      title = `${p.name} — ${fmt(p.price)} | Flow`
      desc = `Compre ${p.name} por ${fmt(p.price)} (de ${fmt(p.oldPrice)}, economize ${fmt(p.save)}). Pix aprovado em segundos, código no WhatsApp na hora. Entrega digital Flow.`
    } else if (c) {
      title = `${c.name} com desconto — Flow`
      desc = c.desc || desc
    } else if (pathname === '/gta-6') {
      const flash = gtaFlashOn()
      title = flash ? 'GTA VI Standard por R$ 225 até 00h — Flow' : 'GTA VI Ultimate e Standard com desconto — Flow'
      desc = flash
        ? 'GTA VI Standard por R$ 225 até meia-noite. Gift card PlayStation, código no WhatsApp, Pix em segundos.'
        : 'Compre GTA VI com gift card PlayStation na Flow com até 20% OFF. Código digital PSN no WhatsApp, Pix em segundos.'
    }
    document.title = title
    const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val) }
    set('meta[name="description"]', 'content', desc)
    set('meta[property="og:title"]', 'content', title)
    set('meta[property="og:description"]', 'content', desc)
    set('link[rel="canonical"]', 'href', `https://www.flowgames.online${pathname === '/' ? '/' : pathname}`)
  }, [pathname])
}

function useLeft(endsAt) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (Date.now() >= endsAt) return undefined
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= endsAt) clearInterval(id)
    }, 1000)
    return () => clearInterval(id)
  }, [endsAt])
  const left = Math.max(0, endsAt - now)
  const total = Math.floor(left / 1000)
  const hh = String(Math.floor(total / 3600)).padStart(2, '0')
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const ss = String(total % 60).padStart(2, '0')
  return { left, clock: `${hh}:${mm}:${ss}` }
}

function FlashPromo() {
  const product = byId('gta-6-standard')
  const { add } = useCart()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { left, clock } = useLeft(GTA_FLASH_ENDS)
  const dismissed = useRef(false)
  const [open, setOpen] = useState(false)
  const dialogRef = useRef(null)

  useEffect(() => {
    try { sessionStorage.removeItem('flow-gta-flash') } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (!gtaFlashOn() || dismissed.current) return
    setOpen(pathname !== '/checkout')
  }, [pathname])

  const show = open && left > 0 && gtaFlashOn() && pathname !== '/checkout'

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    let pressedOutside = false
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const down = (e) => { pressedOutside = outside(e) }
    const up = (e) => { if (pressedOutside && outside(e)) { dismissed.current = true; dialog.close() } }
    const onClose = () => {
      if (dialogRef.current?.open) return
      setOpen(false)
    }
    dialog.addEventListener('pointerdown', down)
    dialog.addEventListener('pointerup', up)
    dialog.addEventListener('close', onClose)
    return () => {
      dialog.removeEventListener('pointerdown', down)
      dialog.removeEventListener('pointerup', up)
      dialog.removeEventListener('close', onClose)
      if (dialog.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (show && !dialog.open) dialog.showModal()
    else if (!show && dialog.open) dialog.close()
  }, [show])

  if (!product || (!open && !gtaFlashOn())) return null

  return (
    <dialog ref={dialogRef} className="flash" aria-labelledby="flash-title" closedby="any">
      <div className="flash-img">
        <img src={product.img} alt="Grand Theft Auto VI" />
        <button className="gta-modal-x" type="button" onClick={() => { dismissed.current = true; dialogRef.current?.close() }} aria-label="Fechar">{I.x}</button>
      </div>
      <div className="flash-body">
        <p className="flash-eyebrow">Standard · gift card PSN · acaba à meia-noite</p>
        <h1 id="flash-title">GTA VI por {fmt(product.price)}</h1>
        <p className="flash-was">De {fmt(product.oldPrice)}</p>
        <p className="flash-clock" role="timer" aria-live="off">Acaba em {clock}</p>
        <button
          className="btn-acid flash-cta"
          type="button"
          onClick={() => {
            dismissed.current = true
            add(product, false)
            dialogRef.current?.close()
            nav('/checkout')
          }}
        >
          Garantir por {fmt(product.price)}
        </button>
        <button className="flash-later" type="button" onClick={() => { dismissed.current = true; dialogRef.current?.close() }}>Continuar na loja</button>
      </div>
    </dialog>
  )
}

/* ---------- App ---------- */
export default function App() {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('flow-cart') || '[]') } catch { return [] } })
  const [cartOpen, setCartOpen] = useState(false)
  const [coupon, setCoupon] = useState(null)
  const [toast, setToast] = useState(null)
  const location = useLocation()
  useSeo(location.pathname)
  useEffect(() => { trackPageView(location.pathname) }, [location.pathname])

  useEffect(() => { localStorage.setItem('flow-cart', JSON.stringify(items)) }, [items])
  useEffect(() => { window.scrollTo(0, 0); setCartOpen(false) }, [location.pathname])
  const showToast = (t) => { setToast(t); setTimeout(() => setToast(null), 2200) }
  const value = useMemo(() => ({
    items,
    count: items.reduce((a, i) => a + i.qty, 0),
    subtotal: items.reduce((a, i) => a + i.p.price * i.qty, 0),
    coupon,
    openCart: () => setCartOpen(true),
    add: (p, notify = true) => {
      setItems((prev) => {
        const ex = prev.find((i) => i.p.id === p.id)
        return ex ? prev.map((i) => i.p.id === p.id ? { ...i, qty: i.qty + 1, p } : i) : [...prev, { p, qty: 1 }]
      })
      trackAddToCart(p)
      if (notify) showToast('Adicionado ao carrinho')
    },
    setQty: (id, qty) => setItems((prev) => qty <= 0 ? prev.filter((i) => i.p.id !== id) : prev.map((i) => i.p.id === id ? { ...i, qty } : i)),
    remove: (id) => setItems((prev) => prev.filter((i) => i.p.id !== id)),
    applyCoupon: (code) => {
      const c = COUPONS.find((x) => x.code === code.trim().toUpperCase())
      if (!c) return { ok: false, msg: 'Cupom inválido.' }
      setCoupon(c); return { ok: true, msg: `Cupom ${c.code} aplicado: −${c.pct}%` }
    },
    clearCoupon: () => setCoupon(null),
    clear: () => { setItems([]); setCoupon(null) },
  }), [items, coupon])

  return (
    <CartCtx.Provider value={value}>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categoria/:slug" element={<Category />} />
        <Route path="/produto/:id" element={<Product />} />
        <Route path="/gta-6" element={<Gta6 />} />
        <Route path="/busca" element={<Search />} />
        <Route path="/cadastro" element={<AuthPage mode="signup" />} />
        <Route path="/entrar" element={<AuthPage mode="login" />} />
        <Route path="/conta" element={<Account />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <Support />
      <CartDrawer open={cartOpen} close={() => setCartOpen(false)} />
      <FlashPromo />
      {toast && <div className="toast">{toast}</div>}
    </CartCtx.Provider>
  )
}
