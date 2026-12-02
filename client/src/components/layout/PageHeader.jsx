import React, { useEffect, useRef } from 'react';
import { motionTokens, isReducedMotion } from '../../styles/motion';

/**
 * PageHeader Component
 *
 * Signature staggered hero header for secondary pages.
 * - Staggers eyebrow, masked title, description, and actions using 60ms steps over 450ms.
 * - Strictly compositor properties (`opacity` and `transform`), clearing `will-change` after settle.
 * - Under prefers-reduced-motion: disables stagger and replaces transforms with a 150ms opacity fade.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  badge = null,
  actions = null,
  className = '',
}) => {
  const headerRef = useRef(null);

  useEffect(() => {
    const container = headerRef.current;
    if (!container) return;

    const selectors = [
      '.page-header-eyebrow',
      '.page-header-title',
      '.page-header-desc',
      '.page-header-actions',
    ];
    const items = selectors
      .map((sel) => container.querySelector(sel))
      .filter(Boolean);

    if (items.length === 0) return;

    const reduced = isReducedMotion();
    const durationMs = reduced ? motionTokens.duration.reduced : motionTokens.duration.hero;
    const staggerMs = reduced ? 0 : motionTokens.stagger.ms;
    const ease = reduced ? 'ease-out' : motionTokens.easing.standard;
    const travel = reduced ? 0 : motionTokens.distance.reveal;

    items.forEach((el) => {
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = travel ? `translate3d(0, ${travel}px, 0)` : 'none';
    });

    const timers = [];
    const raf = window.requestAnimationFrame(() => {
      items.forEach((el, idx) => {
        const delayMs = idx * staggerMs;
        el.style.willChange = reduced ? 'opacity' : 'transform, opacity';
        el.style.transitionProperty = reduced ? 'opacity' : 'opacity, transform';
        el.style.transitionDuration = `${durationMs}ms`;
        el.style.transitionTimingFunction = ease;
        el.style.transitionDelay = `${delayMs}ms`;

        void el.offsetWidth;

        el.style.opacity = '1';
        el.style.transform = reduced ? 'none' : 'translate3d(0, 0, 0)';

        const t = window.setTimeout(() => {
          el.style.willChange = 'auto';
          el.style.transition = '';
          el.style.transform = '';
        }, durationMs + delayMs + 60);
        timers.push(t);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [eyebrow, title, description]);

  return (
    <section
      ref={headerRef}
      className={`relative bg-gradient-to-br from-[#06180E] via-[#0A2619] to-[#04120A] text-white py-16 lg:py-20 px-4 sm:px-6 lg:px-8 border-b border-primary-800/80 overflow-hidden ${className}`}
    >
      {/* Subtle Brand Pattern & Soft Ambient Glow */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
      <div className="absolute -top-10 right-1/4 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl pointer-events-none animate-ambient-drift" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none animate-ambient-drift" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="max-w-3xl">
          {badge ? (
            <div className="page-header-eyebrow mb-3">{badge}</div>
          ) : eyebrow ? (
            <span className="page-header-eyebrow type-eyebrow text-accent-400 block mb-2.5">
              {eyebrow}
            </span>
          ) : null}

          {/* Masked Headline for crisp, noble reveal */}
          <div className="overflow-hidden">
            <h1 className="page-header-title font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.15]">
              {title}
            </h1>
          </div>

          {description && (
            <p className="page-header-desc mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed font-sans font-normal max-w-2xl">
              {description}
            </p>
          )}

          {actions && (
            <div className="page-header-actions mt-6 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PageHeader;
