# Yendo! · Viajes a medida desde Tandil

Sitio de [Yendo!](https://www.instagram.com/yendotandil/), agencia de diseño y planificación de viajes personalizados. Producción: https://yendotandil.vercel.app

Sitio estático en **Astro** (HTML ya generado, sin SPA), **Tailwind v4**, **GSAP + ScrollTrigger + Lenis** para el movimiento y **Three.js** solo en la variante del globo.

## Desarrollo

```bash
npm install
cp .env.example .env   # opcional: claves de PostHog, Web3Forms y Turnstile
npm run dev            # http://localhost:4321
npm run build && npm run preview
npm run check          # tipos y plantillas
```

Requiere Node 22.23 o superior.

## Dónde se edita cada cosa

| Qué | Archivo |
|---|---|
| Teléfono, redes, datos legales, textos SEO | `src/config/site.ts` |
| Servicios y pasos de "Cómo trabajamos" | `src/content/services.ts` |
| Calendario "12 meses, 12 destinos" | `src/content/calendar.ts` |
| "Lo que nadie te cuenta" | `src/content/truths.ts` |
| Testimonios, historias destacadas y reels | `src/content/travelers.ts` |
| Preguntas frecuentes (también alimentan el schema FAQPage) | `src/content/faq.ts` |
| Destinos de cada sección (sellos y globo) | `src/data/stops.ts` |

Lo que falta confirmar con Yendo! está marcado con `TODO-CONTENT` (buscalo en el código).

## Hero: A/B test y killswitch

`src/config/experiments.ts`:

```ts
export const HERO_MODE: 'route' | 'globe' | 'ab' = 'ab';
```

- `route`: ruta dibujada que recorre la página y estampa sellos (SVG + GSAP, casi sin peso extra).
- `globe`: globo de puntos que gira hacia el destino de cada sección y queda como mini-mapa. Se pinta primero en Canvas 2D y Three.js (~130 KB gz) se carga recién con la primera interacción, y solo en dispositivos capaces.
- `ab`: 50/50 por visitante. Cada evento de PostHog lleva `hero_variant`.

Sin deploy: si el feature flag `hero-variant` de PostHog devuelve `route` o `globe`, esa variante queda fija desde la siguiente carga. Para QA: `/?hero=route` o `/?hero=globe`.

## Métricas (PostHog)

Se cargan diferidas y solo si existe `PUBLIC_POSTHOG_KEY`. Sin consentimiento miden en memoria (sin cookies, sin grabaciones); al aceptar el banner pasan a persistentes y se habilitan las grabaciones con los campos enmascarados.

Eventos propios: `cta_clicked` (location, type), `whatsapp_opened`, `section_viewed`, `scroll_depth`, `hero_variant_exposed`, `quote_started`, `quote_step_completed`, `quote_validation_error`, `quote_prefilled`, `quote_abandoned`, `quote_submitted`, `thank_you_viewed`, `calendar_month_selected`, `faq_opened`, `testimonial_video_played`, `outbound_click`, `consent_updated`, `not_found_viewed`.

Para medir en componentes nuevos alcanza con atributos: `data-track="cta_clicked" data-track-location="hero"`.

## Cotizador

Abre WhatsApp con el mensaje armado y, si hay `PUBLIC_WEB3FORMS_KEY`, manda una copia por mail. Antispam: honeypot y tiempo mínimo. Turnstile se activa al cargar `PUBLIC_TURNSTILE_SITE_KEY`, pero en Web3Forms requiere plan Pro.

## Íconos, OG y globo

- `node scripts/generate-icons.mjs`: regenera favicons, íconos PWA y `og.jpg` desde `assets-src/`. Volver a correrlo cuando llegue el logo oficial.
- `node scripts/generate-land-mask.mjs`: regenera la máscara de continentes del globo (Natural Earth, dominio público).

## Skills de agente

En `.claude/skills/` (GSAP oficiales, Three.js y calidad web). Ver `.claude/skills/README.md`.
