import { useEffect, useRef } from 'react';
import { motionTokens, isReducedMotion } from '../styles/motion';

const resolveTargets = (container, selector) => {
  if (!container) return [];
  if (!selector) return [container];
  if (selector === '> *' || selector === ':scope > *') {
    return Array.from(container.children);
  }
  if (typeof selector === 'string' && selector.startsWith('>')) {
    try {
      return Array.from(container.querySelectorAll(`:scope ${selector}`));
    } catch {
      return Array.from(container.children);
    }
  }
  try {
    const found = container.querySelectorAll(selector);
    return found.length > 0 ? Array.from(found) : [container];
  } catch (err) {
    console.warn('Invalid selector in useScrollReveal:', selector, err);
    return [container];
  }
};

/**
 * useScrollReveal Hook
 *
 * Compositor-only scroll reveals driven synchronously by IntersectionObserver.
 * - Triggers when element enters 15% inside the viewport (rootMargin: '0px 0px -15% 0px').
 * - Animates strictly `opacity` and `transform` (translateY 16px -> 0) over 600ms.
 * - Staggers 60ms per item, capped at max 5 items per group so nothing waits behind blank gaps.
 * - Sets `will-change` only during the active transition and clears it on completion.
 * - Under prefers-reduced-motion: replaces transforms with a 150ms opacity fade and disables stagger.
 */
export const useScrollReveal = (options = {}) => {
  const {
    direction = 'up',
    distance = motionTokens.distance.reveal,
    duration = motionTokens.duration.reveal / 1000,
    delay = 0,
    ease = motionTokens.easing.standard,
    stagger = 0,
    selector = null,
    once = true,
    disabled = false,
  } = options;

  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (disabled || !container) return;

    const targets = resolveTargets(container, selector);
    if (!targets || targets.length === 0) return;

    const reduced = isReducedMotion();
    const durationMs = reduced
      ? motionTokens.duration.reduced
      : Math.round(duration * 1000);
    const baseDelayMs = reduced ? 0 : Math.min(Math.round(delay * 1000), 240);
    const staggerMs = reduced
      ? 0
      : stagger > 0
      ? motionTokens.stagger.ms
      : 0;
    const maxItems = motionTokens.stagger.maxItems;
    const timingFn = reduced ? 'ease-out' : ease;

    let initialX = 0;
    let initialY = 0;
    if (!reduced) {
      if (direction === 'up') initialY = distance;
      else if (direction === 'down') initialY = -distance;
      else if (direction === 'left') initialX = distance;
      else if (direction === 'right') initialX = -distance;
    }

    const initialTransform =
      initialX !== 0 || initialY !== 0
        ? `translate3d(${initialX}px, ${initialY}px, 0)`
        : 'none';

    const timers = [];
    let rafId = null;
    let hasRevealed = false;
    let observer = null;

    // Check if element is already scrolled past above the viewport
    const rect = container.getBoundingClientRect();
    const viewportH = window.innerHeight || 900;
    if (rect.bottom < 0) {
      targets.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = '';
        el.style.willChange = 'auto';
      });
      return;
    }

    // Set initial hidden state synchronously (before paint)
    targets.forEach((el) => {
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = initialTransform;
    });

    const revealTargets = () => {
      if (hasRevealed && once) return;
      hasRevealed = true;

      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener('scroll', checkBottomEdge);

      rafId = window.requestAnimationFrame(() => {
        targets.forEach((el, idx) => {
          const cappedIdx = Math.min(idx, maxItems - 1);
          const itemDelayMs = baseDelayMs + cappedIdx * staggerMs;

          el.style.willChange = reduced ? 'opacity' : 'transform, opacity';
          el.style.transitionProperty = reduced ? 'opacity' : 'opacity, transform';
          el.style.transitionDuration = `${durationMs}ms`;
          el.style.transitionTimingFunction = timingFn;
          el.style.transitionDelay = `${itemDelayMs}ms`;

          // Force style flush so initial state is committed before transitioning
          void el.offsetWidth;

          el.style.opacity = '1';
          el.style.transform = reduced ? 'none' : 'translate3d(0, 0, 0)';

          const cleanupTimer = window.setTimeout(() => {
            el.style.willChange = 'auto';
            el.style.transition = '';
            el.style.transform = '';
          }, durationMs + itemDelayMs + 60);
          timers.push(cleanupTimer);
        });
      });
    };

    const checkBottomEdge = () => {
      if (hasRevealed) return;
      const docEl = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= (docEl?.scrollHeight || 0) - 24;
      const currentRect = container.getBoundingClientRect();
      if (atBottom || currentRect.top <= (window.innerHeight || 900) * 0.88) {
        revealTargets();
      }
    };

    // Trigger immediately if already >=12% inside the viewport on mount
    if (rect.top <= viewportH * 0.88) {
      revealTargets();
    } else if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              revealTargets();
              break;
            }
          }
        },
        {
          threshold: 0,
          rootMargin: motionTokens.scrollTrigger.rootMargin,
        }
      );
      observer.observe(container);
      window.addEventListener('scroll', checkBottomEdge, { passive: true });
    } else {
      revealTargets();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      timers.forEach((t) => window.clearTimeout(t));
      if (observer) observer.disconnect();
      window.removeEventListener('scroll', checkBottomEdge);
    };
  }, [direction, distance, duration, delay, ease, stagger, selector, once, disabled]);

  return containerRef;
};

export default useScrollReveal;
