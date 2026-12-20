import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  ABOUT_CONTENT,
  HERO_CONTENT,
  SPECIALITIES,
  WHAT_WE_DO,
} from '../data/jdmContent';
import { ScrollFillHeading } from './ScrollFillHeading';

const HORIZON_PILLARS = [
  {
    value: '2016',
    caption: 'established in Peenya',
    href: '#about',
  },
  {
    value: '11+',
    caption: 'process & QC booths',
    href: '#facilities',
  },
  {
    value: '600°C',
    caption: 'ovens & 3 units',
    href: '#facilities',
  },
];

const MILESTONE_METRICS = [
  { badge: '4', sub: 'Liquid & spray chemistries', big: 'PU / Epoxy' },
  { badge: '8+', sub: 'Fluoropolymer & barrier grades', big: '30–600°C' },
  { badge: '4', sub: 'Calibrated blast media types', big: 'Sa 2.5+' },
  { badge: '6', sub: 'Thermal metallization alloys', big: 'Zn / Al / SS' },
];

/**
 * Sections 01 (#home) + 02 (#about editorial) inside the unified sticky 3D zone.
 * Works identically across mobile, tablet, and desktop:
 * - No boxed card around the 3D gun on mobile.
 * - #about keeps text cleanly on the left (~57% on mobile, 7/12 on desktop)
 *   so the gun moves right, rotates, and locks above the Horizon Card on ALL screens.
 */
