import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, CheckCircle2, FileCheck2, ArrowRight } from 'lucide-react';

const CERTIFICATIONS = [
  { label: 'APEDA Registered Exporter (Ministry of Commerce)', icon: Award },
  { label: 'FSSAI Central License (10725997001058)', icon: ShieldCheck },
  { label: 'FIEO Registered Exporter (Federation of Indian Export Organisations)', icon: Award },
  { label: 'Spices Board of India (CRES Registered)', icon: Award },
  { label: 'DGFT Importer-Exporter Code (IEC)', icon: FileCheck2 },
  { label: 'GST Registered Commercial Exporter', icon: CheckCircle2 },
  { label: 'Ministry of MSME Udyam Certified', icon: ShieldCheck },
];

/**
 * CertificationMarquee Component
 *
 * Smooth, hypnotic, slow continuous marquee ticker for accredited compliance.
 * - Pauses gracefully on hover so buyers can inspect accreditation details.
 * - Double-buffered item set for seamless, zero-jump infinite translation.
 * - Bypasses continuous animation when prefers-reduced-motion is requested.
 */
export const CertificationMarquee = () => {
  return (
    <section className="bg-surface-canvas pt-5 sm:pt-7 pb-3 overflow-hidden relative select-none">
      {/* Full-Width Elevated 3D Accreditation Ribbon */}
      <div className="relative w-full bg-gradient-to-b from-white via-[#FCFDFC] to-[#F3F5F3] border-y border-neutral-200/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(13,40,24,0.05),0_10px_24px_-10px_rgba(5,20,11,0.12),0_4px_10px_-4px_rgba(5,20,11,0.06)]">
        {/* Subtle Champagne-Gold Specular Top Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-400/55 to-transparent"
        />

        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-2.5 sm:py-3 flex items-center justify-between gap-4 sm:gap-6">
          {/* Left Anchor Label */}
          <div className="flex items-center gap-2.5 shrink-0 z-20 pr-4 sm:pr-5 border-r border-neutral-200/90">
            <span className="w-2 h-2 rounded-full bg-accent-600 ring-4 ring-accent-500/15 animate-pulse shrink-0" />
            <span className="font-bold text-neutral-900 uppercase tracking-[0.07em] text-[11px] whitespace-nowrap">
              Verified Accreditations
            </span>
          </div>

          {/* Full-Span Marquee Viewport with Smooth Edge Fade Masks */}
          <div className="relative flex-1 min-w-0 overflow-hidden py-1">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-r from-[#FAFBFA] to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-l from-[#FAFBFA] to-transparent z-10" />

            {/* Marquee Track (Double buffer for seamless loop with hover & touch pause) */}
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-start">
              {[0, 1].map((seqIndex) => (
                <div
                  key={`cert-seq-${seqIndex}`}
                  aria-hidden={seqIndex === 1}
                  className="flex items-center gap-3 sm:gap-4 text-xs text-neutral-700 font-medium shrink-0 pr-3 sm:pr-4"
                >
                  {CERTIFICATIONS.map((cert, index) => {
                    const Icon = cert.icon;
                    return (
                      <span
                        key={`cert-${seqIndex}-${index}`}
                        className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-full bg-white border border-neutral-200/85 shadow-[0_2px_5px_-1px_rgba(5,20,11,0.07),inset_0_1px_0_rgba(255,255,255,1)] hover:-translate-y-0.5 hover:border-accent-400/70 hover:text-primary-900 hover:shadow-[0_6px_14px_-4px_rgba(13,40,24,0.14)] transition-all duration-200 transform-gpu"
                      >
                        <span className="w-5 h-5 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                          <Icon className="w-3 h-3 text-primary-800" />
                        </span>
                        <span>{cert.label}</span>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Right Tactile Verification Action */}
          <div className="shrink-0 z-20 pl-4 sm:pl-5 border-l border-neutral-200/90 hidden md:block">
            <a
              href="#certifications-documents"
              className="group text-primary-900 hover:text-white bg-white hover:bg-primary-900 border border-neutral-200/90 hover:border-primary-900 shadow-[0_2px_4px_rgba(5,20,11,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-[0_6px_14px_-3px_rgba(13,40,24,0.22)] font-semibold text-xs whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-800"
            >
              <span>Inspect Documents</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 cta-arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CertificationMarquee;
