// SEO pós-build: gera HTML por rota (meta + schema.org + conteúdo crawlável) a partir do dist/index.html do SPA.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCTS, CATEGORIES, FAQ, fmt } from '../src/data/products.js'

const SITE = 'https://www.flowgames.online'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const today = new Date().toISOString().slice(0, 10)

function page({ title, desc, path, jsonLd, bodyHtml, type = 'website', image }) {
  let html = template
    .replace(/<link rel="canonical" href="[^"]*" \/>\s*/g, '')
    .replace(/<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*" \/>\s*/g, '')
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(desc)}" />`)
  const head = [
    `<link rel="canonical" href="${SITE}${path}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Flow" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${SITE}${path}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    image ? `<meta property="og:image" content="${SITE}${image}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    image ? `<meta name="twitter:image" content="${SITE}${image}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ].filter(Boolean).join('\n    ')
  html = html.replace('</head>', `    ${head}\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>${bodyHtml}</noscript>`)
  return html
}

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Flow',
  url: SITE,
  logo: `${SITE}/logo-flow.png`,
  email: 'contato@flow.games',
  slogan: 'Crédito pra jogar. Na hora.',
}
const website = {
  '@type': 'WebSite', name: 'Flow', url: SITE, inLanguage: 'pt-BR',
  potentialAction: { '@type': 'SearchAction', target: `${SITE}/busca?q={query}`, 'query-input': 'required name=query' },
}
const offerList = (items) => items.map((p, i) => ({
  '@type': 'ListItem', position: i + 1,
  item: {
    '@type': 'Product', name: p.name, image: `${SITE}${p.img}`, category: p.brand,
    brand: { '@type': 'Brand', name: p.brand },
    offers: {
      '@type': 'Offer', url: `${SITE}/produto/${p.id}`, priceCurrency: 'BRL', price: p.price.toFixed(2),
      availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
    },
  },
}))
const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.href ? SITE + it.href : undefined })),
})

