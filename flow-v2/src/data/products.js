const P = (id, name, brand, cat, img, price, oldPrice, off, tag) => ({
  id, name, brand, cat, img, price, oldPrice, off, tag,
  save: +(oldPrice - price).toFixed(2),
})

// --- v2: prova social / urgência (determinístico por produto) ---
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0)
export const soldCount = (p) => 120 + (hash(p.id) % 3800)
export const stockLeft = (p) => 3 + (hash(p.id + 'st') % 14)
export const pixPrice = (p) => +(p.price * 0.95).toFixed(2)
export const pixSave = (p) => +(p.price - pixPrice(p)).toFixed(2)
export const installment = (p) => Math.min(12, Math.max(1, Math.floor(p.price / 25)))
export const fmtSold = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')} mil` : `${n}`)

export const RECENT_BUYERS = [
  ['Mariana', 'SP', 'PSN R$150', 2], ['Lucas', 'MG', '1.700 Robux', 5], ['Ana Beatriz', 'BA', 'Diamantes FF', 1],
  ['Pedro', 'RJ', 'Game Pass Ultimate', 8], ['Juliana', 'PR', 'LoL R$100', 3], ['Felipe', 'RS', 'GTA VI Ultimate', 12],
  ['Camila', 'GO', '800 Robux', 4], ['Rafael', 'PE', 'Xbox R$200', 6], ['Beatriz', 'SC', 'Valorant R$50', 2],
  ['Gabriel', 'CE', '4.500 Robux', 9], ['Sofia', 'AM', 'PSN R$300', 7], ['Thiago', 'DF', 'Free Fire 5.600', 3],
]
export const fmt = (v) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const PRODUCTS = [
  // Roblox
  P('rbx-400','Roblox — 400 Robux + bônus · Gift Card Digital','Roblox','roblox','/products/rbx-400.png',17.91,21.90,'−18%','TOP'),
  P('rbx-800','Roblox — 800 Robux + bônus · Gift Card Digital','Roblox','roblox','/products/rbx-800.png',31.41,36.90,'−15%',''),
  P('rbx-1700','Roblox — 1.700 Robux + bônus · Gift Card Digital','Roblox','roblox','/products/rbx-1700.png',65.61,76.90,'−15%','Mais vendido'),
  P('rbx-4500','Roblox — 4.500 Robux + bônus · Gift Card Digital','Roblox','roblox','/products/rbx-4500.png',166.41,194.90,'−15%','Melhor preço'),
  P('rbx-10000','Roblox — 10.000 Robux + bônus · Gift Card Digital','Roblox','roblox','/products/rbx-10000.png',359.91,421.00,'−15%','TOP'),
  // PlayStation
  P('psn-150','R$150 Gift Card PlayStation Store - Cartão Presente [Exclusivo Brasil]','PSN','playstation','/products/psn-150.png',135.00,150.00,'−10%',''),
  P('psn-300','R$300 Gift Card PlayStation Store - Cartão Presente [Exclusivo Brasil]','PSN','playstation','/products/psn-300.png',270.00,300.00,'−10%',''),
  P('psn-360','R$360 Gift Card PlayStation Store - Cartão Presente [Exclusivo Brasil]','PSN','playstation','/products/psn-360.png',324.00,360.00,'−10%',''),
  P('psn-400','R$400 Gift Card PlayStation Store - Cartão Presente [Exclusivo Brasil]','PSN','playstation','/products/psn-400.png',360.00,400.00,'−10%',''),
  P('gta-6-standard','Grand Theft Auto VI — Standard Edition (Gift Card PSN)','PSN','playstation','/promos/gta6-modal.png',279.00,349.90,'−20%','PROMO'),
  P('gta-6-ultimate','Grand Theft Auto VI — Ultimate Edition (Gift Card PSN)','PSN','playstation','/promos/gta6-modal.png',319.00,399.90,'−20%','ULTIMATE'),
  P('fifa-29-standard','EA Sports FC 29 — Standard Edition (Gift Card Digital)','PSN','playstation','/promos/gta6-modal.png',199.90,229.90,'−13%','NOVO'),
  P('fifa-29-ultimate','EA Sports FC 29 — Ultimate Edition (Gift Card Digital)','PSN','playstation','/promos/gta6-modal.png',299.90,349.90,'−14%','ULTIMATE'),
  // Free Fire
  P('ff-1060','Recarga Free Fire - 1.060 Diamantes +10% de Bônus','Free Fire','free-fire','/products/ff-1060.png',37.65,44.99,'−16%',''),
  P('ff-2180','Recarga Free Fire - 2.180 Diamantes +10% de Bônus','Free Fire','free-fire','/products/ff-2180.png',73.65,87.99,'−16%',''),
  P('ff-5600','Recarga Free Fire - 5.600 Diamantes +10% de Bônus','Free Fire','free-fire','/products/ff-5600.png',175.75,209.99,'−16%',''),
  P('ff-22400','Recarga Free Fire - 22.400 Diamantes +10% de Bônus','Free Fire','free-fire','/products/ff-22400.png',703.04,839.96,'−16%',''),
  // Xbox
  P('xbox-200','R$ 200 Gift Card Xbox - Cartão Presente Digital','Xbox','xbox','/products/xbox-200.png',180.00,200.00,'−10%',''),
  P('xbox-combo','Combo! Gift Card Xbox R$ 100 + R$ 200','Xbox','xbox','/products/xbox-combo.png',270.00,300.00,'−10%','Combo'),
  P('gp-ultimate','Microsoft Xbox Game Pass Ultimate 1M','Xbox','xbox','/products/gp-ultimate.png',69.21,76.90,'−10%',''),
  P('gp-premium','Microsoft Xbox Game Pass Premium 1M','Xbox','xbox','/products/gp-premium.png',53.91,59.90,'−10%',''),
  // Riot
  P('lol-50','R$50 League of Legends - PC - Cartão Presente Digital [Exclusivo Brasil]','Riot','riot','/products/lol-50.png',43.20,50.00,'−14%',''),
  P('lol-100','R$100 League of Legends - PC - Cartão Presente Digital [Exclusivo Brasil]','Riot','riot','/products/lol-100.png',86.40,100.00,'−14%',''),
  P('val-50','R$50 Valorant - Cartão Presente Digital [Exclusivo Brasil]','Riot','riot','/products/val-50.png',43.20,50.00,'−14%',''),
  P('val-100','R$100 Valorant - Cartão Presente Digital [Exclusivo Brasil]','Riot','riot','/products/val-100.png',86.40,100.00,'−14%',''),
  P('lol-20','R$20 League of Legends - PC - Cartão Presente Digital [Exclusivo Brasil]','Riot','riot','/products/lol-20.png',17.28,20.00,'−14%',''),
]

