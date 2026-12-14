# Flow V2 — versão alta conversão 🔥

Mesma base visual do clone fiel (v1 em `../`), com camada de conversão por cima.
Rodando em `http://127.0.0.1:4174` (preview) · dev: `npm.cmd run dev -- --port 5174`

## O que a v2 adiciona

### Urgência e escassez
- **Countdown ao vivo** na topbar ("Volta às Aulas termina em 04:16:26"), na seção Promoções e na página de produto ("Preço relâmpago termina em…")
- **Estoque psicológico** por produto ("🔥 Restam só X códigos") + barrinha de estoque na página de produto
- **Espectadores ao vivo** ("186 pessoas vendo agora") que varia em tempo real

### Prova social
- Linha de estrelas 4,9/5 + "+120 mil pedidos" + avatares no hero
- **Toasts de compra** no canto ("Mariana de SP comprou PSN R$150 · agora há pouco") ciclando a cada ~14s, fechável (sessionStorage)
- Contagem de vendidos em cada card ("3.8 mil vendidos") e fileira de compradores recentes no produto

### Oferta irresistível
- **Preço no Pix com −5% extra** em todos os cards, no produto e no checkout ("R$ 128,25 no Pix · ou 12x de R$ 11,25")
- **Barra de garantias**: entrega em ~30s, reembolso garantido, Pix com desconto, suporte humano
- **Combo na página de produto** ("Complete o pedido + COMBO −10% EXTRA" → "Levar os dois")
- **Upsell no carrinho** ("Quem comprou também levou") + barra de progresso pro cupom
- **1 clique pro FLOW20** no carrinho ("você está a 1 clique de 20% OFF")
- **Cupom surpresa FLOW10** (popup aos 22s ou 55% de scroll, 1x por sessão) — copia e aplica sozinho

### Visual premium
- Brilho varrendo os botões acid (shine animation), hover lift + sombra nos cards/promos, marquee mais rápido, glow no modal

## Notas
- Contadores/estoque/compras recentes são **placeholders de marketing** (determinísticos por produto em `src/data/products.js`: `soldCount`, `stockLeft`, `RECENT_BUYERS`). Próximo passo real: ligar em dados de verdade (pedidos recentes via API) e remover o que for inventado.
- FLOW10 já funciona no carrinho/checkout de verdade (mock).
