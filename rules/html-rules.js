/**
 * HTML ADA Rules — WCAG 2.1 AA + Section 508 + Best Practices
 * Each rule: { id, description, wcag, impact, test(html) → true = violation }
 */

module.exports = [
  // ── Images ──────────────────────────────────────────────────────────────
  {
    id: 'img-alt',
    description: '<img> missing alt attribute',
    wcag: '1.1.1',
    impact: 'critical',
    test: html => /<img(?![^>]*\balt=)[^>]*>/gi.test(html),
  },
  {
    id: 'img-empty-alt-decorative',
    description: 'Decorative <img> should have alt="" not missing alt',
    wcag: '1.1.1',
    impact: 'moderate',
    test: html => /<img[^>]*role="presentation"(?![^>]*alt=)[^>]*>/gi.test(html),
  },

  // ── Forms ────────────────────────────────────────────────────────────────
  {
    id: 'input-label',
    description: '<input> missing label, aria-label, or aria-labelledby',
    wcag: '1.3.1',
    impact: 'critical',
    test: html => /<input(?![^>]*type="hidden")(?![^>]*\b(aria-label|aria-labelledby|id=)[^>]*)[^>]*>/gi.test(html),
  },
  {
    id: 'select-label',
    description: '<select> missing label or aria-label',
    wcag: '1.3.1',
    impact: 'serious',
    test: html => /<select(?![^>]*\b(aria-label|aria-labelledby|id=)[^>]*)[^>]*>/gi.test(html),
  },
  {
    id: 'textarea-label',
    description: '<textarea> missing aria-label or aria-labelledby',
    wcag: '1.3.1',
    impact: 'serious',
    test: html => /<textarea(?![^>]*\b(aria-label|aria-labelledby|id=)[^>]*)[^>]*>/gi.test(html),
  },
  {
    id: 'input-required-aria',
    description: 'Required <input> missing aria-required="true"',
    wcag: '1.3.5',
    impact: 'moderate',
    test: html => /<input[^>]*required(?![^>]*aria-required)[^>]*>/gi.test(html),
  },
  {
    id: 'fieldset-legend',
    description: '<fieldset> missing <legend> for group labeling',
    wcag: '1.3.1',
    impact: 'moderate',
    test: html => /<fieldset(?![^>]*aria-label)[^>]*>(?![\s\S]*?<legend)/gi.test(html),
  },

  // ── Buttons & Links ──────────────────────────────────────────────────────
  {
    id: 'button-empty',
    description: '<button> with no text or aria-label (inaccessible to screen readers)',
    wcag: '4.1.2',
    impact: 'critical',
    test: html => /<button(?![^>]*aria-label)[^>]*>\s*<\/button>/gi.test(html),
  },
  {
    id: 'anchor-empty',
    description: '<a> tag with no text or aria-label',
    wcag: '2.4.4',
    impact: 'serious',
    test: html => /<a(?![^>]*aria-label)[^>]*>\s*<\/a>/gi.test(html),
  },
  {
    id: 'anchor-new-tab-warning',
    description: '<a target="_blank"> missing rel="noopener" — security + UX issue',
    wcag: 'best-practice',
    impact: 'moderate',
    test: html => /<a[^>]*target="_blank"(?![^>]*rel="noopener")[^>]*>/gi.test(html),
  },

  // ── Headings ─────────────────────────────────────────────────────────────
  {
    id: 'heading-empty',
    description: 'Empty heading tag — meaningless to screen readers',
    wcag: '2.4.6',
    impact: 'moderate',
    test: html => /<h[1-6][^>]*>\s*<\/h[1-6]>/gi.test(html),
  },
  {
    id: 'multiple-h1',
    description: 'Multiple <h1> tags — only one h1 per page',
    wcag: '1.3.1',
    impact: 'moderate',
    test: html => (html.match(/<h1[\s>]/gi) || []).length > 1,
  },

  // ── ARIA ─────────────────────────────────────────────────────────────────
  {
    id: 'modal-aria',
    description: 'Modal/dialog missing role="dialog" and aria-modal="true"',
    wcag: '4.1.2',
    impact: 'serious',
    test: html =>
      /class="[^"]*modal[^"]*"/.test(html) &&
      !(/role="dialog"/.test(html) && /aria-modal="true"/.test(html)),
  },
  {
    id: 'aria-hidden-focusable',
    description: 'aria-hidden="true" on focusable element hides it from AT but not keyboard',
    wcag: '1.3.1',
    impact: 'serious',
    test: html => /<(button|a|input|select|textarea)[^>]*aria-hidden="true"[^>]*>/gi.test(html),
  },
  {
    id: 'tabindex-positive',
    description: 'Positive tabindex breaks natural tab order',
    wcag: '2.4.3',
    impact: 'moderate',
    test: html => /tabindex="[1-9][0-9]*"/i.test(html),
  },
  {
    id: 'autofocus',
    description: 'autofocus can disorient screen reader users',
    wcag: 'best-practice',
    impact: 'moderate',
    test: html => /\bautofocus\b/i.test(html),
  },

  // ── Tables ───────────────────────────────────────────────────────────────
  {
    id: 'table-caption',
    description: 'Data <table> missing <caption> or aria-label',
    wcag: '1.3.1',
    impact: 'moderate',
    test: html =>
      /<table(?![^>]*aria-label)[^>]*>/.test(html) &&
      !/<caption/.test(html),
  },
  {
    id: 'th-scope',
    description: '<th> missing scope attribute',
    wcag: '1.3.1',
    impact: 'moderate',
    test: html => /<th(?![^>]*\bscope=)[^>]*>/gi.test(html),
  },

  // ── Media ────────────────────────────────────────────────────────────────
  {
    id: 'video-captions',
    description: '<video> missing <track kind="captions"> for captions',
    wcag: '1.2.2',
    impact: 'critical',
    test: html =>
      /<video[^>]*>/.test(html) &&
      !/<track[^>]*kind="captions"/.test(html),
  },
  {
    id: 'audio-transcript',
    description: '<audio> element detected — ensure transcript is provided',
    wcag: '1.2.1',
    impact: 'moderate',
    test: html => /<audio[^>]*>/gi.test(html),
  },

  // ── Language ─────────────────────────────────────────────────────────────
  {
    id: 'html-lang',
    description: '<html> tag missing lang attribute',
    wcag: '3.1.1',
    impact: 'serious',
    test: html => /<html(?![^>]*\blang=)[^>]*>/i.test(html),
  },

  // ── Page Title ───────────────────────────────────────────────────────────
  {
    id: 'page-title',
    description: '<title> tag missing or empty',
    wcag: '2.4.2',
    impact: 'serious',
    test: html => !/<title>[^<]+<\/title>/i.test(html) && /<html/i.test(html),
  },
];