export const CATEGORIES = {
  roblox: { name: 'Roblox', banner: '/banners/roblox.png', badge: '5% OFF · Melhores preços', desc: 'Compre Robux com os melhores preços da Flow. Gift cards digitais com 5% OFF, entrega imediata e até 25% a mais de Robux.' },
  playstation: { name: 'PlayStation', banner: '/banners/gta-psn.png', badge: '10% OFF · Cupom PLAYNASFERIAS', desc: 'Gift cards PlayStation Store com desconto, saldo para GTA VI e lançamentos. Código digital enviado na hora no seu WhatsApp.' },
  playstation_: { name: 'PlayStation' },
  'free-fire': { name: 'Free Fire', banner: '/banners/free-fire.png', badge: '16% OFF no PIX', desc: 'Recarga de Diamantes Free Fire com +10% de bônus. Pague no Pix e receba em segundos, sem precisar de login.' },
  xbox: { name: 'Xbox', banner: '/banners/game-pass.png', badge: '10% OFF', desc: 'Gift cards Xbox e Game Pass com desconto. Ultimate e Premium com entrega digital imediata para conta brasileira.' },
  riot: { name: 'Gift Cards Riot', banner: '/promos/lol.png', badge: 'LoL & Valorant · 14% OFF no Pix', desc: 'RP para League of Legends e pontos Valorant com 14% OFF no Pix. Cartão presente digital para conta BR.' },
  console: { name: 'Console', desc: 'PlayStation, Xbox e Nintendo em um só lugar.' },
  mobile: { name: 'Jogos Mobile', desc: 'Free Fire, Roblox e recargas mobile com desconto.' },
  cupons: { name: 'Cupons Flow', badge: 'Campanha especial · Natal Flow', desc: 'Fim de ano liberado: presenteie com gift cards PlayStation, Xbox, Free Fire, Riot e mais. 20% OFF em todos os produtos com o cupom exclusivo de Natal.' },
}

export const byCat = (cat) => PRODUCTS.filter((p) => p.cat === cat)
export const byId = (id) => PRODUCTS.find((p) => p.id === id)

