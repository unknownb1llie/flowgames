# Flow — clone em React

Recriação do site flowgames.online em **React + Vite + GSAP**, com as mesmas rotas, produtos, preços, imagens e identidade visual (paleta `--ink/#06070b`, `--acid/#c8ff2e`, `--flow/#2f6bff`, fontes Geist/Geist Mono/Unbounded originais).

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/ pra publicar em qualquer host com fallback SPA
npm run preview  # preview do build
```

> No Windows, se o PowerShell bloquear o `npm`, use `npm.cmd`.

## Rotas (iguais ao site original)

| Rota | Página |
|---|---|
| `/` | Home: hero com parallax GSAP, promos, seções 01–05, vitrine, como funciona, FAQ, newsletter |
| `/categoria/roblox` `/categoria/playstation` `/categoria/free-fire` `/categoria/xbox` `/categoria/riot` `/categoria/console` `/categoria/mobile` | Categoria com banner e grade |
| `/categoria/cupons` | Cupons Flow (FLOW20 / PLAYNASFERIAS) + todos os produtos com selo −20% |
| `/produto/:id` | Produto: preço, estoque, passos Pix, FAQ de resgate, relacionados, barra de compra fixa |
| `/gta-6` | Landing GTA VI Standard/Ultimate |
| `/busca?q=` | Busca |
| `/cadastro` | Cadastro (mock) |
| `/checkout` | Checkout Pix (mock): QR placeholder + copia e cola, cupom, campo WhatsApp |

## Estrutura

- `src/App.jsx` — páginas, header, footer, carrinho (drawer + localStorage), suporte
- `src/data/products.js` — catálogo completo (26 produtos), categorias, banners, cupons, FAQ
- `src/index.css` — tokens e classes originais (`btn-acid`, `btn-ghost`, `eyebrow`, `container-page`, `grid-bg`, `glass`, `text-outline`...)
- `public/products|promos|banners` — imagens originais do site
- `public/fonts` — Geist, Geist Mono e Unbounded (latin) originais

## GSAP (como no original)

- Timeline de entrada do hero (título linha a linha, chips, cards com stagger)
- Parallax da palavra FLOW no scroll (scrub) e do collage com o mouse (`quickTo`, profundidade por card)
- `ScrollTrigger` revelando seções e grades de produtos (`data-reveal` / `data-reveal-group`) em todas as páginas
- Cards do hero flutuando (CSS) + hover endireita/endireita-z`

## Para voltar a vender (back-end pendente)

O front está completo, mas pagamento e entrega são **mock**:

1. **Pix real**: integrar gateway (Mercado Pago / Efíondera / ASAAS...) — trocar o QR placeholder do `/checkout` pela cobrança do provedor e confirmar via webhook.
2. **Entrega no WhatsApp**: ao confirmar o Pix, enviar o código do estoque pela API do WhatsApp Business (Twilio/Meta) para o número informado.
3. **Estoque de códigos**: tabela `codigos(produto_id, codigo, usado)` consumida no webhook.
4. **Admin**: painel simples pra cadastrar códigos/produtos (hoje o catálogo fica em `src/data/products.js`).

Cupons que já funcionam no carrinho: `FLOW20` (−20%) e `PLAYNASFERIAS` (−10%).
