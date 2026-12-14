/**
 * Cotizador "Diseñá tu viaje".
 * Al enviar: abre WhatsApp con el mensaje armado (canal principal de Yendo!) y, si hay
 * PUBLIC_WEB3FORMS_KEY, manda una copia por mail para que ningún lead se pierda.
 */
import { track } from './analytics';
import { whatsappLink } from '../config/site';

const STORAGE = 'yendo_quote';
const STEP_NAMES = ['Destino', 'Fechas', 'Viajeros', 'Presupuesto', 'Estilo', 'Contacto'];
const WEB3FORMS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY as string | undefined;

export function initQuote() {
  const found = document.querySelector<HTMLFormElement>('[data-quote]');
  if (!found) return;
  const form: HTMLFormElement = found;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const btnNext = form.querySelector<HTMLButtonElement>('[data-next]')!;
  const btnBack = form.querySelector<HTMLButtonElement>('[data-back]')!;
  const btnSubmit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const progress = form.querySelector<HTMLElement>('[data-progress]')!;
  const stepN = form.querySelector<HTMLElement>('[data-step-n]')!;
  const stepName = form.querySelector<HTMLElement>('[data-step-name]')!;
  const stepDest = form.querySelector<HTMLElement>('[data-step-dest]')!;
  const openedAt = Date.now();
  let current = 0;
  let started = false;
  let submitted = false;

  const field = <T extends HTMLElement = HTMLInputElement>(name: string) => form.elements.namedItem(name) as unknown as T;
  const value = (name: string) => (new FormData(form).get(name) as string | null)?.trim() ?? '';

  // --- Persistencia del progreso en la pestaña ---
  function save() {
    const data: Record<string, string | string[]> = {};
    new FormData(form).forEach((v, k) => {
      if (k === 'botcheck') return;
      if (k === 'estilo') data[k] = [...((data[k] as string[]) ?? []), String(v)];
      else data[k] = String(v);
    });
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify({ data, step: current }));
    } catch {}
  }
  function restore() {
    try {
      const raw = sessionStorage.getItem(STORAGE);
      if (!raw) return;
      const { data, step } = JSON.parse(raw);
      Object.entries(data as Record<string, string | string[]>).forEach(([k, v]) => {
        const els = form.querySelectorAll<HTMLInputElement>(`[name="${k}"]`);
        els.forEach((el) => {
          if (el.type === 'radio' || el.type === 'checkbox') el.checked = Array.isArray(v) ? v.includes(el.value) : el.value === v;
          else el.value = String(v);
        });
      });
      show(Math.min(step ?? 0, steps.length - 1), false);
    } catch {}
  }

  function updateDest() {
    const d = value('destino_detalle') || value('destino');
    stepDest.textContent = d && d !== 'Todavía no sé' ? d.slice(0, 18) : '¿?';
  }

  function show(i: number, focus = true) {
    steps.forEach((s, k) => (s.hidden = k !== i));
    current = i;
    btnBack.hidden = i === 0;
    btnNext.hidden = i === steps.length - 1;
    btnSubmit.hidden = i !== steps.length - 1;
    progress.style.transform = `scaleX(${(i + 1) / steps.length})`;
    stepN.textContent = String(i + 1);
    stepName.textContent = STEP_NAMES[i];
    updateDest();
    if (focus) {
      steps[i].querySelector<HTMLElement>('legend')?.setAttribute('tabindex', '-1');
      steps[i].querySelector<HTMLElement>('legend')?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top;
      if (top < 0) {
        const lenis = (window as any).__lenis;
        lenis ? lenis.scrollTo(form, { offset: -90 }) : form.scrollIntoView({ block: 'start' });
      }
    }
  }

  function setError(step: HTMLElement, on: boolean) {
    const err = step.querySelector<HTMLElement>('[data-error]');
    if (err) err.hidden = !on;
  }

  function validate(i: number) {
    const step = steps[i];
    if (i === 0) {
      const ok = !!(value('destino') || value('destino_detalle'));
      setError(step, !ok);
      return ok;
    }
    if (i === steps.length - 1) {
      const nombre = field('nombre');
      const tel = field('telefono');
      const okName = value('nombre').length >= 2;
      const okTel = value('telefono').replace(/\D/g, '').length >= 8;
      nombre.setAttribute('aria-invalid', String(!okName));
      tel.setAttribute('aria-invalid', String(!okTel));
      setError(step, !(okName && okTel));
      if (!okName) nombre.focus();
      else if (!okTel) tel.focus();
      return okName && okTel;
    }
    return true;
  }

  btnNext.addEventListener('click', () => {
    if (!validate(current)) {
      track('quote_validation_error', { step: STEP_NAMES[current] });
      return;
    }
    track('quote_step_completed', { step: STEP_NAMES[current], step_index: current + 1 });
    show(current + 1);
    save();
  });
  btnBack.addEventListener('click', () => show(current - 1));

  form.addEventListener('input', () => {
    if (!started) {
      started = true;
      track('quote_started', { first_step: STEP_NAMES[current] });
    }
    setError(steps[current], false);
    updateDest();
    save();
  });

  // Steppers de viajeros
  form.querySelectorAll<HTMLButtonElement>('[data-inc],[data-dec]').forEach((b) =>
    b.addEventListener('click', () => {
      const name = b.dataset.inc ?? b.dataset.dec!;
      const input = field(name);
      const n = (parseInt(input.value, 10) || 0) + (b.dataset.inc ? 1 : -1);
      input.value = String(Math.max(Number(input.min), Math.min(Number(input.max), n)));
      form.dispatchEvent(new Event('input'));
    }),
  );

  // Elegir un chip de destino avanza solo en el paso 1 (menos toques en mobile)
  form.querySelectorAll<HTMLInputElement>('input[name="destino"]').forEach((r) =>
    r.addEventListener('change', () => {
      if (!value('destino_detalle') && current === 0) setTimeout(() => btnNext.click(), 220);
    }),
  );

  // Precarga desde el calendario
  window.addEventListener('yendo:prefill', (e) => {
    const { destino, cuando } = (e as CustomEvent<{ destino: string; cuando: string }>).detail;
    field('destino_detalle').value = destino;
    field<HTMLSelectElement>('cuando').value = cuando;
    show(1, false);
    updateDest();
    save();
    track('quote_prefilled', { source: 'calendario', destino, cuando });
  });

  // --- Envío ---
  function buildMessage() {
    const estilos = new FormData(form).getAll('estilo').join(', ');
    const adultos = value('adultos') || '1';
    const menores = value('menores') || '0';
    const viajeros = `${adultos} adulto${adultos === '1' ? '' : 's'}${menores !== '0' ? ` y ${menores} menor${menores === '1' ? '' : 'es'}` : ''}`;
    const lines = [
      `¡Hola Yendo! Soy ${value('nombre')} y quiero armar un viaje.`,
      '',
      `• Destino: ${[value('destino'), value('destino_detalle')].filter(Boolean).join(' · ')}`,
      `• Cuándo: ${value('cuando')}${value('duracion') ? ` (${value('duracion').toLowerCase()})` : ''}`,
      `• Viajamos: ${viajeros}${value('grupo') ? ` · ${value('grupo').toLowerCase()}` : ''}`,
      value('presupuesto') && `• Presupuesto por persona: ${value('presupuesto')}`,
      estilos && `• Nos gustaría: ${estilos.toLowerCase()}`,
      `• Asistencia al viajero: ${value('asistencia') === 'No' ? 'no por ahora' : 'sí, sumala'}`,
      value('comentario') && `• Comentario: ${value('comentario')}`,
    ];
    return lines.filter((l, i) => typeof l === 'string' && (l !== '' || i === 1)).join('\n');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (submitted) return;
    if (!validate(current)) return;
    const bot = (field('botcheck') as HTMLInputElement).checked || Date.now() - openedAt < 2500;
    const message = buildMessage();
    const props = {
      destino: value('destino') || 'otro',
      cuando: value('cuando'),
      presupuesto: value('presupuesto') || 'sin dato',
      grupo: value('grupo') || 'sin dato',
      viajeros: Number(value('adultos')) + Number(value('menores')),
      con_email: !!value('email'),
      asistencia: value('asistencia') !== 'No',
    };

    if (bot) {
      track('quote_blocked', { reason: 'honeypot_or_too_fast' });
      return;
    }
    submitted = true;

    // 1) WhatsApp: se abre dentro del gesto del usuario para que el navegador no lo bloquee.
    const wa = window.open(whatsappLink(message), '_blank');
    if (wa) wa.opener = null;

    // 2) Copia por mail (no bloquea; keepalive para que sobreviva a la navegación)
    if (WEB3FORMS_KEY) {
      const payload: Record<string, unknown> = {
        access_key: WEB3FORMS_KEY,
        subject: `Nueva consulta web: ${props.destino} · ${value('nombre')}`,
        from_name: 'Web Yendo!',
        nombre: value('nombre'),
        telefono: value('telefono'),
        email: value('email') || undefined,
        mensaje: message,
        hero_variant: document.documentElement.dataset.hero,
        pagina: location.href,
      };
      const ts = form.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
      if (ts?.value) payload['cf-turnstile-response'] = ts.value;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => track('quote_email_failed'));
    }

    track('quote_submitted', { ...props, whatsapp_opened: !!wa });
    try {
      sessionStorage.removeItem(STORAGE);
      sessionStorage.setItem('yendo_last_quote', message);
    } catch {}

    // 3) Página de gracias (conversión limpia). Si el navegador bloqueó la pestaña nueva,
    //    /gracias ofrece el botón para abrir WhatsApp.
    setTimeout(() => (location.href = `/gracias${wa ? '' : '?wa=1'}`), wa ? 400 : 0);
  });

  // Abandono: la persona empezó y se va sin enviar
  const onLeave = () => {
    if (started && !submitted) track('quote_abandoned', { last_step: STEP_NAMES[current], step_index: current + 1 });
  };
  window.addEventListener('pagehide', onLeave);

  restore();
}