export const BANNERS = [
  { img: '/banners/gta-psn.png', href: '/gta-6', title: 'Grand Theft Auto VI — PlayStation', sub: 'Cupom de desconto · 6x sem juros em gift cards PSN' },
  { img: '/banners/roblox.png', href: '/categoria/roblox', title: 'Roblox — Robux com bônus', sub: 'Até 25% a mais de Robux · entrega imediata' },
  { img: '/banners/free-fire.png', href: '/categoria/free-fire', title: 'Free Fire — Diamantes +10%', sub: '16% OFF no Pix · bônus em toda recarga' },
  { img: '/banners/game-pass.png', href: '/categoria/xbox', title: 'Game Pass — Ultimate e Premium', sub: '10% OFF · código digital na hora' },
  { img: '/banners/nintendo.png', href: '/categoria/console', title: 'Nintendo — Gift Cards', sub: 'Saldo para eShop brasileira' },
]

export const PROMOS = [
  { img: '/promos/gta6-modal.png', href: '/gta-6', label: 'GTA VI Ultimate — promo exclusiva Flow', big: true },
  { img: '/promos/free-fire.png', href: '/categoria/free-fire', label: 'Free Fire — Diamantes com +10% de bônus' },
  { img: '/promos/game-pass.png', href: '/categoria/xbox', label: 'Game Pass Essential 3M — R$ 34,81 por mês' },
  { img: '/promos/roblox.png', href: '/categoria/roblox', label: 'Roblox — Robux com 5% OFF e os melhores preços' },
  { img: '/promos/lol.png', href: '/categoria/riot', label: 'League of Legends — RP com desconto' },
]

export const COUPONS = [
  { code: 'FLOW20', pct: 20, title: '20% OFF · Natal Flow', desc: 'Válido em PlayStation, Xbox, Free Fire, LoL, Valorant e toda a loja', rules: 'Regras: Cupom FLOW20 concede 20% de desconto na campanha de Natal Flow. Não cumulativo com outras promoções. Um uso por conta Flow. Digite o código no checkout para aplicar o desconto em qualquer produto da loja.' },
  { code: 'PLAYNASFERIAS', pct: 10, title: '10% OFF · PlayStation', desc: 'Válido em gift cards PlayStation Store selecionados', rules: 'Regras: Cupom PLAYNASFERIAS concede 10% de desconto em produtos PlayStation. Digite o código no carrinho para aplicar.' },
  { code: 'FLOW10', pct: 10, title: '10% OFF extra · só hoje', desc: 'Cupom surpresa liberado pra você', rules: 'Regras: Cupom FLOW10 concede 10% de desconto extra. Digite o código no carrinho para aplicar.' },
]

export const FAQ = [
  { q: 'Em quanto tempo recebo o código?', a: 'Assim que o banco confirma o Pix, o que costuma levar poucos segundos. Logo em seguida enviamos o código no WhatsApp que você informou no checkout.' },
  { q: 'Preciso criar conta para comprar?', a: 'Não. Você compra como visitante, informa seu WhatsApp e recebe o código direto nele. Cadastro é opcional.' },
  { q: 'Quais formas de pagamento vocês aceitam?', a: 'Pix (aprovação em segundos) e cartão de crédito. O QR Code Pix é gerado na hora, sem boleto e sem espera.' },
  { q: 'Os códigos funcionam em conta brasileira?', a: 'Sim. Todos os gift cards vendidos na Flow são para contas brasileiras (BR). Confira a região do produto antes de comprar.' },
  { q: 'Como uso um cupom?', a: 'Adicione produtos ao carrinho, abra o carrinho e digite o código (ex.: FLOW20) no campo de cupom. O desconto é aplicado na hora sobre o total.' },
]

export const REDEEM = {
  roblox: { q: 'Como resgatar Robux / Gift Card Roblox', a: 'Acesse roblox.com/redeem, faça login na sua conta, cole o código do cartão e confirme. Os Robux serão adicionados à sua conta.' },
  playstation: { q: 'Como resgatar o gift card PlayStation', a: 'Na PSN, acesse Configurações → Gerenciamento da conta → Resgatar códigos, ou pela PlayStation Store toque em “… → Resgatar códigos”. Cole o código e confirme o saldo.' },
  'free-fire': { q: 'Como recarregar Diamantes Free Fire', a: 'Acesse o site oficial de recarga da Garena, informe seu ID de jogador e insira o código. Os diamantes entram na conta em segundos.' },
  xbox: { q: 'Como resgatar o gift card Xbox', a: 'Em xbox.com/redeem ou no console em Pagamentos e assinaturas → Resgatar um código, cole o código e confirme.' },
  riot: { q: 'Como resgatar RP / pontos Valorant', a: 'No checkout do jogo, escolha “Cartão presente Riot” como forma de pagamento e insira o código. O saldo é creditado na conta.' },
}
