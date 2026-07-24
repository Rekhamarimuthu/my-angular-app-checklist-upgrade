/**
 * TypeScript ADA Rules — Angular-specific + General
 * Checks .ts files for accessibility anti-patterns.
 */

module.exports = [
  // ── Angular Component Metadata ───────────────────────────────────────────
  {
    id: 'angular-host-role',
    description: 'Angular component with custom element name missing host role — add host: { role: "..." } or role in template',
    wcag: '4.1.2',
    impact: 'moderate',
    test: ts =>
      /@Component\s*\(/.test(ts) &&
      /selector\s*:\s*'[a-z]+-[a-z-]+'/.test(ts) &&
      !(/host\s*:\s*\{[^}]*role/.test(ts)),
  },
  {
    id: 'angular-host-aria-label',
    description: 'Interactive Angular component missing host aria-label binding',
    wcag: '4.1.2',
    impact: 'moderate',
    test: ts =>
      /@Component/.test(ts) &&
      /\(click\)|\.emit\(|EventEmitter/.test(ts) &&
      !(/\[attr\.aria-label\]|aria-label/.test(ts)),
  },

  // ── Router & Navigation ──────────────────────────────────────────────────
  {
    id: 'router-navigate-no-focus',
    description: 'router.navigate() called without managing focus — screen readers may not announce new page',
    wcag: '2.4.3',
    impact: 'serious',
    test: ts =>
      /this\.router\.navigate/.test(ts) &&
      !/(focus\(\)|scrollIntoView|announce|LiveAnnouncer)/.test(ts),
  },
  {
    id: 'router-link-no-aria',
    description: 'routerLink used without aria-current or active state management',
    wcag: '2.4.4',
    impact: 'moderate',
    test: ts => /routerLink/.test(ts) && !(/aria-current/.test(ts)),
  },

  // ── Dynamic Content ──────────────────────────────────────────────────────
  {
    id: 'dynamic-content-no-live-region',
    description: 'Dynamic content update (setTimeout/setInterval/Subject) without aria-live or LiveAnnouncer',
    wcag: '4.1.3',
    impact: 'serious',
    test: ts =>
      /(setTimeout|setInterval|\.next\(|\.subscribe\()/.test(ts) &&
      !/(aria-live|LiveAnnouncer|ariaLive|announce\()/.test(ts),
  },
  {
    id: 'error-message-no-aria',
    description: 'Error/validation message set dynamically without aria-live="assertive" or role="alert"',
    wcag: '4.1.3',
    impact: 'serious',
    test: ts =>
      /(error|invalid|validation)\s*=\s*(true|'|")/.test(ts) &&
      !/(role="alert"|aria-live="assertive"|LiveAnnouncer)/.test(ts),
  },

  // ── Modal & Dialog ───────────────────────────────────────────────────────
  {
    id: 'modal-focus-trap',
    description: 'Modal/dialog component opened without focus trap or focus management',
    wcag: '2.1.2',
    impact: 'critical',
    test: ts =>
      /(modal|dialog|overlay)\s*=\s*true|showModal|openDialog/.test(ts) &&
      !/(FocusTrap|cdkTrapFocus|focus\(\)|FocusMonitor)/.test(ts),
  },
  {
    id: 'modal-escape-close',
    description: 'Modal component missing Escape key handler for keyboard dismissal',
    wcag: '2.1.1',
    impact: 'serious',
    test: ts =>
      /(modal|dialog|overlay)/.test(ts) &&
      !/(Escape|keydown|KeyboardEvent|HostListener.*keydown)/.test(ts),
  },

  // ── Images & Icons ───────────────────────────────────────────────────────
  {
    id: 'icon-no-aria-hidden',
    description: 'Icon/SVG component used without aria-hidden="true" or aria-label — decorative icons must be hidden from AT',
    wcag: '1.1.1',
    impact: 'moderate',
    test: ts =>
      /(mat-icon|fa-icon|ng-icon|<svg)/.test(ts) &&
      !/(aria-hidden|aria-label)/.test(ts),
  },

  // ── Color & Theme ────────────────────────────────────────────────────────
  {
    id: 'color-scheme-no-prefers',
    description: 'Color/theme switching without checking prefers-color-scheme media query',
    wcag: '1.4.3',
    impact: 'moderate',
    test: ts =>
      /(darkMode|theme|colorScheme)/.test(ts) &&
      !/(prefers-color-scheme|matchMedia)/.test(ts),
  },

  // ── Keyboard ─────────────────────────────────────────────────────────────
  {
    id: 'click-no-keyboard',
    description: '(click) handler without corresponding (keydown)/(keyup) — not keyboard accessible',
    wcag: '2.1.1',
    impact: 'serious',
    test: ts =>
      /\(click\)\s*=/.test(ts) &&
      !/(keydown|keyup|keypress|HostListener.*key)/.test(ts) &&
      !/<(button|a)\b/.test(ts),
  },

  // ── Live Announcer ───────────────────────────────────────────────────────
  {
    id: 'toast-no-announce',
    description: 'Toast/snackbar/notification shown without LiveAnnouncer — screen readers miss it',
    wcag: '4.1.3',
    impact: 'serious',
    test: ts =>
      /(snackBar|toast|notification|alert)\.(open|show|success|error)/.test(ts) &&
      !/(LiveAnnouncer|announce\(|aria-live)/.test(ts),
  },
];