export function HeroAndAboutStage() {
  const leftSectors = HERO_CONTENT.industriesStrip.slice(0, 3);
  const rightSectors = HERO_CONTENT.industriesStrip.slice(3);

  return (
    <>
      {/* ================================================================= */}
      {/* SECTION 01 • HERO BANNER                                          */}
      {/* ================================================================= */}
      <section
        id="home"
        className="relative bg-[#050817] text-white pt-20 sm:pt-28 pb-0 sm:pb-14 min-h-[100svh] flex flex-col justify-between sm:rounded-b-[40px] overflow-hidden"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(54% 56% at 50% 48%, rgba(43, 68, 231, 0.36) 0%, rgba(16, 27, 107, 0.18) 48%, rgba(5, 8, 23, 0) 78%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 w-full flex-1 flex flex-col justify-between gap-4 sm:gap-8 max-sm:pt-3 max-sm:pb-6">
          {/* Top Headline + Desktop Right Engineering Copy */}
          <div className="relative z-30 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start pt-2 sm:pt-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-full lg:col-span-4 space-y-3 sm:space-y-3"
            >
              <div className="flex items-center justify-between gap-2 font-mono-tech text-[9.5px] sm:text-[10.5px] tracking-[0.12em] uppercase text-[#A3B4FF]">
                <span>[ EST. 2016 • ISO 9001:2015 ]</span>
                <span className="sm:hidden text-white/60">[ PEENYA ]</span>
              </div>
              <h1 className="font-display text-[36px] min-[390px]:text-[40px] sm:text-[46px] lg:text-[56px] font-extrabold uppercase tracking-[-0.04em] leading-[0.94] text-white">
                Advanced
                <br />
                Surface
                <br />
                Finishing
              </h1>
              <p className="lg:hidden text-[12.5px] min-[390px]:text-[13px] sm:text-sm text-white/75 leading-snug sm:leading-relaxed max-w-[330px] sm:max-w-xs pt-0.5 sm:pt-1">
                Precision abrasive blasting, liquid spray painting, thermal spray, metallization &amp; fluoropolymer coatings in Peenya.
              </p>
            </motion.div>

            {/* Center Open Stage for Tablet/Desktop Unified Floating Metallic 3D Gun */}
            <div
              className="hidden sm:block sm:min-h-[360px] lg:col-span-4"
              aria-hidden="true"
            />

            {/* Desktop Right Engineering Summary */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block lg:col-span-4 lg:text-right space-y-3 lg:pt-6"
            >
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-white/60">
                [ PEENYA • BENGALURU ]
              </div>
              <p className="text-[13.5px] leading-relaxed text-white/75 max-w-sm ml-auto">
                {HERO_CONTENT.supportingLine}
              </p>
            </motion.div>
          </div>

          {/* Mobile Lower-Left Value Line & CTAs Beside Lower-Right 3D Gun */}
          <div className="sm:hidden relative z-30 w-[52%] space-y-3 mt-auto pb-1">
            <p className="font-display text-[10.5px] min-[390px]:text-[11px] font-semibold uppercase tracking-[0.06em] leading-snug text-white/85">
              {HERO_CONTENT.subHeadline}
            </p>
            <div className="flex flex-col items-start gap-2">
              <a
                href="#capabilities"
                className="inline-flex items-center gap-1.5 whitespace-nowrap bg-white text-[#0B0F1A] text-[11px] min-[390px]:text-[12px] font-semibold px-3.5 min-[390px]:px-4 py-2.5 rounded-full shadow-md"
              >
                <span>Explore Capabilities</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#2B44E7] shrink-0" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#050817]/85 backdrop-blur-md border border-white/25 text-[10px] font-mono-tech font-semibold uppercase tracking-[0.1em] text-white px-4 py-2.5 rounded-full"
              >
                <span>Request Quote</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>

          {/* Desktop Middle Bracketed Sector Strip Split Around Centered Gun */}
          <div className="hidden lg:grid grid-cols-12 gap-3 py-3 border-y border-white/10 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/70 items-center">
            <div className="col-span-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {leftSectors.map((sector) => (
                <span key={sector} className="whitespace-nowrap">
                  [ {sector} ]
                </span>
              ))}
            </div>
            <div className="col-span-4" aria-hidden="true" />
            <div className="col-span-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-1.5">
              {rightSectors.map((sector) => (
                <span key={sector} className="whitespace-nowrap">
                  [ {sector} ]
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Bar (Tablet/Desktop): Clean CTAs + Subhead */}
          <div className="hidden sm:grid relative z-30 grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-end pb-1 sm:pb-2">
            <div className="lg:col-span-5 space-y-3 sm:space-y-4">
              <div className="lg:hidden font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white/60">
                Aerospace • Defence • Pharma • Automotive • Industrial
              </div>
              <p className="hidden lg:block font-display text-base font-semibold uppercase tracking-[0.06em] text-white/90">
                {HERO_CONTENT.subHeadline}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <a
                  href="#capabilities"
                  className="inline-flex items-center gap-2 bg-white hover:bg-[#EEF1FA] text-[#0B0F1A] text-xs sm:text-sm font-semibold px-4 sm:px-5 py-2.5 sm:py-3 rounded-full transition-all shadow-md"
                >
                  <span>{HERO_CONTENT.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 text-[#2B44E7]" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 bg-[#050817]/85 backdrop-blur-md border border-white/25 hover:border-white text-[10.5px] sm:text-[11px] font-mono-tech font-semibold uppercase tracking-[0.12em] text-white px-4 py-2.5 sm:py-3 rounded-full transition-colors"
                >
                  <span>Request Quote</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="hidden lg:block lg:col-span-2" aria-hidden="true" />

            <div className="hidden lg:block lg:col-span-5 lg:text-right">
              <div className="font-display text-[60px] font-extrabold uppercase tracking-[-0.04em] leading-[0.92] text-white select-none">
                Protective
                <br />
                Coatings
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-Only Continuous White Rolling Strip Directly Below Hero Gun */}
        <div className="sm:hidden relative z-30 w-full bg-white text-[#0B0F1A] py-3.5 border-y border-[#E4E6EF] overflow-hidden">
          <div className="animate-marquee flex items-center gap-6 px-4 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em]">
            {[...HERO_CONTENT.industriesStrip, ...HERO_CONTENT.industriesStrip].map(
              (sector, idx) => (
                <span key={`${sector}-${idx}`} className="whitespace-nowrap">
                  [ {sector} ]
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 02 • ABOUT EDITORIAL (Full-width on mobile, 56% tablet)   */}
      {/* ================================================================= */}
      <section id="about" className="relative max-sm:z-30 bg-white pt-12 sm:pt-24 pb-16 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center sm:min-h-[440px] lg:min-h-[500px]">
            <div className="w-full sm:w-[56%] lg:w-auto lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#E4E6EF] pb-3 sm:pb-4">
                <span className="text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#2B44E7]">
                  {ABOUT_CONTENT.eyebrow}
                </span>
                <span className="hidden sm:inline text-[11px] font-medium text-[#7C8296]">
                  Making a difference
                </span>
              </div>

              <ScrollFillHeading
                text="Established in 2016, we partner with aerospace, defence, and industrial leaders to engineer durable, corrosion-resistant surfaces."
                highlightWords={['aerospace,', 'defence,', 'durable,']}
                tone="light"
                as="h2"
                className="text-[19px] sm:text-3xl lg:text-[36px] font-semibold leading-[1.2] sm:leading-[1.18]"
              />

              <p className="hidden sm:block text-sm sm:text-[15.5px] leading-relaxed text-[#7C8296]">
                {ABOUT_CONTENT.paragraphs[1]}
              </p>
              <p className="sm:hidden text-xs leading-relaxed text-[#7C8296]">
                Abrasive blasting, liquid spray, thermal metallization &amp; fluoropolymer coatings.
              </p>
            </div>

            <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * 3rd-Section Dark Space-Horizon Card placed OUTSIDE the sticky zone at z-30
 * so the gun's bottom tip & pipe tuck cleanly behind its top lip on ALL screens.
 */
export function HorizonCardSection() {
  return (
    <section className="relative z-30 bg-transparent -mt-14 sm:-mt-20 pb-10 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="ref-horizon-card rounded-[24px] sm:rounded-[34px] p-5 sm:p-10 lg:p-12 text-white relative overflow-hidden shadow-2xl">
          <img
            src="/images/hero-turbine.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen pointer-events-none"
          />
          <div className="relative z-10 flex flex-col justify-between gap-8 sm:gap-12 lg:gap-20">
            <div className="max-w-xl">
              <ScrollFillHeading
                text="Every component is a fusion of preparation, precision and protection"
                highlightWords={['preparation,', 'precision', 'protection']}
                tone="dark"
                oneWay
                as="h3"
                className="text-xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.025em] leading-[1.12]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end">
              <div className="lg:col-span-5 text-[11px] sm:text-xs font-medium text-white/65 tracking-wide">
                ISO 9001:2015 Certified • Peenya Industrial Area, Bengaluru
              </div>

              <div className="lg:col-span-7 grid grid-cols-3 gap-3 sm:gap-5 items-end">
                {HORIZON_PILLARS.map((item, idx) => (
                  <a
                    key={item.value}
                    href={item.href}
                    className={`group border-l border-white/20 pl-3 sm:pl-4 flex flex-col justify-between transition-colors hover:border-white/50 ${
                      idx === 0
                        ? 'min-h-[115px] sm:min-h-[190px]'
                        : idx === 1
                          ? 'min-h-[95px] sm:min-h-[145px]'
                          : 'min-h-[85px] sm:min-h-[120px]'
                    }`}
                  >
                    <div className="font-display text-xl sm:text-4xl font-semibold tracking-tight text-white">
                      {item.value}
                    </div>
                    <div className="space-y-2 sm:space-y-3 mt-2 sm:mt-4">
                      <p className="text-[10px] sm:text-[11.5px] text-white/75 leading-snug">
                        {item.caption}
                      </p>
                      <span className="inline-flex w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/15 group-hover:bg-white group-hover:text-[#0B0F1A] items-center justify-center transition-colors">
                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Section 03 (#capabilities): ISO 9001 certified header, numbered 01-04
 * expandable milestone rows, and centered Industries grid.
 */
export function CapabilitiesAndIndustriesSection() {
  const [expandedSpec, setExpandedSpec] = useState(1);

  return (
    <section id="capabilities" className="relative z-10 bg-white py-14 sm:py-24 border-t border-[#E4E6EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 sm:space-y-20">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
          <div className="sm:col-span-4">
            <div className="font-display text-2xl sm:text-4xl font-bold text-[#0B0F1A] leading-tight">
              ISO 9001 <span className="sm:block text-[#2B44E7]">certified</span>
            </div>
          </div>
          <div className="sm:col-span-8 space-y-2.5 sm:space-y-3 max-w-2xl">
            <ScrollFillHeading
              text="We engineer every finish by enhancing corrosion resistance and extending service life."
              highlightWords={['corrosion', 'resistance', 'service']}
              tone="light"
              as="h2"
              className="text-2xl sm:text-4xl font-semibold leading-[1.15]"
            />
            <p className="text-xs sm:text-sm text-[#7C8296] leading-relaxed">
              {WHAT_WE_DO.heading} Four integrated pillars from surface preparation to final cured delivery.
            </p>
          </div>
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          {SPECIALITIES.slice(0, 4).map((spec, idx) => {
            const isOpen = expandedSpec === idx;
            const m = MILESTONE_METRICS[idx];
            return (
              <div
                key={spec.no}
                className={`transition-all duration-300 ${
                  isOpen
                    ? 'bg-[#F3F4F8] rounded-[20px] sm:rounded-[24px] p-4 sm:p-8'
                    : 'border-t border-[#E4E6EF] py-4 sm:py-5 px-2 sm:px-4 hover:bg-[#F8F9FC] rounded-xl'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedSpec(idx)}
                  className="w-full grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 items-center text-left cursor-pointer"
                >
                  <div className="sm:col-span-4 flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-8 h-6 sm:w-9 sm:h-7 rounded-full border border-[#D4D7E3] bg-white text-[10.5px] sm:text-[11px] font-mono-tech font-semibold text-[#0B0F1A]">
                      {spec.no}
                    </span>
                    {!isOpen && (
                      <span className="text-[11px] font-medium text-[#7C8296] sm:hidden">
                        Tap to view specs
                      </span>
                    )}
                  </div>
                  <div className="sm:col-span-8 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[10.5px] sm:text-[11px] font-medium text-[#7C8296]">
                        {spec.tags.slice(0, 3).join(' • ')}
                      </div>
                      <div className="font-display text-base sm:text-xl font-semibold text-[#0B0F1A] mt-0.5">
                        {spec.category}
                      </div>
                    </div>
                    {!isOpen && (
                      <span className="text-xs font-semibold text-[#2B44E7] shrink-0">
                        Expand
                      </span>
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
                    <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-[#E4E6EF] shadow-xs flex flex-col justify-between gap-4 sm:gap-6 min-h-[120px] sm:min-h-[155px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0F1A]">
                          {m.badge}
                        </span>
                        <span className="text-[11px] font-mono-tech text-[#7C8296]">
                          {spec.no} / 05
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#2B44E7] text-white flex items-center justify-center shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-medium text-[#7C8296] text-right leading-snug">
                          {m.sub}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
                      <div className="space-y-1.5 sm:space-y-2 max-w-xl">
                        <div className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#0B0F1A]">
                          {m.big}
                        </div>
                        <p className="text-xs sm:text-sm text-[#5B617A] leading-relaxed">
                          {spec.summary}
                        </p>
                      </div>
                      <a
                        href="#services-carousel"
                        className="self-start sm:self-auto shrink-0 inline-flex items-center justify-center bg-[#0B0F1A] hover:bg-[#2B44E7] text-white text-xs font-semibold px-6 py-2.5 sm:py-3 rounded-full transition-colors"
                      >
                        More
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="relative py-6 sm:py-12 text-center space-y-6 sm:space-y-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2B44E7] mb-2 sm:mb-3">
              Industries We Serve
            </div>
            <ScrollFillHeading
              text="Aerospace Defence Pharma Automotive Textile Food"
              highlightWords={['Aerospace', 'Defence', 'Pharma']}
              tone="light"
              oneWay
              as="h3"
              className="text-2xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.03em] leading-[1.12]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 text-left max-w-6xl mx-auto">
            {ABOUT_CONTENT.industries.map((ind) => (
              <div
                key={ind.name}
                className="ref-card p-4 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                    {ind.tag}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#7C8296]" />
                </div>
                <div>
                  <h4 className="font-display text-base sm:text-lg font-bold text-[#0B0F1A]">
                    {ind.name}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#7C8296] leading-relaxed mt-1">
                    {ind.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
