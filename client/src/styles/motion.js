/**
 * Export B2B Motion Design System Tokens
 *
 * Strict Motion Principles:
 * 1. Purposeful: Guides attention, confirms action, or reveals hierarchy.
 * 2. Smooth & Intentional: Standardized cubic-bezier curves across every surface.
 * 3. Restraint: Small and quiet. Zero layout shift.
 * 4. Compositor only: Transform and Opacity only. Never width, height, top, or left.
 * 5. Instant bypass: Never block clicks, form fields, or the "Request a Quote" CTA.
 */

export const motionTokens = {
  duration: {
    instant: 0,
    micro: 150,    // Button active press, quick tactile feedback (150ms)
    hover: 280,    // Hovers, dropdowns, link underlines, arrow slides (280ms)
    ui: 400,       // Navbar glass crossfade, backdrop fade, FAB entrance (400ms)
    drawer: 440,   // Quote Basket drawer slide open (440ms)
    drawerExit: 320, // Quote Basket drawer slide close (320ms)
    pageExit: 240, // Route transition exit phase (240ms)
    page: 560,     // Route transition enter & hero choreography (560ms)
    reveal: 760,   // Scroll reveals (760ms — calm, clearly noticeable deceleration)
    reduced: 150,  // Opacity-only fade when prefers-reduced-motion is active (150ms)

    // Legacy aliases preserved for compatibility
    fast: 150,
    base: 280,
    slow: 760,
    hero: 680,
  },

  // Milliseconds formatted as CSS strings
  durationCss: {
    instant: '0ms',
    micro: '150ms',
    hover: '280ms',
    ui: '400ms',
    drawer: '440ms',
    drawerExit: '320ms',
    pageExit: '240ms',
    page: '560ms',
    reveal: '760ms',
    reduced: '150ms',
    fast: '150ms',
    base: '280ms',
    slow: '760ms',
    hero: '680ms',
  },

  // Easing curves (CSS cubic-bezier)
  easing: {
    // Luxurious deceleration curve: visible glide with a calm, unhurried settle
    standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
    // Symmetric curve for state transitions
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
    // Clean exit curve for departing elements & closing drawers
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    // Alias for standard entrance
    enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
    // Linear (strictly for continuous tickers/marquees)
    linear: 'linear',
  },

  // Easing strings for GSAP
  gsapEasing: {
    standard: 'power3.out',
    inOut: 'power2.inOut',
    enter: 'power3.out',
    exit: 'power2.in',
    linear: 'none',
  },

  // Stagger timings
  stagger: {
    fast: 0.05,    // 50ms between compact items
    base: 0.08,    // 80ms per item — clearly rhythmic without lagging
    ms: 80,        // 80ms per item
    maxItems: 5,   // Maximum 5 items per stagger group (320ms max stagger offset)
  },

  // Physical spatial travel distances (pixels)
  distance: {
    micro: 4,      // CTA arrow slide (4px)
    dropdown: 8,   // Dropdown popover vertical travel (8px)
    page: 12,      // Route exit/enter travel (12px)
    subtle: 12,    // Badges, secondary metadata
    reveal: 22,    // Standard scroll reveals (22px -> 0)
    hero: 26,      // Signature hero headline reveal
  },

  // Scroll reveal defaults (triggers at 12% inside viewport so motion is well underway as user scrolls)
  scrollTrigger: {
    start: 'top 88%',
    rootMargin: '0px 0px -12% 0px',
    threshold: 0,
    once: true,
  },
};

/**
 * Utility: Check if the user has requested reduced motion
 */
export const isReducedMotion = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export default motionTokens;
