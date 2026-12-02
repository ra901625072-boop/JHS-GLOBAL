import { useEffect, useState } from 'react';

/**
 * useFooterClearance Hook
 *
 * Uses IntersectionObserver on <footer> so floating action buttons
 * tuck out smoothly before overlapping the footer CTA or links.
 */
export const useFooterClearance = () => {
  const [isOverFooter, setIsOverFooter] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    let observer = null;
    let observedFooter = null;

    const attach = () => {
      const footerEl = document.querySelector('footer');
      if (!footerEl || footerEl === observedFooter) return Boolean(footerEl);

      if (observer) observer.disconnect();
      observedFooter = footerEl;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target && entry.target !== footerEl) continue;
            // In jsdom MockIntersectionObserver, entry.target may be omitted
            if (!entry.target && typeof document !== 'undefined') {
              const rect = footerEl.getBoundingClientRect();
              if (rect.height === 0 && rect.top === 0) continue;
            }
            setIsOverFooter(Boolean(entry.isIntersecting));
          }
        },
        {
          threshold: 0.02,
          rootMargin: '0px 0px -16px 0px',
        }
      );

      observer.observe(footerEl);
      return true;
    };

    if (!attach()) {
      const raf = window.requestAnimationFrame(attach);
      return () => {
        window.cancelAnimationFrame(raf);
        if (observer) observer.disconnect();
      };
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, []);

  return isOverFooter;
};

export default useFooterClearance;
