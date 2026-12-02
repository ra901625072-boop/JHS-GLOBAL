import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useLocation, matchPath } from 'react-router-dom';
import { Menu, X, ShoppingBag, ShieldCheck, ArrowRight, Clock, ChevronDown } from 'lucide-react';
import { useQuoteBasket } from '../../features/quoteBasket/context';
import { useSafeQueryClient, prefetchRouteData } from '../../utils/prefetch';
import { motionTokens, isReducedMotion } from '../../styles/motion';
import MobileMenuDrawer from './MobileMenuDrawer';

const isPointOverDarkSurface = (x, y, headerEl) => {
  if (typeof document === 'undefined' || typeof document.elementsFromPoint !== 'function') {
    return false;
  }
  const stack = document.elementsFromPoint(x, y);
  for (const el of stack) {
    if (!el || headerEl?.contains(el) || el === document.documentElement) continue;
    const cs = window.getComputedStyle(el);
    const bgImg = cs.backgroundImage;
    if (bgImg && bgImg !== 'none' && bgImg.includes('gradient')) {
      const stops = bgImg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g);
      if (stops) {
        const opaqueStop = stops.find((stop) => {
          const p = stop.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          return p && (p[4] === undefined || parseFloat(p[4]) > 0.5);
        });
        if (opaqueStop) {
          const [, r, g, b] = opaqueStop.match(/(\d+),\s*(\d+),\s*(\d+)/);
          const lum = (0.2126 * +r + 0.7152 * +g + 0.0722 * +b) / 255;
          return lum < 0.25;
        }
      }
    }
    const bgMatch = cs.backgroundColor?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (bgMatch) {
      const alpha = bgMatch[4] === undefined ? 1 : parseFloat(bgMatch[4]);
      if (alpha > 0.55) {
        const lum = (0.2126 * +bgMatch[1] + 0.7152 * +bgMatch[2] + 0.0722 * +bgMatch[3]) / 255;
        return lum < 0.25;
      }
    }
  }
  return false;
};

