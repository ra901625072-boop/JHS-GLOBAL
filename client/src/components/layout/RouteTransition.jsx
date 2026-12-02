import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { motionTokens, isReducedMotion } from '../../styles/motion';

const resetScrollTop = () => {
  if (typeof window === 'undefined') return;
  if (window.__lenis) {
    window.__lenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
};

/**
 * RouteTransition Component
 *
 * Orchestrates smooth 200ms exit (opacity + 8px) followed by 450ms enter choreography.
 * - Holds the outgoing route element via `useOutlet()` during the 200ms exit so route changes never hard-cut.
 * - Resets scroll to top while invisible (between exit and enter) so there is zero visible scroll jump.
 * - Clears `will-change` and `transform` after settling so `position: sticky` inside pages works properly.
 * - Under prefers-reduced-motion: disables page transitions and swaps immediately with a 150ms opacity fade.
 */
export const RouteTransition = ({ children }) => {
  const location = useLocation();
  const outlet = useOutlet();
  const currentContent = outlet ?? children;

  const [displayedPath, setDisplayedPath] = useState(location.pathname);
  const [displayedContent, setDisplayedContent] = useState(currentContent);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'exiting' | 'pre-enter' | 'entering'

  const latestContentRef = useRef(currentContent);
  latestContentRef.current = currentContent;

  const latestPathRef = useRef(location.pathname);
  latestPathRef.current = location.pathname;

  // Keep same-route updates (e.g., query param filters, state updates) synced immediately
  useEffect(() => {
    if (location.pathname === displayedPath && phase === 'idle') {
      setDisplayedContent(currentContent);
    }
  }, [currentContent, location.pathname, displayedPath, phase]);

  // Orchestrate exit -> invisible scroll reset -> enter on pathname changes
  useEffect(() => {
    if (location.pathname === displayedPath) return;

    const reduced = isReducedMotion();
    if (reduced) {
      resetScrollTop();
      setDisplayedPath(location.pathname);
      setDisplayedContent(latestContentRef.current);
      setPhase('pre-enter');
      const raf = window.requestAnimationFrame(() => {
        setPhase('entering');
      });
      const timer = window.setTimeout(() => {
        setPhase('idle');
      }, motionTokens.duration.reduced + 20);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }

    setPhase('exiting');

    let raf1 = null;
    let raf2 = null;
    let enterTimer = null;

    const exitTimer = window.setTimeout(() => {
      // Scroll reset happens at opacity: 0 before mounting the incoming page
      resetScrollTop();
      setDisplayedPath(latestPathRef.current);
      setDisplayedContent(latestContentRef.current);
      setPhase('pre-enter');

      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase('entering');
        });
      });

      enterTimer = window.setTimeout(() => {
        setPhase('idle');
      }, motionTokens.duration.page + 30);
    }, motionTokens.duration.pageExit);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(enterTimer);
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [location.pathname, displayedPath]);

  const reduced = isReducedMotion();

  let style = {};
  if (phase === 'exiting') {
    style = {
      opacity: 0,
      transform: `translate3d(0, -${motionTokens.distance.page}px, 0)`,
      transition: `opacity ${motionTokens.duration.pageExit}ms ${motionTokens.easing.exit}, transform ${motionTokens.duration.pageExit}ms ${motionTokens.easing.exit}`,
      willChange: 'transform, opacity',
    };
  } else if (phase === 'pre-enter') {
    style = {
      opacity: 0,
      transform: reduced ? 'none' : `translate3d(0, ${motionTokens.distance.page}px, 0)`,
      transition: 'none',
      willChange: reduced ? 'opacity' : 'transform, opacity',
    };
  } else if (phase === 'entering') {
    const dur = reduced ? motionTokens.duration.reduced : motionTokens.duration.page;
    const ease = reduced ? 'ease-out' : motionTokens.easing.standard;
    style = {
      opacity: 1,
      transform: reduced ? 'none' : 'translate3d(0, 0, 0)',
      transition: reduced
        ? `opacity ${dur}ms ${ease}`
        : `opacity ${dur}ms ${ease}, transform ${dur}ms ${ease}`,
      willChange: reduced ? 'opacity' : 'transform, opacity',
    };
  } else {
    style = {
      opacity: 1,
      transform: 'none',
      willChange: 'auto',
    };
  }

  return (
    <div key={displayedPath} className="w-full" style={style}>
      {displayedContent}
    </div>
  );
};

export default RouteTransition;
