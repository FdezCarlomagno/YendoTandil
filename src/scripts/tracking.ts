/**
 * Métricas de producto con PostHog.
 * - Sin consentimiento: medición anónima en memoria (sin cookies ni localStorage, sin grabaciones).
 * - Con consentimiento: persistencia + grabación de sesiones con todos los inputs enmascarados.
 * - PostHog se carga diferido (no compite con la carga inicial). Sin PUBLIC_POSTHOG_KEY no carga nada.
 * - El flag `hero-variant` sirve de killswitch remoto: si devuelve 'route' o 'globe', esa variante
 *   queda fija desde la próxima carga. Ver src/config/experiments.ts.
 */
import { setSink, track } from './analytics';
import { getConsent } from './consent';
import { HERO_FLAG_KEY, HERO_MODE } from '../config/experiments';

const KEY = import.meta.env.PUBLIC_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.PUBLIC_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';

// ---------- Eventos de interfaz (funcionan con o sin PostHog: van a la cola) ----------

// Clicks declarativos: data-track="evento" data-track-location="hero" ...
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
  if (!el) return;
  const props: Record<string, string> = {};
  for (const [k, v] of Object.entries(el.dataset)) {
    if (k.startsWith('track') && k !== 'track' && v) props[k.slice(5).replace(/^./, (c) => c.toLowerCase())] = v;
  }
  track(el.dataset.track!, props);
  if (el.dataset.trackType === 'whatsapp') track('whatsapp_opened', { location: props.location });
});

// Secciones vistas (una vez cada una)
const seen = new Set<string>();
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      const id = (en.target as HTMLElement).dataset.trackSection!;
      if (en.isIntersecting && !seen.has(id)) {
        seen.add(id);
        track('section_viewed', { section: id, order: seen.size });
        io.unobserve(en.target);
      }
    });
  },
  { threshold: 0.35 },
);
document.querySelectorAll('[data-track-section]').forEach((s) => io.observe(s));

// Profundidad de scroll
const marks = [25, 50, 75, 100];
const hit = new Set<number>();
let raf = 0;
window.addEventListener(
  'scroll',
  () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      const pct = h > 0 ? (scrollY / h) * 100 : 100;
      for (const m of marks) if (pct >= m - 1 && !hit.has(m)) (hit.add(m), track('scroll_depth', { percent: m }));
    });
  },
  { passive: true },
);

if (document.documentElement.dataset.hero && document.getElementById('inicio')) {
  track('hero_variant_exposed', { mode: document.documentElement.dataset.heroMode });
}

// ---------- PostHog ----------
async function loadPostHog() {
  if (!KEY) return;
  const { default: posthog } = await import('posthog-js');
  const granted = getConsent() === 'granted';
  posthog.init(KEY, {
    api_host: HOST,
    persistence: granted ? 'localStorage+cookie' : 'memory',
    person_profiles: 'identified_only',
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,
    capture_performance: { web_vitals: true },
    disable_session_recording: !granted,
    session_recording: { maskAllInputs: true, maskTextSelector: '[data-private]' },
    respect_dnt: true,
  });
  posthog.register({ hero_variant: document.documentElement.dataset.hero, hero_mode: document.documentElement.dataset.heroMode });
  setSink((event, props) => posthog.capture(event, props));

  window.addEventListener('yendo:consent', (e) => {
    const v = (e as CustomEvent<'granted' | 'denied'>).detail;
    if (v === 'granted') {
      posthog.set_config({ persistence: 'localStorage+cookie' });
      posthog.startSessionRecording();
    } else {
      posthog.stopSessionRecording();
      posthog.set_config({ persistence: 'memory' });
    }
    posthog.capture('consent_updated', { consent: v });
  });

  // Killswitch remoto del hero
  if (HERO_MODE === 'ab') {
    posthog.onFeatureFlags(() => {
      const v = posthog.getFeatureFlag(HERO_FLAG_KEY);
      try {
        if (v === 'route' || v === 'globe') localStorage.setItem('yendo_hero_override', v);
        else localStorage.removeItem('yendo_hero_override');
      } catch {}
    });
  }
}

const idle = (cb: () => void) =>
  'requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 2000);
if (document.readyState === 'complete') idle(loadPostHog);
else window.addEventListener('load', () => idle(loadPostHog), { once: true });