export const Header = () => {
  const queryClient = useSafeQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const navBarRef = useRef(null);
  const navRef = useRef(null);
  const navItemRefs = useRef({});
  const indicatorPillRef = useRef(null);
  const hasMeasuredIndicatorRef = useRef(false);
  const prevIndicatorXRef = useRef(null);
  const productsMenuRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOverDark, setIsOverDark] = useState(false);
  const [badgeBump, setBadgeBump] = useState(false);
  const [indicator, setIndicator] = useState({ x: 0, visible: false, canAnimate: false });
  const [hoverPill, setHoverPill] = useState({ x: 0, scaleX: 1, visible: false, canAnimate: false });
  const isHoverPillVisibleRef = useRef(false);
  const { totalItemCount, setIsDrawerOpen } = useQuoteBasket();
  const location = useLocation();
  const activeCategorySlug = new URLSearchParams(location.search).get('category') || '';

  const brandName = import.meta.env.VITE_BRAND_NAME || 'JHS GLOBAL';

  const closeProductsMenu = () => {
    setProductsMenuOpen(false);
    if (
      document.activeElement &&
      productsMenuRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  // Automatically close menus on route or category query changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setProductsMenuOpen(false);
  }, [location.pathname, location.search]);

  // Track scroll position & background surface tone under the nav bar
  useEffect(() => {
    let ticking = false;
    const evaluateHeaderSurface = () => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);

      if (!scrolled || !navBarRef.current) {
        setIsOverDark(false);
        return;
      }

      const rect = navBarRef.current.getBoundingClientRect();
      const sampleY = Math.round(rect.top + rect.height * 0.5);
      const xLeft = Math.round(window.innerWidth * 0.22);
      const xCenter = Math.round(window.innerWidth * 0.55);
      const overDark =
        isPointOverDarkSurface(xLeft, sampleY, headerRef.current) &&
        isPointOverDarkSurface(xCenter, sampleY, headerRef.current);
      setIsOverDark(overDark);
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          evaluateHeaderSurface();
          ticking = false;
        });
        ticking = true;
      }
    };

    evaluateHeaderSurface();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [location.pathname]);

  // Tactile feedback when items are added to quote basket
  useEffect(() => {
    if (totalItemCount > 0) {
      setBadgeBump(true);
      const timer = setTimeout(() => setBadgeBump(false), 250);
      return () => clearTimeout(timer);
    }
  }, [totalItemCount]);

  const navLinks = [
    { name: 'Home', path: '/', end: true },
    { name: 'About Us', path: '/about-us' },
    { name: 'Products', path: '/products' },
    { name: 'Quality & Certifications', path: '/quality' },
    { name: 'Export Process', path: '/export-process' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Contact', path: '/contact' },
  ];

  const activeNavPath =
    navLinks.find((l) => Boolean(matchPath({ path: l.path, end: Boolean(l.end) }, location.pathname)))
      ?.path || null;

  const measureNavIndicator = useCallback(
    (animateMomentum = false) => {
      const navEl = navRef.current;
      const activeEl = activeNavPath ? navItemRefs.current[activeNavPath] : null;
      if (!navEl || !activeEl) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      const navRect = navEl.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      if (navRect.width === 0 || elRect.width === 0) return;

      const targetX = Math.round((elRect.left - navRect.left + elRect.width / 2 - 14) * 10) / 10;
      const prevX = prevIndicatorXRef.current;
      const isSubsequentMove = hasMeasuredIndicatorRef.current && prevX !== null && Math.abs(prevX - targetX) > 1;

      prevIndicatorXRef.current = targetX;
      setIndicator({
        x: targetX,
        visible: true,
        canAnimate: hasMeasuredIndicatorRef.current,
      });

      if (!hasMeasuredIndicatorRef.current) {
        hasMeasuredIndicatorRef.current = true;
      } else if (
        animateMomentum &&
        isSubsequentMove &&
        !isReducedMotion() &&
        typeof indicatorPillRef.current?.animate === 'function'
      ) {
        indicatorPillRef.current.animate(
          [
            { transform: 'scaleX(1)' },
            { transform: 'scaleX(1.35)', offset: 0.3 },
            { transform: 'scaleX(1)' },
          ],
          {
            duration: motionTokens.duration.ui,
            easing: motionTokens.easing.standard,
          }
        );
      }
    },
    [activeNavPath]
  );

  const handleNavItemHover = useCallback((path) => {
    const navEl = navRef.current;
    const targetEl = navItemRefs.current[path];
    if (!navEl || !targetEl) return;

    const navRect = navEl.getBoundingClientRect();
    const elRect = targetEl.getBoundingClientRect();
    if (navRect.width === 0 || elRect.width === 0) return;

    const x = Math.round((elRect.left - navRect.left) * 10) / 10;
    const scaleX = Math.round((elRect.width / 100) * 1000) / 1000;
    const wasVisible = isHoverPillVisibleRef.current;
    isHoverPillVisibleRef.current = true;

    setHoverPill({
      x,
      scaleX,
      visible: true,
      canAnimate: wasVisible,
    });
  }, []);

  const handleNavMouseLeave = useCallback(() => {
    isHoverPillVisibleRef.current = false;
    setHoverPill((prev) => ({ ...prev, visible: false }));
  }, []);

  useLayoutEffect(() => {
    measureNavIndicator(true);
  }, [measureNavIndicator]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    let rafId = null;
    const handleRecalc = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => measureNavIndicator(false));
    };

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleRecalc);
      ro.observe(navEl);
    }
    window.addEventListener('resize', handleRecalc, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(handleRecalc);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', handleRecalc);
    };
  }, [measureNavIndicator]);

  const darkGlass = isScrolled && isOverDark;

  const getDesktopNavLinkClass = (isActive) =>
    `relative z-10 px-1.5 xl:px-2.5 py-2 rounded-lg text-[12.5px] xl:text-[15px] whitespace-nowrap inline-flex items-center gap-1 group font-medium focus:outline-none focus-visible:ring-2 transition-[color,opacity] duration-[var(--duration-ui)] ${
      darkGlass
        ? `focus-visible:ring-accent-400 ${
            isActive
              ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]'
              : 'text-white/85 hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
          }`
        : `focus-visible:ring-primary-800 ${
            isActive
              ? 'text-primary-950'
              : 'text-neutral-700 hover:text-primary-950'
          }`
    }`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40"
    >
      {/* Top Utility / Trust Bar */}
      <div className="relative z-20 bg-primary-950 text-white text-[10.5px] xl:text-xs py-1.5 px-4 hidden sm:block border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-3 tracking-normal">
          <div className="flex items-center gap-2.5 xl:gap-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-accent-400 font-semibold whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>FSSAI • APEDA • FIEO • Spices Board Certified Exporter</span>
            </span>
            <span className="text-primary-400 select-none hidden xl:inline">•</span>
            <span className="text-neutral-300 whitespace-nowrap hidden xl:inline">
              Complete Indian Supply Chain Management
            </span>
          </div>
          <div className="flex items-center gap-2.5 xl:gap-4 text-neutral-300 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-accent-400 shrink-0" />
              <span>Guaranteed 48h RFQ Turnaround</span>
            </span>
            <span className="text-primary-400 select-none hidden lg:inline">•</span>
            <span className="text-accent-400 font-medium whitespace-nowrap hidden lg:inline">
              Multi-Commodity Export Sourcing
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Fixed Height + Dual-Surface Tint Under Blur Crossfade) */}
      <div
        ref={navBarRef}
        className="relative h-16 lg:h-20"
      >
        {/* Surface 1 (Translucent Light Glass Tint Layer under blur) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-[var(--duration-ui)] ${
            darkGlass ? 'opacity-0' : 'opacity-100'
          } ${
            isScrolled
              ? 'bg-white/[0.64] border-b border-primary-950/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_10px_28px_-8px_rgba(5,20,11,0.12)]'
              : 'bg-white/[0.74] border-b border-neutral-200/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_16px_-4px_rgba(5,20,11,0.05)]'
          }`}
          style={{ transitionTimingFunction: 'var(--ease-standard)' }}
        />

        {/* Surface 2 (Translucent Dark Glass Tint Layer under blur — tones bright map evenly) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-0 pointer-events-none bg-[#05140B]/[0.58] border-b border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_32px_-8px_rgba(0,0,0,0.4)] transition-opacity duration-[var(--duration-ui)] ${
            darkGlass ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionTimingFunction: 'var(--ease-standard)' }}
        />

        {/* Persistent Backdrop Blur Layer (24px blur above tint layers so backdrop blurs smoothly) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none backdrop-blur-xl backdrop-saturate-[1.35]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 xl:px-8 h-full">
          <div className="flex items-center justify-between h-full gap-1.5 xl:gap-6">
            {/* Brand Logo & Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 rounded-lg shrink-0"
            >
              <div
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-primary-950/10 shadow-2xs flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform duration-[var(--duration-hover)] motion-reduce:group-hover:scale-100 shrink-0 relative overflow-hidden"
                style={{ transitionTimingFunction: 'var(--ease-standard)' }}
              >
                <img
                  src="/images/logo/logo-mark.png"
                  alt="JHS GLOBAL Logo"
                  className="w-full h-full object-contain"
                  width="44"
                  height="44"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span
                  className={`font-serif font-bold text-lg sm:text-xl tracking-tight leading-none whitespace-nowrap transition-colors duration-[var(--duration-ui)] ${
                    darkGlass
                      ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
                      : 'text-primary-950'
                  }`}
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                >
                  {brandName}
                </span>
                <span
                  className={`text-[10px] uppercase tracking-[0.18em] font-sans font-semibold whitespace-nowrap mt-1 leading-none transition-colors duration-[var(--duration-ui)] ${
                    darkGlass
                      ? 'text-accent-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
                      : 'text-accent-800'
                  }`}
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                >
                  INDIA • TO THE WORLD
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links (Home, About Us, Products, Quality, Process, FAQ, Contact) */}
            <nav
              ref={navRef}
              onMouseLeave={handleNavMouseLeave}
              className="hidden lg:flex relative items-center gap-0.5 xl:gap-2.5 2xl:gap-4"
            >
              {/* Soft Sliding Hover Pill (separate from current-page underline) */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[100px] origin-left rounded-lg ${
                  darkGlass ? 'bg-white/[0.12]' : 'bg-primary-950/[0.06]'
                } ${
                  hoverPill.canAnimate
                    ? 'transition-[transform,opacity] duration-[var(--duration-hover)]'
                    : 'transition-opacity duration-[var(--duration-hover)]'
                } ${hoverPill.visible ? 'opacity-100' : 'opacity-0'}`}
                style={{
                  transform: `translate3d(${hoverPill.x}px, 0, 0) scaleX(${hoverPill.scaleX})`,
                  transitionTimingFunction: 'var(--ease-standard)',
                }}
              />

              {navLinks.map((link) => {
                if (link.name === 'Products') {
                  return (
                    <div
                      key={link.name}
                      ref={productsMenuRef}
                      className="relative"
                      onMouseEnter={() => {
                        setProductsMenuOpen(true);
                        handleNavItemHover(link.path);
                      }}
                      onMouseLeave={() => setProductsMenuOpen(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          closeProductsMenu();
                        }
                      }}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) {
                          setProductsMenuOpen(false);
                        }
                      }}
                    >
                      <NavLink
                        ref={(el) => {
                          if (el) navItemRefs.current[link.path] = el;
                        }}
                        to={link.path}
                        end={link.end}
                        onClick={closeProductsMenu}
                        onPointerEnter={() => prefetchRouteData(link.path, queryClient)}
                        onFocus={(e) => {
                          prefetchRouteData(link.path, queryClient);
                          if (e.currentTarget.matches(':focus-visible')) {
                            setProductsMenuOpen(true);
                          }
                        }}
                        aria-expanded={productsMenuOpen}
                        aria-haspopup="true"
                        className={({ isActive }) => getDesktopNavLinkClass(isActive)}
                        style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                      >
                        <span>{link.name}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 shrink-0 transform-gpu transition-[transform,color] duration-[var(--duration-hover)] ${
                            darkGlass
                              ? productsMenuOpen
                                ? 'text-white'
                                : 'text-white/80'
                              : productsMenuOpen
                              ? 'text-primary-950'
                              : 'text-neutral-700'
                          }`}
                          style={{
                            transform: productsMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transitionTimingFunction: 'var(--ease-standard)',
                          }}
                        />
                      </NavLink>

                      {/* Crisp Frosted Glass Category Dropdown (fixed width & padding) */}
                      <div
                        className={`absolute top-full left-0 pt-2 z-50 transition-[opacity,transform,visibility] duration-[var(--duration-hover)] motion-reduce:transition-opacity ${
                          productsMenuOpen
                            ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                            : 'opacity-0 invisible translate-y-[8px] motion-reduce:translate-y-0 pointer-events-none'
                        }`}
                        style={{
                          transitionTimingFunction: productsMenuOpen
                            ? 'var(--ease-standard)'
                            : 'var(--ease-exit)',
                        }}
                      >
                        <div className="w-80 bg-white/[0.97] backdrop-blur-xl backdrop-saturate-150 rounded-xl border border-primary-950/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_24px_48px_-12px_rgba(5,20,11,0.3)] p-3 space-y-1">
                          <div className="type-label-eyebrow text-neutral-600 px-3.5 py-1.5">
                            Export Divisions
                          </div>
                          <Link
                            to="/products?category=food-food-ingredients"
                            onClick={closeProductsMenu}
                            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors duration-[var(--duration-hover)] group/item focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 ${
                              activeCategorySlug === 'food-food-ingredients'
                                ? 'bg-primary-950/[0.06] text-primary-950'
                                : 'text-neutral-800 hover:bg-primary-950/[0.04] hover:text-primary-950'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-[var(--duration-hover)] ${
                                  activeCategorySlug === 'food-food-ingredients'
                                    ? 'bg-accent-500'
                                    : 'bg-neutral-300 group-hover/item:bg-accent-500'
                                }`}
                              />
                              <span className="leading-snug">Food & Food Ingredients</span>
                            </div>
                            <span className="type-meta text-neutral-600 group-hover/item:text-primary-800 shrink-0">
                              7 Subs
                            </span>
                          </Link>
                          <Link
                            to="/products?category=personal-care-raw-materials"
                            onClick={closeProductsMenu}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors duration-[var(--duration-hover)] group/item focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 ${
                              activeCategorySlug === 'personal-care-raw-materials'
                                ? 'bg-primary-950/[0.06] text-primary-950'
                                : 'text-neutral-800 hover:bg-primary-950/[0.04] hover:text-primary-950'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-[var(--duration-hover)] ${
                                activeCategorySlug === 'personal-care-raw-materials'
                                  ? 'bg-accent-500'
                                  : 'bg-neutral-300 group-hover/item:bg-accent-500'
                              }`}
                            />
                            <span className="leading-snug">Personal Care Raw Materials</span>
                          </Link>
                          <Link
                            to="/products?category=nutraceutical-raw-materials"
                            onClick={closeProductsMenu}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors duration-[var(--duration-hover)] group/item focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 ${
                              activeCategorySlug === 'nutraceutical-raw-materials'
                                ? 'bg-primary-950/[0.06] text-primary-950'
                                : 'text-neutral-800 hover:bg-primary-950/[0.04] hover:text-primary-950'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-[var(--duration-hover)] ${
                                activeCategorySlug === 'nutraceutical-raw-materials'
                                  ? 'bg-accent-500'
                                  : 'bg-neutral-300 group-hover/item:bg-accent-500'
                              }`}
                            />
                            <span className="leading-snug">Nutraceutical Raw Materials</span>
                          </Link>
                          <Link
                            to="/products?category=animal-feed"
                            onClick={closeProductsMenu}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors duration-[var(--duration-hover)] group/item focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 ${
                              activeCategorySlug === 'animal-feed'
                                ? 'bg-primary-950/[0.06] text-primary-950'
                                : 'text-neutral-800 hover:bg-primary-950/[0.04] hover:text-primary-950'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-[var(--duration-hover)] ${
                                activeCategorySlug === 'animal-feed'
                                  ? 'bg-accent-500'
                                  : 'bg-neutral-300 group-hover/item:bg-accent-500'
                              }`}
                            />
                            <span className="leading-snug">Animal Feed & Meals</span>
                          </Link>
                          <div className="pt-2 mt-1 border-t border-neutral-200/70 flex items-center justify-between px-3.5 py-1.5 text-xs">
                            <Link
                              to="/products"
                              onClick={closeProductsMenu}
                              className="group text-primary-900 font-semibold flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 rounded"
                            >
                              <span className="link-underline">Browse All 115+ Commodities</span>
                              <ArrowRight className="w-3.5 h-3.5 cta-arrow" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={link.name}
                    ref={(el) => {
                      if (el) navItemRefs.current[link.path] = el;
                    }}
                    to={link.path}
                    end={link.end}
                    onMouseEnter={() => handleNavItemHover(link.path)}
                    onPointerEnter={() => prefetchRouteData(link.path, queryClient)}
                    onFocus={() => prefetchRouteData(link.path, queryClient)}
                    className={({ isActive }) => getDesktopNavLinkClass(isActive)}
                    style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                  >
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}

              {/* Shared Golden Active Underline (anchored strictly to current route) */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-0.5 left-0 w-7 h-[2.5px] motion-reduce:transition-none ${
                  indicator.canAnimate
                    ? 'transition-[transform,opacity] duration-[var(--duration-ui)]'
                    : 'transition-opacity duration-[var(--duration-hover)]'
                } ${indicator.visible ? 'opacity-100' : 'opacity-0'}`}
                style={{
                  transform: `translate3d(${indicator.x}px, 0, 0)`,
                  transitionTimingFunction: 'var(--ease-standard)',
                }}
              >
                <span
                  ref={indicatorPillRef}
                  className={`block w-full h-full rounded-full transition-[background-color,box-shadow] duration-[var(--duration-ui)] ${
                    darkGlass
                      ? 'bg-accent-400 shadow-[0_0_12px_rgba(210,182,132,0.75)]'
                      : 'bg-[#c59b27] shadow-[0_1px_6px_rgba(197,155,39,0.45)]'
                  }`}
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                />
              </span>
            </nav>

            {/* Action CTAs */}
            <div className="flex items-center gap-2.5 xl:gap-3.5 shrink-0">
              {/* Quote Basket Trigger: Constant background & border; icon opacity & scale only */}
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="group relative p-2.5 rounded-lg border border-primary-950/15 bg-white/95 text-primary-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_3px_rgba(5,20,11,0.08)] active:scale-[0.97] transition-transform duration-[var(--duration-micro)] motion-reduce:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 flex items-center justify-center shrink-0 min-h-[44px] min-w-[44px]"
                aria-label={`View Quote Basket (${totalItemCount} items)`}
              >
                <ShoppingBag
                  className="w-4 h-4 xl:w-5 xl:h-5 opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-[transform,opacity] duration-[var(--duration-hover)] motion-reduce:transition-opacity motion-reduce:group-hover:scale-100"
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                />
                {totalItemCount > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-1.5 bg-[#c59b27] text-primary-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-xs ring-2 ring-white transition-transform duration-[var(--duration-hover)] motion-reduce:transition-none ${
                      badgeBump ? 'scale-125' : 'scale-100'
                    }`}
                    style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                  >
                    {totalItemCount}
                  </span>
                )}
              </button>

              {/* High-Contrast "Request a Quote →" CTA Button */}
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className={`hidden sm:inline-flex items-center justify-center gap-2 px-3 xl:px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0e3b2e] hover:bg-[#092b21] active:scale-[0.97] motion-reduce:active:scale-100 text-white text-xs xl:text-sm font-semibold transition-[transform,background-color,box-shadow] duration-[var(--duration-hover)] active:duration-[var(--duration-micro)] motion-reduce:transition-none whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  darkGlass
                    ? 'ring-1 ring-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.35)] focus-visible:ring-accent-400'
                    : 'ring-1 ring-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_12px_-2px_rgba(5,20,11,0.22)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_16px_-2px_rgba(5,20,11,0.28)] focus-visible:ring-primary-800'
                }`}
                style={{ transitionTimingFunction: 'var(--ease-standard)' }}
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4 cta-arrow" />
              </button>

              {/* Mobile Hamburger Button (Constant background & border to prevent grey flash) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="group lg:hidden p-2.5 rounded-xl border border-primary-950/15 bg-white/95 text-primary-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_3px_rgba(5,20,11,0.08)] active:scale-[0.97] transition-transform duration-[var(--duration-micro)] motion-reduce:active:scale-100 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 transition-transform duration-[var(--duration-hover)] rotate-90 motion-reduce:transition-none" />
                ) : (
                  <Menu className="w-5 h-5 opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-[transform,opacity] duration-[var(--duration-hover)] motion-reduce:transition-opacity" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
};

export default Header;
