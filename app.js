/*
 * NexaDigital app.js (project root — loaded by index.html as ./app.js)
 *
 * - Consumes design tokens from ./tokens.json (CSS variables + theme)
 * - Bidirectional/RTL: toggles dir/lang/data-lang, swaps [data-en]/[data-ar]
 *   text, updates font stack via CSS ([dir="rtl"] in styles.css), persists choice
 */

// Fallback mirroring tokens.json so the page still works from file://
// (where fetch('./tokens.json') may be blocked). Keep in sync with tokens.json.
const TOKEN_FALLBACK = {
  colors: { action: '#0056D2', bg: '#FFFFFF', surface: '#F8F9FA', text: '#1A1A1A', muted: '#5F6368', border: '#E0E0E0', success: '#1E7E34', error: '#C62828' },
  themes: { default: { accent: '#0056D2', bg: '#FFFFFF' }, ramadan: { accent: '#8A6508', bg: '#FDFBF7' } },
  radii: { sm: '4px', md: '8px', lg: '16px', full: '999px' },
  shadows: { sm: '0 1px 2px rgba(0,0,0,0.05)', md: '0 4px 6px rgba(0,0,0,0.1)', lg: '0 10px 15px rgba(0,0,0,0.1)' },
  motion: { fast: '150ms ease-in-out', normal: '300ms ease-in-out', slow: '500ms ease-in-out' },
  focusRing: '0 0 0 3px rgba(0, 86, 210, 0.3)',
  zIndices: { base: 0, docked: 10, modal: 100 },
  fontStack: {
    en: '"Inter", system-ui, -apple-system, sans-serif',
    ar: '"Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif',
  },
};

let tokens = TOKEN_FALLBACK;

/** Inject tokens.json values as CSS custom properties consumed by styles.css. */
function applyTokens(t) {
  const root = document.documentElement;
  const set = (k, v) => root.style.setProperty(k, v);
  Object.entries(t.colors || {}).forEach(([name, value]) => set(`--color-${name}`, value));
  set('--accent', t.themes?.default?.accent || t.colors?.action);
  set('--bg', t.themes?.default?.bg || t.colors?.bg);
  set('--text', t.colors?.text);
  Object.entries(t.radii || {}).forEach(([n, v]) => set(`--radius-${n}`, v));
  Object.entries(t.shadows || {}).forEach(([n, v]) => set(`--shadow-${n}`, v));
  Object.entries(t.motion || {}).forEach(([n, v]) => set(`--motion-${n}`, v));
  if (t.focusRing) set('--focus-ring', t.focusRing);
  Object.entries(t.zIndices || {}).forEach(([n, v]) => set(`--z-${n}`, String(v)));
  if (t.fontStack?.en) set('--font-en', t.fontStack.en);
  if (t.fontStack?.ar) set('--font-ar', t.fontStack.ar);
}

async function loadTokens() {
  try {
    const res = await fetch('tokens.json', { cache: 'no-cache' });
    if (res.ok) tokens = await res.json();
  } catch (_) {
    /* file:// or offline: TOKEN_FALLBACK already applied */
  }
  applyTokens(tokens);
}

/** Apply a language: direction, font (CSS), and localized strings. */
function applyLanguage(lang) {
  const isAr = lang === 'ar';
  const root = document.documentElement;
  root.dir = isAr ? 'rtl' : 'ltr';
  root.lang = isAr ? 'ar' : 'en';
  root.dataset.lang = isAr ? 'ar' : 'en';
  document.getElementById('lang-toggle')?.setAttribute('aria-pressed', String(isAr));
  document.querySelectorAll('[data-en], [data-ar]').forEach((el) => {
    const next = isAr ? el.dataset.ar : el.dataset.en;
    if (next) el.textContent = next;
  });
  try { localStorage.setItem('nexadigital-lang', isAr ? 'ar' : 'en'); } catch (_) {}
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: isAr ? 'ar' : 'en', dir: root.dir } }));
}

function initialLanguage() {
  const param = new URLSearchParams(location.search).get('lang');
  if (param === 'ar' || param === 'en') return param;
  try {
    const saved = localStorage.getItem('nexadigital-lang');
    if (saved === 'ar' || saved === 'en') return saved;
  } catch (_) {}
  return document.documentElement.lang === 'ar' ? 'ar' : 'en';
}

const hydrate = () => {
  document.querySelectorAll('*').forEach((el) => {
    const t = el.textContent;
    if (t && t.includes('{{')) {
      el.textContent = t.replace(/\{\{(\w+)\}\}/g, '[TBD]');
    }
  });
};

document.getElementById('lang-toggle')?.addEventListener('click', () => {
  applyLanguage(document.documentElement.dir === 'rtl' ? 'en' : 'ar');
});

window.dataLayer = window.dataLayer || [];
document.querySelectorAll('[data-analytics]').forEach((el) => {
  el.addEventListener('click', () => window.dataLayer.push({ event: el.dataset.analytics }));
});

window.addEventListener('load', async () => {
  await loadTokens();
  applyLanguage(initialLanguage());
  hydrate();
});
