import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ShieldCheck,
  ArrowRight,
  Clock,
  Award,
  CheckCircle2,
  ChevronRight,
  Anchor,
  Truck,
  Package,
  MessageSquare,
  Sparkles,
  HeartHandshake,
  TrendingDown,
  Apple,
  Pill,
  Leaf,
  Store,
  Layers,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Reveal from '../../components/ui/Reveal';
import JsonLd, { createOrganizationSchema } from '../../components/seo/JsonLd';
import { useQuoteBasket } from '../../features/quoteBasket/context';
import { useCategories, useProducts } from '../../features/products/hooks';
import WorldTradeMap from '../../components/home/WorldTradeMap';
import CertificationMarquee from '../../components/home/CertificationMarquee';
import ProductShowcaseMarquee from '../../components/home/ProductShowcaseMarquee';
import GovCertificationsSection from '../../components/home/GovCertificationsSection';
import HomeFaqSection from '../../components/home/HomeFaqSection';
import AnimatedCounter from '../../components/ui/AnimatedCounter';
import { motionTokens, isReducedMotion } from '../../styles/motion';

export const HomePage = () => {
  const navigate = useNavigate();
  const { setIsDrawerOpen } = useQuoteBasket();
  const { data: categories = [] } = useCategories();
  const { data: productsData } = useProducts({ limit: 1 });
  const totalProductsCount = productsData?.meta?.total || 115;
  const totalDivisionsCount = categories.length > 0 ? categories.length : 4;

  const brandName = import.meta.env.VITE_BRAND_NAME || 'JHS GLOBAL';
  const heroRef = useRef(null);

  // Signature Moment: Staggered Home Hero Unveil (compositor-only, 60ms stagger, max 5 items)
  useEffect(() => {
    const container = heroRef.current;
    if (!container) return;

    const groups = [
      container.querySelector('.hero-eyebrow'),
      ...Array.from(container.querySelectorAll('.hero-line')),
      container.querySelector('.hero-subtext'),
      container.querySelector('.hero-cta'),
    ].filter(Boolean);

    const trustItems = Array.from(container.querySelectorAll('.hero-trust-item'));
    const maps = Array.from(container.querySelectorAll('.hero-map'));
    const allTargets = [...groups, ...trustItems, ...maps];
    if (allTargets.length === 0) return;

    const reduced = isReducedMotion();
    const durationMs = reduced ? motionTokens.duration.reduced : motionTokens.duration.hero;
    const staggerMs = reduced ? 0 : motionTokens.stagger.ms;
    const ease = reduced ? 'ease-out' : motionTokens.easing.standard;
    const travel = reduced ? 0 : motionTokens.distance.hero;

    allTargets.forEach((el) => {
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = travel ? `translate3d(0, ${travel}px, 0)` : 'none';
    });

    const timers = [];
    const raf = window.requestAnimationFrame(() => {
      groups.forEach((el, idx) => {
        const delayMs = Math.min(idx, motionTokens.stagger.maxItems - 1) * staggerMs;
        el.style.willChange = reduced ? 'opacity' : 'transform, opacity';
        el.style.transitionProperty = reduced ? 'opacity' : 'opacity, transform';
        el.style.transitionDuration = `${durationMs}ms`;
        el.style.transitionTimingFunction = ease;
        el.style.transitionDelay = `${delayMs}ms`;
        void el.offsetWidth;
        el.style.opacity = '1';
        el.style.transform = reduced ? 'none' : 'translate3d(0, 0, 0)';

        timers.push(
          window.setTimeout(() => {
            el.style.willChange = 'auto';
            el.style.transition = '';
            el.style.transform = '';
          }, durationMs + delayMs + 60)
        );
      });

      const trustBaseDelay = reduced ? 0 : Math.min(groups.length, 4) * staggerMs;
      trustItems.forEach((el, idx) => {
        const delayMs = trustBaseDelay + Math.min(idx, 4) * (reduced ? 0 : 40);
        el.style.willChange = reduced ? 'opacity' : 'transform, opacity';
        el.style.transitionProperty = reduced ? 'opacity' : 'opacity, transform';
        el.style.transitionDuration = `${durationMs}ms`;
        el.style.transitionTimingFunction = ease;
        el.style.transitionDelay = `${delayMs}ms`;
        void el.offsetWidth;
        el.style.opacity = '1';
        el.style.transform = reduced ? 'none' : 'translate3d(0, 0, 0)';

        timers.push(
          window.setTimeout(() => {
            el.style.willChange = 'auto';
            el.style.transition = '';
            el.style.transform = '';
          }, durationMs + delayMs + 60)
        );
      });

      maps.forEach((el) => {
        el.style.willChange = reduced ? 'opacity' : 'transform, opacity';
        el.style.transitionProperty = reduced ? 'opacity' : 'opacity, transform';
        el.style.transitionDuration = `${reduced ? motionTokens.duration.reduced : motionTokens.duration.reveal}ms`;
        el.style.transitionTimingFunction = ease;
        el.style.transitionDelay = reduced ? '0ms' : '60ms';
        void el.offsetWidth;
        el.style.opacity = '1';
        el.style.transform = reduced ? 'none' : 'translate3d(0, 0, 0)';

        timers.push(
          window.setTimeout(() => {
            el.style.willChange = 'auto';
            el.style.transition = '';
            el.style.transform = '';
          }, (reduced ? motionTokens.duration.reduced : motionTokens.duration.reveal) + 120)
        );
      });
    });

    return () => {
      window.cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const workflowSteps = [
    {
      num: '01',
      title: 'Formal RFQ & 48h Binding Quote',
      desc: 'Submit your commodity specifications, tonnage (MT/FCL), target month, and destination delivery requirements.',
    },
    {
      num: '02',
      title: 'Sample Dispatch & Documentation',
      desc: 'Air courier dispatch (DHL/FedEx) of evaluation samples accompanied by comprehensive technical specification sheets.',
    },
    {
      num: '03',
      title: 'Contract & Commercial Terms (LC / TT)',
      desc: 'Proforma invoice issuance, international sales agreement, and secure trade terms under ICC Incoterms 2020.',
    },
    {
      num: '04',
      title: 'Processing, Grading & Custom Packaging',
      desc: 'Mechanical cleaning, grading, optical sorting, and moisture-barrier packaging tailored to buyer requirements.',
    },
    {
      num: '05',
      title: 'Container Loading & Customs Dispatch',
      desc: 'Export clearance, secure container stuffing, and swift Bill of Lading documentation dispatched to your destination port.',
    },
  ];

  const qaSteps = [
    {
      title: 'Direct Origin Sourcing',
      desc: 'Procurement directly from verified processing mills, agricultural cooperatives, and manufacturing facilities across India.',
    },
    {
      title: 'In-Process Quality Screening',
      desc: 'Multi-stage extraction verification, mechanical cleaning, and assay benchmarking for international purity standards.',
    },
    {
      title: 'Technical Quality Verification',
      desc: 'Screening certifying active markers, absence of foreign matter, and adherence to international ingredient standards.',
    },
    {
      title: 'Container Stuffing & Dispatch Controls',
      desc: 'Pre-dispatch container inspection with moisture-barrier liners, desiccants, and secure stuffing for maritime transit.',
    },
  ];

  const whyChoosePoints = [
    {
      title: 'Responsive & Experienced Team',
      desc: 'Direct, proactive trade coordination with experienced export executives who understand global buyer standards.',
      icon: Clock,
    },
    {
      title: 'Certified & Compliant',
      desc: 'Fully licensed under FSSAI Central Authority, APEDA, FIEO, and DGFT IEC with complete regulatory compliance.',
      icon: ShieldCheck,
    },
    {
      title: 'Standardized Quality Assays',
      desc: 'Batch-standardized assays, microbiological screening, and lot-by-lot technical compliance reports.',
      icon: Award,
    },
    {
      title: 'Global Export Distribution',
      desc: 'Routine container shipments to the Middle East, Europe, North America, and Southeast Asia with compliant cross-border documentation.',
      icon: Anchor,
    },
    {
      title: 'Competitive Direct Pricing',
      desc: 'Direct-from-source procurement eliminates intermediate trader markups, delivering transparent competitive CIF/FOB pricing.',
      icon: TrendingDown,
    },
    {
      title: 'Dependable Shipping Schedules',
      desc: 'Managed supply chain coordination and ocean carrier contracts to ensure on-time vessel loading and predictable arrival timelines.',
      icon: Truck,
    },
    {
      title: 'Customized Export Packaging',
      desc: 'Tailored packaging from 25kg PP moisture-barrier bags and paper sacks to retail pouches and private label OEM branding.',
      icon: Package,
    },
    {
      title: 'Transparent Communication',
      desc: 'Real-time container stuffing photos, draft bill of lading previews, and prompt status updates at every stage of trade execution.',
      icon: MessageSquare,
    },
    {
      title: '48-Hour Quote Turnaround',
      desc: 'Guaranteed comprehensive proforma proposals, freight estimates, and technical specification dossiers within 48 business hours.',
      icon: Sparkles,
    },
    {
      title: 'Honesty and Integrity',
      desc: 'Built for buyers who cannot afford surprises: what is committed in the technical specification and proforma is exactly what arrives in your container.',
      icon: HeartHandshake,
    },
  ];

  const applicationSectors = [
    {
      name: 'Food & Food Ingredients',
      shortName: 'Food / Food Ingredients',
      desc: 'Export-grade Indian spices, Basmati and non-Basmati rice, protein pulses, superfood seeds, dehydrated vegetables, and tropical fruit purees for culinary brands and commercial processors.',
      icon: Apple,
      slug: 'food-food-ingredients',
      count: '84 Commodities (7 Subcategories)',
      image: '/images/products/salem-turmeric.webp',
    },
    {
      name: 'Personal Care Raw Materials',
      shortName: 'Personal Care',
      desc: 'High-purity castor oleochemicals, SLES 70% surfactant base, salicylic acid, glycolic acid, pure Vitamin E acetate, and micronized kaolin clay for skincare, haircare, and toiletry manufacturers.',
      icon: Sparkles,
      slug: 'personal-care-raw-materials',
      count: '12 Commodities',
      image: '/images/products/castor-oil.webp',
    },
    {
      name: 'Nutraceutical Raw Materials',
      shortName: 'Nutraceutical',
      desc: 'HPLC-standardized botanical extracts (Ashwagandha, Curcumin 95%, Boswellia, Bacopa, Moringa, Amla), non-GMO pea protein isolate, and functional xanthan gum for capsules and functional blends.',
      icon: Pill,
      slug: 'nutraceutical-raw-materials',
      count: '9 Commodities',
      image: '/images/products/ashwagandha-extract.webp',
    },
    {
      name: 'Animal Feed & Nutrition',
      shortName: 'Animal Feed',
      desc: 'High-protein solvent-extracted soybean meal (DOC 46–48%), rapeseed/mustard meal, cottonseed meal, and custom feed-grade vitamin/mineral premixes for poultry, cattle, swine, and aquafeed.',
      icon: Layers,
      slug: 'animal-feed',
      count: '10 Commodities',
      image: '/images/products/soybean-meal.webp',
    },
  ];

  return (
    <>
      <JsonLd data={createOrganizationSchema()} />
      <Helmet>
        <title>{brandName} — One Accountable Supplier for Diverse Category Sourcing</title>
        <meta
          name="description"
          content="Consolidate your Indian sourcing in a single shipment with unified documentation and one point of contact. Exporting personal care raw materials, botanical extracts, agro commodities, and animal feed worldwide."
        />
      </Helmet>

      {/* Hero Section (Signature Moment) */}
      <section
        ref={heroRef}
        className="relative bg-gradient-to-br from-[#06180E] via-[#0A2619] to-[#04120A] text-white border-b border-primary-800/80 overflow-hidden min-h-[calc(100dvh-65px)] sm:min-h-[calc(100dvh-95px)] lg:min-h-[calc(100dvh-110px)] lg:h-[calc(100dvh-110px)] flex items-center"
      >
        {/* Subtle Brand Pattern & Calm Ambient Glow */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl pointer-events-none animate-ambient-drift" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl pointer-events-none animate-ambient-drift" />

        {/* Mobile: Dynamic World Map Background with Crisp Clarity (<1024px) */}
        <div
          className="lg:hidden absolute inset-0 overflow-hidden pointer-events-none z-0 select-none"
          aria-hidden="true"
        >
          {/* Base Vector World Map Image - Crisp & High Clarity */}
          <img
            src="/images/map/world-blue.svg"
            alt=""
            className="absolute -right-8 sm:right-0 top-[40%] -translate-y-1/2 w-[165%] sm:w-[130%] max-w-none h-auto object-cover opacity-65 contrast-115 saturate-125 transform-gpu"
          />

          {/* Precision Gradient Contrast Masks - Sharp & Non-Blurred */}
          {/* Layer 1: Left-to-Right Asymmetric Text Grounding Tint (WCAG AAA readability without blurring the map) */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#05160E]/95 via-[#06180E]/75 to-transparent" />

          {/* Layer 2: Top Ambient Atmosphere Blend */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#05140B]/85 to-transparent" />

          {/* Layer 3: Bottom Grounding Fade for Trust Badges */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#04120A] via-[#04120A]/75 to-transparent" />

          {/* India Maritime Trade Gateway Radar Beacon */}
          <div className="absolute right-[24%] top-[41%] w-10 h-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c59b27] opacity-50" />
            <span className="relative inline-flex rounded-full w-2.5 h-2.5 top-3.5 left-3.5 bg-[#f59e0b] ring-2 ring-[#e8c15a] shadow-[0_0_12px_#c59b27]" />
          </div>
        </div>

        {/* Desktop: World Trade Map with Expanded Spatial Presence */}
        <div className="hero-map hidden lg:flex absolute right-0 top-0 bottom-0 w-1/2 h-full items-center justify-center p-1 sm:p-2 lg:p-2 xl:p-2.5 z-10 pointer-events-auto overflow-visible">
          <WorldTradeMap />
        </div>

        <div className="w-full h-full relative z-20 py-6 sm:py-8 lg:py-8 xl:py-10 px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-center w-full h-full">
            {/* Left Column: All Text, Eyebrow, CTAs & Trust Badges */}
            <div className="lg:col-span-6 xl:col-span-6 text-left max-w-xl lg:max-w-[540px] xl:max-w-xl 2xl:max-w-2xl h-full flex flex-col justify-between py-2 sm:py-3 lg:py-4">
              {/* Eyebrow Badge */}
              <div className="hero-eyebrow self-start inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-primary-950/85 border border-accent-500/40 text-accent-400 text-[10px] sm:text-[11px] xl:text-xs font-semibold shadow-xs backdrop-blur-xs max-w-full">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-400 shrink-0" />
                <span className="tracking-wide sm:tracking-wider leading-snug">GLOBAL B2B EXPORT HOUSE • FOOD, PERSONAL CARE, NUTRACEUTICAL & FEED</span>
              </div>

              {/* Masked Line-by-Line Headline */}
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.2rem] xl:text-[2.7rem] 2xl:text-[3.1rem] font-bold tracking-tight text-white leading-[1.14] sm:leading-[1.1]">
                <span className="overflow-hidden block">
                  <span className="hero-line block">One Accountable Supplier</span>
                </span>
                <span className="overflow-hidden block mt-1 sm:mt-1.5">
                  <span className="hero-line block">for Diverse Category Sourcing</span>
                </span>
              </h1>

              {/* Supporting Value Proposition */}
              <p className="hero-subtext text-xs sm:text-base xl:text-[1.05rem] text-neutral-200/90 leading-[1.7] font-sans font-normal">
                Every step of our supply chain is managed with precision and care. Whether it’s spices, agro commodities, botanical extracts, animal feed, or cosmetic raw materials — we consolidate your Indian sourcing in a single shipment with unified documentation and one point of contact.
              </p>

              {/* Action Buttons Aligned and Proportioned */}
              <div className="hero-cta flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <Button
                  variant="cta"
                  size="lg"
                  onClick={() => setIsDrawerOpen(true)}
                  className="group shadow-hover flex items-center justify-center gap-2 h-12 px-7 text-xs sm:text-sm font-bold whitespace-nowrap rounded-xl"
                >
                  <span>Request a Quote (RFQ)</span>
                  <ArrowRight className="w-4 h-4 shrink-0 cta-arrow" />
                </Button>

                <Button
                  variant="outline-light"
                  size="lg"
                  onClick={() => navigate('/products')}
                  className="border border-white/20 hover:border-accent-400/80 bg-white/[0.06] hover:bg-white/[0.12] text-white hover:text-accent-300 h-12 px-7 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs flex items-center justify-center transition-[transform,background-color,border-color,color] duration-[var(--duration-hover)] backdrop-blur-xs rounded-xl"
                >
                  Explore Products
                </Button>
              </div>

              {/* Micro Trust Points - Balanced Single-Line Inline Strip */}
              <div className="pt-3.5 border-t border-white/10 w-full">
                <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-y-2.5 gap-x-4 xl:gap-x-0 w-full xl:divide-x xl:divide-white/15">
                  <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2 xl:pr-3 shrink-0">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-400 shrink-0" />
                    <span className="text-[11px] xl:text-xs font-medium text-neutral-200 whitespace-nowrap">48h Quote Turnaround</span>
                  </div>
                  <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2 xl:px-3 shrink-0">
                    <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-400 shrink-0" />
                    <span className="text-[11px] xl:text-xs font-medium text-neutral-200 whitespace-nowrap">Verified Quality Assays</span>
                  </div>
                  <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2 xl:px-3 shrink-0">
                    <Anchor className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-400 shrink-0" />
                    <span className="text-[11px] xl:text-xs font-medium text-neutral-200 whitespace-nowrap">Agreed Destination Delivery</span>
                  </div>
                  <div className="hero-trust-item flex items-center gap-1.5 sm:gap-2 xl:pl-3 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-400 shrink-0" />
                    <span className="text-[11px] xl:text-xs font-medium text-neutral-200 whitespace-nowrap">
                      {totalDivisionsCount} Divisions / {totalProductsCount}+ Lines
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile / Tablet: Map displayed cleanly below the text */}
            <div className="hero-map lg:hidden w-full pt-6">
              <WorldTradeMap />
            </div>
          </div>
        </div>
      </section>

      {/* Global Scale Metrics Strip with Smooth Roll-Up Counters */}
      <section className="bg-white py-8 px-4 sm:px-6 lg:px-8 border-b border-neutral-200 shadow-2xs">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" cascade stagger={0.06} className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1 sm:border-r border-neutral-200">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 block tracking-tight">
                <AnimatedCounter value={totalDivisionsCount.toString()} duration={1.5} delay={0.2} />
              </span>
              <span className="text-[11px] sm:text-xs text-neutral-600 font-semibold uppercase tracking-wider block">
                Master Export Divisions
              </span>
            </div>
            <div className="space-y-1 md:border-r border-neutral-200">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 block tracking-tight">
                <AnimatedCounter value={`${totalProductsCount}+`} duration={1.5} delay={0.25} />
              </span>
              <span className="text-[11px] sm:text-xs text-neutral-600 font-semibold uppercase tracking-wider block">
                Active Catalogue Commodities
              </span>
            </div>
            <div className="space-y-1 sm:border-r border-neutral-200">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 block tracking-tight">
                <AnimatedCounter value="100%" duration={1.5} delay={0.3} />
              </span>
              <span className="text-[11px] sm:text-xs text-neutral-600 font-semibold uppercase tracking-wider block">
                Supply Chain Traceability
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 block tracking-tight">
                <AnimatedCounter value="48 Hours" duration={1.5} delay={0.35} />
              </span>
              <span className="text-[11px] sm:text-xs text-neutral-600 font-semibold uppercase tracking-wider block">
                Commercial RFQ Promise
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Certification Strip (Smooth Continuous Marquee with Hover Pause) */}
      <CertificationMarquee />

      {/* Origin & Maritime Infrastructure & The Sourcing Pledge */}
      <section className="py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-surface-canvas border-b border-surface-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
            {/* Left Column: Integrated Infrastructure Details */}
            <div className="lg:col-span-7 space-y-6">
              <Reveal direction="up">
                <span className="type-eyebrow text-accent-700 block mb-2">
                  INTEGRATED EXPORT INFRASTRUCTURE
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-neutral-900 leading-[1.18] tracking-tight">
                  End-to-End Supply Chain Management for Global Buyers
                </h2>
              </Reveal>

              <Reveal direction="up" delay={0.06} className="space-y-4 text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
                <p>
                  <strong className="text-neutral-900 font-semibold">{brandName}</strong> manages the complete export lifecycle from agricultural growing belts and processing facilities to international container delivery. We bridge the gap between primary Indian production centers and discerning global buyers who require verified specifications, transparent communication, and reliable sea freight execution.
                </p>
                <p>
                  We eliminate multi-tier broker chains by establishing direct linkages with primary processing mills, agricultural cooperatives, and certified manufacturers across India. Every consignment is handled with unified documentation and single-point accountability.
                </p>
                <p>
                  Whether you require specialized ingredient cuts, customized mesh sizes, or consolidated multi-category containers — our export team coordinates product handling, export-grade packaging, and delivery fulfillment to your destination.
                </p>
              </Reveal>

              {/* 3 Strategic Supply Chain Pillars */}
              <Reveal direction="up" delay={0.12} className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="type-label-eyebrow text-accent-700 block mb-1.5">MULTI-CATEGORY CONSOLIDATION</span>
                  <span className="type-subtext text-neutral-600 font-medium block">
                    Consolidate food ingredients, botanical powders, and raw materials into a single container
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="type-label-eyebrow text-accent-700 block mb-1.5">PROCESSING & FORM FLEXIBILITY</span>
                  <span className="type-subtext text-neutral-600 font-medium block">
                    Whole, cut/sifted, powdered, tea-bag cut, flakes, and tailored packaging options
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-surface-subtle border border-surface-border">
                  <span className="type-label-eyebrow text-accent-700 block mb-1.5">DESTINATION DELIVERY</span>
                  <span className="type-subtext text-neutral-600 font-medium block">
                    Custom packaging, verified documentation, and delivery coordinated to your destination
                  </span>
                </div>
              </Reveal>
            </div>

            {/* Right Column: The Sourcing Pledge Dark Hero Card */}
            <div className="lg:col-span-5">
              <Reveal direction="up" delay={0.06}>
                <div className="p-8 sm:p-10 rounded-3xl bg-[#091b13] text-white shadow-xl border border-primary-800/80 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-accent-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div>
                    <span className="type-eyebrow tracking-[0.14em] text-accent-400 block mb-6">
                      THE SOURCING PLEDGE
                    </span>
                    <blockquote className="font-serif text-lg sm:text-xl xl:text-2xl text-neutral-100 font-normal italic leading-relaxed">
                      "Importing from a new partner is a risk calculation. Everything about how we work is designed to give you the confidence to source smarter, the consistency to grow stronger, and the reliability to build a business that lasts — because the right sourcing partner doesn't add uncertainty. They eliminate it."
                    </blockquote>
                  </div>
                  <div className="mt-8 pt-6 border-t border-primary-800/70 flex items-center justify-between">
                    <div>
                      <span className="text-[13px] font-semibold text-white block">International Trade Desk</span>
                      <span className="type-caption text-neutral-300 block mt-0.5">{brandName} · Export Platform</span>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-primary-900 border border-[#c59b27]/30 flex items-center justify-center text-[#c59b27] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Product Highlights Marquee (Circular Images, Names & Right-to-Left Continuous Animation) */}
      <ProductShowcaseMarquee />

      {/* Why Choose JHS Global? (10 Key Pillars) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-surface-border">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent-50 border border-accent-200/80 text-accent-700 text-xs font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-accent-600" />
              <span>BUILT FOR BUYERS WHO CAN'T AFFORD SURPRISES</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
              Why Partner with JHS GLOBAL?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
              Direct producer linkages, comprehensive specification compliance, and complete end-to-end supply chain management designed to give institutional buyers uncompromising consistency and peace of mind.
            </p>
          </Reveal>

          <Reveal direction="up" cascade stagger={0.06} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {whyChoosePoints.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="p-5 rounded-xl border border-surface-border bg-surface-card hover:bg-white hover:border-accent-500/50 hover:shadow-card transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-800 flex items-center justify-center mb-3 group-hover:bg-primary-900 group-hover:text-accent-400 transition-colors duration-200">
                      <Icon className="w-5 h-5 shrink-0" />
                    </div>
                    <span className="type-label-eyebrow text-accent-700 block mb-1">
                      Pillar 0{index + 1}
                    </span>
                    <h3 className="font-serif text-sm font-bold text-neutral-900 mb-2 leading-snug group-hover:text-primary-800 transition-colors duration-150">
                      {item.title}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* Target Industrial Applications (6 Key Sectors) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-surface-subtle border-b border-surface-border">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-16">
            <span className="type-eyebrow text-accent-700 block mb-1">
              Industrial Versatility
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              Products Designed for Diverse Industrial Needs
            </h2>
            <p className="mt-3 text-sm text-neutral-600">
              Our export portfolio caters to high-compliance manufacturing sectors across global supply chains.
            </p>
          </Reveal>

          <Reveal direction="up" cascade stagger={0.06} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {applicationSectors.map((sector, idx) => {
              const SectorIcon = sector.icon;
              return (
                <Link
                  key={idx}
                  to={`/products?category=${sector.slug}`}
                  className="rounded-xl border border-surface-border bg-white shadow-subtle hover:shadow-card hover:border-accent-500/50 hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-[var(--duration-hover)] transform-gpu flex flex-col justify-between group overflow-hidden"
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                >
                  <div>
                    {/* Category Image Banner */}
                    <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden border-b border-surface-border">
                      <img
                        src={sector.image}
                        alt={sector.name}
                        width="400"
                        height="250"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 transform-gpu"
                        style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary-950/70 via-primary-950/20 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <span className="type-meta font-semibold text-white drop-shadow-sm bg-primary-900/90 px-2.5 py-0.5 rounded">
                          {sector.count}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-800 flex items-center justify-center group-hover:bg-primary-900 group-hover:text-accent-400 transition-colors duration-200 shrink-0">
                          <SectorIcon className="w-4 h-4" />
                        </div>
                        <h3 className="font-serif text-base font-bold text-neutral-900 group-hover:text-primary-800 transition-colors duration-150 leading-snug">
                          {sector.name}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs text-neutral-600 leading-relaxed line-clamp-3">
                        {sector.desc}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <div className="pt-3 border-t border-surface-border flex items-center justify-between text-xs font-semibold text-primary-800 group-hover:text-accent-600 transition-colors duration-[var(--duration-hover)]">
                      <span>Explore Division</span>
                      <ChevronRight className="w-3.5 h-3.5 cta-arrow" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </Reveal>

          <Reveal direction="up" delay={0.06} className="mt-12 text-center">
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-900 hover:bg-primary-950 active:scale-[0.97] text-white font-bold text-xs sm:text-sm shadow-card hover:shadow-hover transition-[transform,background-color,box-shadow] duration-[var(--duration-hover)] active:duration-[var(--duration-micro)] group"
              style={{ transitionTimingFunction: 'var(--ease-standard)' }}
            >
              <span>Explore Complete Export Catalogue ({totalProductsCount}+ Commodities)</span>
              <ArrowRight className="w-4 h-4 cta-arrow" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 4-Step Quality Assurance Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-16">
          <span className="type-eyebrow text-accent-700 block mb-1">
            Quality Assurance Protocol
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
            4-Step Purity & Container Due Diligence
          </h2>
          <p className="mt-3 text-sm text-neutral-600">
            Every export shipment is verified through multi-point inspections prior to customs seal application.
          </p>
        </Reveal>

        <Reveal direction="up" cascade stagger={0.06} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {qaSteps.map((step, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl border border-surface-border bg-surface-card shadow-subtle hover:shadow-card hover:border-accent-500/40 transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <span className="w-10 h-10 rounded-full bg-primary-100 text-primary-800 font-bold flex items-center justify-center text-sm mb-4 group-hover:bg-primary-800 group-hover:text-white transition-colors duration-200">
                  0{idx + 1}
                </span>
                <h3 className="font-serif text-lg font-bold text-neutral-900 group-hover:text-primary-800 transition-colors duration-150">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs text-neutral-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* 5-Step Order Workflow Timeline */}
      <section className="bg-primary-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent-400 block mb-1">
              From Inquiry to Discharge
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              5-Step Export Workflow Process
            </h2>
            <p className="mt-3 text-sm text-neutral-300">
              Clear timelines, documented checkpoints, and transparent communications at every stage.
            </p>
          </Reveal>

          <Reveal direction="up" cascade stagger={0.06} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {workflowSteps.map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-xl bg-primary-800/80 border border-primary-700/80 hover:border-accent-400/60 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <span className="font-serif text-2xl font-bold text-accent-400 block mb-3 group-hover:scale-105 transition-transform origin-left duration-200">
                    {step.num}
                  </span>
                  <h3 className="font-serif text-base font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </Reveal>

          <div className="mt-12 text-center">
            <Link
              to="/export-process"
              className="text-xs text-accent-400 hover:text-accent-300 font-semibold link-underline"
            >
              Learn more about our export process and supply chain management →
            </Link>
          </div>
        </div>
      </section>

      {/* Company Philosophy Banner */}
      <section className="bg-primary-950 text-white py-16 px-4 sm:px-6 lg:px-8 border-t border-primary-800">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal direction="up">
            <span className="type-eyebrow text-accent-400 block mb-3">
              Our Core Philosophy
            </span>
            <blockquote className="font-serif text-xl sm:text-2xl md:text-3xl text-neutral-100 font-medium italic leading-relaxed">
              "At JHS GLOBAL, our commitment begins long before the shipment leaves India — and lasts long after it reaches you."
            </blockquote>
            <p className="mt-4 text-xs sm:text-sm text-neutral-400">
              Responsible, accountable Indian export procurement with unified documentation and single-point accountability.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Government Approved Certifications & Export Documents Showcase */}
      <GovCertificationsSection />

      {/* Frequently Asked Questions (Conversion Support Section) */}
      <HomeFaqSection />

      {/* Conversion Banner: Start a Conversation */}
      <section className="bg-surface-canvas py-20 px-4 sm:px-6 lg:px-8">
        <Reveal
          direction="up"
          className="max-w-4xl mx-auto text-center p-10 sm:p-14 rounded-2xl border border-surface-border bg-white shadow-card hover:shadow-hover transition-shadow duration-[var(--duration-ui)]"
        >
          <span className="px-3 py-1 rounded-full bg-cta-100 text-cta-700 text-xs font-semibold inline-block mb-4">
            Guaranteed 48-Hour Response Turnaround
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
            Planning Your Next Sourcing from India?
          </h2>
          <p className="mt-2 font-serif text-lg text-primary-900 font-medium">
            We are just a few steps away.
          </p>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto">
            Assemble commodities in your Quote Basket or submit your custom specifications directly to our international trade desk.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button variant="cta" size="lg" onClick={() => navigate('/contact')}>
              Request a Quote (Direct Link)
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/sample-request')}>
              Request Evaluation Samples
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
};

export default HomePage;
