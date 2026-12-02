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
  const [exitingContent, setExitingContent] = useState(null);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'exiting' | 'pre-enter' | 'entering'

  const displayedPathRef = useRef(displayedPath);
  displayedPathRef.current = displayedPath;

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const latestPathRef = useRef(location.pathname);
  latestPathRef.current = location.pathname;

  // Snapshot the live route element only while on the displayed route and not exiting,
  // avoiding a useEffect dependency on `useOutlet()` (which creates a new element each render).
  const stableContentRef = useRef(currentContent);
  if (location.pathname === displayedPath && phase !== 'exiting') {
    stableContentRef.current = currentContent;
  }

  // Orchestrate exit -> invisible scroll reset -> enter on pathname changes.
  // Depends strictly on location.pathname so updating displayedPath/phase inside
  // the transition does not trigger cleanup and cancel the enter rAFs/timers.
  useEffect(() => {
    let exitTimer = null;
    let enterTimer = null;
    let raf1 = null;
    let raf2 = null;

    const clearPending = () => {
      if (exitTimer !== null) window.clearTimeout(exitTimer);
      if (enterTimer !== null) window.clearTimeout(enterTimer);
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };

    const scheduleEnter = (durationMs) => {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase('entering');
        });
      });

      enterTimer = window.setTimeout(() => {
        setPhase('idle');
      }, durationMs + 60);
    };

    if (location.pathname === displayedPathRef.current) {
      if (phaseRef.current === 'exiting') {
        setExitingContent(null);
        setPhase('idle');
      }
      return clearPending;
    }

    const reduced = isReducedMotion();
    if (reduced) {
      resetScrollTop();
      displayedPathRef.current = location.pathname;
      setDisplayedPath(location.pathname);
      setExitingContent(null);
      setPhase('pre-enter');
      scheduleEnter(motionTokens.duration.reduced);
      return clearPending;
    }

    setExitingContent(stableContentRef.current);
    setPhase('exiting');

    exitTimer = window.setTimeout(() => {
      // Scroll reset happens at opacity: 0 before mounting the incoming page
      resetScrollTop();
      displayedPathRef.current = latestPathRef.current;
      setDisplayedPath(latestPathRef.current);
      setExitingContent(null);
      setPhase('pre-enter');
      scheduleEnter(motionTokens.duration.page);
    }, motionTokens.duration.pageExit);

    return clearPending;
  }, [location.pathname]);

  const renderedContent =
    exitingContent ??
    (location.pathname === displayedPath ? currentContent : stableContentRef.current);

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
      {renderedContent}
    </div>
  );
};

export default RouteTransition;
