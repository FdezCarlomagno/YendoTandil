/** Consentimiento de cookies. 'granted' | 'denied' | null (sin decidir). */
export type Consent = 'granted' | 'denied' | null;
const KEY = 'yendo_consent';

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Exclude<Consent, null>) {
  try {
    localStorage.setItem(KEY, v);
  } catch {}
  window.dispatchEvent(new CustomEvent('yendo:consent', { detail: v }));
}
