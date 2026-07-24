/**
 * CSS ADA Rules — WCAG 2.1 AA + Best Practices
 * Checks for patterns that commonly cause accessibility failures in stylesheets.
 */

module.exports = [
  // ── Focus ────────────────────────────────────────────────────────────────
  {
    id: 'focus-outline-none',
    description: 'outline:none or outline:0 removes focus indicator — keyboard users cannot see focus',
    wcag: '2.4.7',
    impact: 'critical',
    test: css => /outline\s*:\s*(none|0)\b/i.test(css) && !/:focus-visible/.test(css),
  },
  {
    id: 'focus-visible-missing',
    description: ':focus style defined but :focus-visible not defined — may hide focus for mouse users unintentionally',
    wcag: '2.4.7',
    impact: 'moderate',
    test: css => /:focus\s*\{/.test(css) && !/:focus-visible\s*\{/.test(css),
  },

  // ── Color & Contrast ─────────────────────────────────────────────────────
  {
    id: 'color-only-meaning',
    description: 'Detected color-only state classes (e.g. .error, .success) — ensure non-color indicator also exists',
    wcag: '1.4.1',
    impact: 'moderate',
    test: css => /\.(error|success|warning|danger|invalid|valid)\s*\{[^}]*color\s*:/gi.test(css),
  },
  {
    id: 'low-opacity-text',
    description: 'opacity below 0.5 on text elements may fail contrast requirements',
    wcag: '1.4.3',
    impact: 'moderate',
    test: css => /opacity\s*:\s*0\.[0-4]\d*/i.test(css),
  },

  // ── Font Size ────────────────────────────────────────────────────────────
  {
    id: 'font-size-px-small',
    description: 'Font size below 12px — fails readability and WCAG 1.4.4 resize text',
    wcag: '1.4.4',
    impact: 'serious',
    test: css => /font-size\s*:\s*([0-9]+)px/.test(css) && (() => {
      const matches = [...css.matchAll(/font-size\s*:\s*([0-9]+)px/gi)];
      return matches.some(m => parseInt(m[1]) < 12);
    })(),
  },
  {
    id: 'font-size-fixed',
    description: 'Font size in px instead of rem/em — prevents user browser font scaling',
    wcag: '1.4.4',
    impact: 'moderate',
    test: css => /font-size\s*:\s*[0-9]+px/i.test(css),
  },

  // ── Motion & Animation ───────────────────────────────────────────────────
  {
    id: 'animation-no-prefers-reduced-motion',
    description: 'CSS animation/transition used without @media (prefers-reduced-motion) guard',
    wcag: '2.3.3',
    impact: 'serious',
    test: css =>
      /(animation|transition)\s*:/.test(css) &&
      !/@media[^{]*prefers-reduced-motion/.test(css),
  },

  // ── Pointer & Touch ──────────────────────────────────────────────────────
  {
    id: 'touch-target-small',
    description: 'Touch target smaller than 44x44px — fails WCAG 2.5.5',
    wcag: '2.5.5',
    impact: 'moderate',
    test: css => {
      const hMatches = [...css.matchAll(/height\s*:\s*([0-9]+)px/gi)];
      const wMatches = [...css.matchAll(/width\s*:\s*([0-9]+)px/gi)];
      return hMatches.some(m => parseInt(m[1]) < 44) || wMatches.some(m => parseInt(m[1]) < 44);
    },
  },

  // ── Visibility ───────────────────────────────────────────────────────────
  {
    id: 'visibility-hidden-interactive',
    description: 'visibility:hidden or display:none may hide focusable elements from AT',
    wcag: '1.3.1',
    impact: 'moderate',
    test: css => /(visibility\s*:\s*hidden|display\s*:\s*none)/.test(css),
  },

  // ── Cursor ───────────────────────────────────────────────────────────────
  {
    id: 'pointer-events-none',
    description: 'pointer-events:none disables mouse interaction — ensure keyboard alternative exists',
    wcag: '2.1.1',
    impact: 'moderate',
    test: css => /pointer-events\s*:\s*none/i.test(css),
  },
];