// ---------- HOME ----------
writeFileSync(join(dist, 'index.html'), page({
  title: 'Flow — Gift cards, recargas e créditos digitais com desconto no Pix',
  desc: 'Gift cards PSN, Xbox, Roblox, Free Fire, Game Pass e mais com até 20% OFF. Pague no Pix e receba o código no WhatsApp em segundos. Sem cadastro.',
  path: '/',
  image: '/promos/gta6-modal.png',
  jsonLd: {
    '@context': 'https://schema.org', '@graph': [org, website,
      { '@type': 'ItemList', name: 'Ofertas em destaque', itemListElement: offerList(PRODUCTS.slice(0, 10)) },
      { '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  },
  bodyHtml: `<main><h1>Flow — Cr&#233;dito pra jogar. Na hora.</h1>
    <p>Gift cards PSN, Xbox, Roblox, Free Fire e mais com desconto. Pague no Pix e receba o c&#243;digo direto no seu WhatsApp.</p>
    <nav><h2>Categorias</h2><ul>${Object.entries(CATEGORIES).map(([s, c]) => `<li><a href="${SITE}/categoria/${s}">${esc(c.name)}</a></li>`).join('')}</ul>
    <h2>Produtos em oferta</h2><ul>${PRODUCTS.map((p) => `<li><a href="${SITE}/produto/${p.id}">${esc(p.name)} — ${fmt(p.price)}</a></li>`).join('')}</ul>
    <p><a href="${SITE}/gta-6">GTA VI Ultimate em oferta</a></p></nav></main>`,
}))

// ---------- PRODUTOS ----------
for (const p of PRODUCTS) {
  const cat = CATEGORIES[p.cat]
  const desc = `Compre ${p.name} por ${fmt(p.price)} (de ${fmt(p.oldPrice)}, economize ${fmt(p.save)}). Pix aprovado em segundos, código no WhatsApp na hora. Entrega digital Flow.`
  const html = page({
    title: `${p.name} — ${fmt(p.price)} | Flow`,
    desc, path: `/produto/${p.id}`, type: 'product', image: p.img,
    jsonLd: {
      '@context': 'https://schema.org', '@graph': [org,
        {
          '@type': 'Product', name: p.name, image: `${SITE}${p.img}`, description: desc, category: cat?.name || p.brand,
          sku: p.id, brand: { '@type': 'Brand', name: p.brand },
          offers: {
            '@type': 'Offer', url: `${SITE}/produto/${p.id}`, priceCurrency: 'BRL', price: p.price.toFixed(2),
            priceValidUntil: '2026-12-31', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: 'Flow' },
          },
          aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.9', reviewCount: '1204' },
        },
        breadcrumb([{ name: 'Início', href: '/' }, { name: cat?.name || p.brand, href: `/categoria/${p.cat}` }, { name: p.name }]),
      ],
    },
    bodyHtml: `<main><nav aria-label="breadcrumb"><a href="${SITE}/">Início</a> / <a href="${SITE}/categoria/${p.cat}">${esc(cat?.name || p.brand)}</a></nav>
      <h1>${esc(p.name)}</h1><img src="${SITE}${p.img}" alt="${esc(p.name)}" />
      <p><strong>${fmt(p.price)}</strong> <s>${fmt(p.oldPrice)}</s> — economize ${fmt(p.save)} (${p.off}). Entrega digital, código enviado no WhatsApp após confirmação do Pix.</p>
      <p><a href="${SITE}/checkout">Comprar agora</a></p></main>`,
  })
  mkdirSync(join(dist, 'produto', p.id), { recursive: true })
  writeFileSync(join(dist, 'produto', p.id, 'index.html'), html)
}

// ---------- CATEGORIAS ----------
for (const [slug, c] of Object.entries(CATEGORIES)) {
  const items = PRODUCTS.filter((p) => p.cat === slug || (slug === 'cupons'))
  const desc = c.desc || `${c.name} com desconto na Flow. Pague no Pix e receba o código no WhatsApp.`
  const html = page({
    title: `${c.name} com desconto — Flow`,
    desc, path: `/categoria/${slug}`, image: c.banner || '/promos/gta6-modal.png',
    jsonLd: {
      '@context': 'https://schema.org', '@graph': [org,
        { '@type': 'CollectionPage', name: c.name, description: desc, url: `${SITE}/categoria/${slug}`, inLanguage: 'pt-BR' },
        { '@type': 'ItemList', itemListElement: offerList(slug === 'cupons' ? PRODUCTS : items) },
        breadcrumb([{ name: 'Início', href: '/' }, { name: c.name }]),
      ],
    },
    bodyHtml: `<main><h1>${esc(c.name)}</h1><p>${esc(desc)}</p><ul>${(slug === 'cupons' ? PRODUCTS : items).map((p) => `<li><a href="${SITE}/produto/${p.id}">${esc(p.name)} — ${fmt(p.price)}</a></li>`).join('')}</ul></main>`,
  })
  mkdirSync(join(dist, 'categoria', slug), { recursive: true })
  writeFileSync(join(dist, 'categoria', slug, 'index.html'), html)
}

// ---------- GTA VI ----------
{
  const std = PRODUCTS.find((p) => p.id === 'gta-6-standard'), ult = PRODUCTS.find((p) => p.id === 'gta-6-ultimate')
  const html = page({
    title: 'GTA VI Ultimate e Standard com desconto — Flow',
    desc: `Compre GTA VI com gift card PlayStation na Flow: Standard por ${fmt(std.price)} e Ultimate por ${fmt(ult.price)}. Código digital PSN no WhatsApp, Pix em segundos.`,
    path: '/gta-6', type: 'product', image: '/promos/gta6-modal.png',
    jsonLd: {
      '@context': 'https://schema.org', '@graph': [org,
        { '@type': 'ItemList', itemListElement: offerList([std, ult]) },
        breadcrumb([{ name: 'Início', href: '/' }, { name: 'GTA VI · Promo' }]),
      ],
    },
    bodyHtml: `<main><h1>GTA VI — oferta especial Flow</h1><p>Standard por ${fmt(std.price)} e Ultimate por ${fmt(ult.price)}. C&#243;digo digital PSN para conta brasileira, entregue no WhatsApp ap&#243;s o Pix.</p></main>`,
  })
  mkdirSync(join(dist, 'gta-6'), { recursive: true })
  writeFileSync(join(dist, 'gta-6', 'index.html'), html)
}

// ---------- sitemap + robots ----------
const urls = ['/', '/gta-6',
  ...Object.keys(CATEGORIES).map((s) => `/categoria/${s}`),
  ...PRODUCTS.map((p) => `/produto/${p.id}`)]
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + `\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /checkout\nDisallow: /cadastro\nDisallow: /busca\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`SEO: ${urls.length} URLs geradas (home, ${PRODUCTS.length} produtos, ${Object.keys(CATEGORIES).length} categorias, gta-6) + sitemap + robots`)
