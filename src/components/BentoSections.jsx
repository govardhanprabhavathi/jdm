import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  Check,
  Flame,
  Gauge,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ABOUT_CONTENT,
  ADDITIONAL_ISO_SCOPE,
  BLASTING_AND_METALLIZATION,
  CLIENTS,
  COMPANY_META,
  ISO_CERTIFICATION,
  LOCATION_ADVANTAGES,
  PRODUCTION_FACILITIES,
  QUALITY_EQUIPMENT,
  SPECIAL_COATINGS,
  UNITS,
  WORKFLOW_STEPS,
} from '../data/jdmContent';
import { ScrollFillHeading } from './ScrollFillHeading';

const SERVICE_SLIDES = [
  {
    title: 'High-Performance Fluoropolymer Coatings',
    description:
      'Precision application of Teflon / PTFE, Halar, FEP, PFA, ETFE, PVC, Plastisol, Xylon (Xylan), Brittle Coating, and food-grade non-stick finishes engineered for chemical, thermal, and low-friction protection.',
    cta: 'Start your process',
    tags: ['PTFE / Teflon', 'Halar', 'FEP & PFA', 'ETFE & PVC'],
    image: '/images/hero-turbine.jpg',
  },
  {
    title: 'Spray & Liquid Painting',
    description:
      'Precision HVLP spray painting, Polyurethane (PU), Epoxy, and Automobile painting delivering corrosion resistance, weathering durability, and repeatable DFT inside clean controlled booths.',
    cta: 'Explore spray specs',
    tags: ['PU Coating', 'Epoxy Resin', 'Enamel', 'Automobile'],
    image: '/images/spray-booth.jpg',
  },
  {
    title: 'Blasting & Thermal Metallization',
    description:
      'Surface conditioning via Glass Bead, Aluminium Oxide, Grit, and Shot Blasting paired with thermal spray metallization in Zinc, Copper, Aluminium, Brass, Stainless Steel, and Babbit.',
    cta: 'View alloy options',
    tags: ['4 Blast Media', 'Zinc & Copper', 'Aluminium', 'Stainless Steel'],
    image: '/images/thermal-spray.jpg',
  },
  {
    title: '5-Step Controlled Workflow',
    description:
      'End-to-end traceability from substrate masking and abrasive profiling through precision coating, curing ovens (30°C–600°C), and DFT/gloss/adhesion verification.',
    cta: 'Inspect QC standards',
    tags: ['Preparation', 'Blasting', 'Coating', 'Inspection'],
    image: '/images/spray-booth.jpg',
  },
];

const COATING_CATEGORIES = [
  'All',
  'Fluoropolymer',
  'Chemical Barrier',
  'High-Temp',
  'Thick-Film',
  'Pharma & Food',
  'Dip Coating',
  'Decorative / Functional',
];

export function BentoSections() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTeamIdx, setActiveTeamIdx] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    service: 'Fluoropolymer / PTFE Coating',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const filteredCoatings =
    selectedCategory === 'All'
      ? SPECIAL_COATINGS
      : SPECIAL_COATINGS.filter((c) => c.category === selectedCategory);

  const orderedSlides = [
    SERVICE_SLIDES[activeSlide],
    SERVICE_SLIDES[(activeSlide + 1) % SERVICE_SLIDES.length],
    SERVICE_SLIDES[(activeSlide + 2) % SERVICE_SLIDES.length],
  ];

  const prevSlide = () =>
    setActiveSlide((s) => (s - 1 + SERVICE_SLIDES.length) % SERVICE_SLIDES.length);
  const nextSlide = () =>
    setActiveSlide((s) => (s + 1) % SERVICE_SLIDES.length);

  const prevTeam = () =>
    setActiveTeamIdx(
      (i) => (i - 1 + ABOUT_CONTENT.leadership.length) % ABOUT_CONTENT.leadership.length
    );
  const nextTeam = () =>
    setActiveTeamIdx((i) => (i + 1) % ABOUT_CONTENT.leadership.length);

  return (
    <>
      {/* ================================================================= */}
      {/* SECTION 04 • REF B COBALT SERVICES & COATINGS CAROUSEL            */}
      {/* ================================================================= */}
      <section
        id="services-carousel"
        className="relative ref-services-gradient text-white py-20 sm:py-28 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 sm:space-y-16">
          {/* Ref B Header Row + Prev/Next Arrows */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
                Services &amp; Special Coatings
              </div>
              <ScrollFillHeading
                text="Unleashing The Peak Performance Of Your Components"
                highlightWords={['Peak', 'Performance']}
                tone="dark"
                as="h2"
                className="text-3xl sm:text-4xl lg:text-[46px] font-bold"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col justify-between lg:items-end gap-5">
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-sm lg:text-right">
                From surface preparation to fluoropolymer curing, we engineer coatings that protect critical hardware under extreme thermal and chemical stress.
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous service card"
                  className="w-10 h-10 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next service card"
                  className="w-10 h-10 rounded-full bg-white text-[#0B0F1A] hover:bg-[#EEF1FA] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Ref B 3-Card Carousel: 1 Pure White Active Card + 2 Frosted Cobalt Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {orderedSlides.map((slide, idx) => {
              const isActive = idx === 0;
              const slideRealIndex = (activeSlide + idx) % SERVICE_SLIDES.length;
              return (
                <div
                  key={slide.title}
                  onClick={() => !isActive && setActiveSlide(slideRealIndex)}
                  className={`rounded-[24px] sm:rounded-[26px] p-6 sm:p-8 flex-col justify-between gap-6 transition-all duration-300 ${
                    isActive
                      ? 'flex lg:col-span-6 bg-white text-[#0B0F1A] shadow-2xl'
                      : 'hidden lg:flex lg:col-span-3 bg-[#7B95DE]/45 hover:bg-[#7B95DE]/60 border border-white/25 backdrop-blur-md text-white cursor-pointer'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10.5px] font-mono-tech font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isActive
                            ? 'bg-[#EEF1FA] text-[#2B44E7]'
                            : 'bg-white/15 text-white'
                        }`}
                      >
                        0{slideRealIndex + 1} / 04
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                      {slide.title}
                    </h3>

                    {isActive ? (
                      <p className="text-xs sm:text-sm text-[#5B617A] leading-relaxed">
                        {slide.description}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {slide.tags.map((t) => (
                          <span
                            key={t}
                            className="text-[11px] font-medium bg-white/15 border border-white/20 px-2.5 py-1 rounded-full"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <a
                      href="#coatings"
                      className={`inline-flex items-center justify-center text-xs font-semibold px-5 py-2.5 rounded-full transition-colors ${
                        isActive
                          ? 'bg-[#0B0F1A] hover:bg-[#2B44E7] text-white'
                          : 'bg-white hover:bg-[#EEF1FA] text-[#0B0F1A]'
                      }`}
                    >
                      {slide.cta}
                    </a>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#0B0F1A] text-white'
                          : 'bg-white text-[#0B0F1A]'
                      }`}
                    >
                      {isActive ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Complete Technical Coating Matrix + Blasting & Workflow inside Clean Frosted Container */}
          <div
            id="coatings"
            className="rounded-[28px] bg-white text-[#0B0F1A] p-6 sm:p-10 space-y-12 shadow-2xl"
          >
            {/* Coating Filter + 8 Cards */}
            <div className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B44E7]">
                    05 • Special Process Coating Catalog
                  </div>
                  <ScrollFillHeading
                    text="High-Performance Coatings for Demanding Applications."
                    highlightWords={['High-Performance', 'Coatings']}
                    tone="light"
                    oneWay
                    as="h3"
                    className="text-2xl sm:text-3xl font-bold mt-1"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {COATING_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#0B0F1A] text-white'
                          : 'bg-[#F3F4F8] text-[#5B617A] hover:bg-[#E4E6EF] hover:text-[#0B0F1A]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredCoatings.map((item) => (
                  <div
                    key={item.type}
                    className="ref-card p-5 flex flex-col justify-between gap-4 bg-[#FAFBFD]"
                  >
                    <span className="self-start text-[10.5px] font-semibold uppercase tracking-wider text-[#2B44E7] bg-[#EEF1FA] px-2.5 py-1 rounded-full">
                      {item.category}
                    </span>
                    <div>
                      <h4 className="font-display text-lg font-bold text-[#0B0F1A]">
                        {item.type}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#5B617A] leading-relaxed mt-1.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#F3F4F8] border border-[#E4E6EF] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                    Additional Certified Coating Capabilities (ISO 9001:2015 Scope)
                  </div>
                  <p className="text-sm font-medium text-[#0B0F1A]">
                    {ADDITIONAL_ISO_SCOPE}
                  </p>
                </div>
              </div>
            </div>

            {/* Blasting & Metallization + 5-Step Workflow */}
            <div id="blasting" className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#E4E6EF]">
              <div className="lg:col-span-6 rounded-2xl border border-[#E4E6EF] overflow-hidden bg-white">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src="/images/hero-turbine.jpg"
                    alt="Precision aerospace hardware prepared for abrasive blasting"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050817]/85 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white font-display text-lg font-bold">
                    06 • Blasting Capabilities
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <p className="text-xs sm:text-sm text-[#5B617A]">
                    {BLASTING_AND_METALLIZATION.blastingIntro}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {BLASTING_AND_METALLIZATION.blastingTypes.map((type) => (
                      <div
                        key={type}
                        className="flex items-center gap-2 bg-[#F3F4F8] px-3 py-2 rounded-xl text-xs font-semibold text-[#0B0F1A]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#2B44E7] shrink-0" />
                        <span>{type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-[#E4E6EF] overflow-hidden bg-white">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src="/images/thermal-spray.jpg"
                    alt="Thermal spray metallization application"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050817]/85 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white font-display text-lg font-bold">
                    Thermal Spray &amp; Metallization
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <p className="text-xs sm:text-sm text-[#5B617A]">
                    {BLASTING_AND_METALLIZATION.metallizationIntro}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BLASTING_AND_METALLIZATION.metallizationTypes.map((metal) => (
                      <div
                        key={metal}
                        className="flex items-center gap-2 bg-[#F3F4F8] px-3 py-2 rounded-xl text-xs font-semibold text-[#0B0F1A]"
                      >
                        <Flame className="w-3.5 h-3.5 text-[#2B44E7] shrink-0" />
                        <span>{metal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Step Workflow */}
            <div id="workflow" className="space-y-4 pt-2 border-t border-[#E4E6EF]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="font-display text-xl font-bold text-[#0B0F1A]">
                  The Process — 5-Step Workflow
                </h4>
                <span className="font-mono-tech text-xs text-[#7C8296]">
                  01 → 05 End-to-End Traceability
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {WORKFLOW_STEPS.map((step, i) => (
                  <div
                    key={step.step}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
                      i === 4
                        ? 'bg-[#0B0F1A] border-[#0B0F1A] text-white'
                        : 'bg-[#F8F9FC] border-[#E4E6EF] text-[#0B0F1A]'
                    }`}
                  >
                    <span
                      className={`self-start font-mono-tech text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${
                        i === 4
                          ? 'bg-[#2B44E7] text-white'
                          : 'bg-white border border-[#E4E6EF] text-[#2B44E7]'
                      }`}
                    >
                      STEP {step.step}
                    </span>
                    <div>
                      <div className="font-display text-sm font-bold">{step.stage}</div>
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          i === 4 ? 'text-white/75' : 'text-[#5B617A]'
                        }`}
                      >
                        {step.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 05 • REF B TEAM, FACILITIES & ISO 9001:2015 SPOTLIGHT     */}
      {/* ================================================================= */}
      <section
        id="facilities"
        className="relative bg-[#060B28] text-white pt-20 sm:pt-28 pb-0 border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
          {/* Ref B Team Spotlight Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-4 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EA4FF]">
                Team &amp; Leadership
              </div>
              <div className="inline-flex items-center gap-3 text-xs text-white/70">
                <span className="w-8 h-8 rounded-full bg-[#2B44E7]/30 border border-[#8EA4FF]/30 flex items-center justify-center text-[#A3B4FF]">
                  ✦
                </span>
                <span>Process-Driven Engineering Team</span>
              </div>
            </div>
            <div className="lg:col-span-8">
              <ScrollFillHeading
                text="Experts Who Don't Follow Standards — They Exceed Them"
                highlightWords={['Exceed']}
                tone="dark"
                oneWay
                as="h2"
                className="text-3xl sm:text-4xl lg:text-[44px] font-bold"
              />
            </div>
          </div>

          {/* Ref B Team Spotlight Cards + Controls */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {ABOUT_CONTENT.leadership.map((person, idx) => {
                const isSpotlight = idx === activeTeamIdx;
                return (
                  <button
                    key={person.name}
                    type="button"
                    onClick={() => setActiveTeamIdx(idx)}
                    className={`text-left rounded-[24px] overflow-hidden border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                      isSpotlight
                        ? 'bg-white text-[#0B0F1A] border-white shadow-2xl lg:-translate-y-2'
                        : 'bg-white/8 text-white border-white/15 hover:bg-white/12'
                    }`}
                  >
                    <div
                      className={`h-44 sm:h-48 flex items-center justify-center relative ${
                        isSpotlight
                          ? 'bg-gradient-to-b from-[#DDE4FA] to-[#F3F4F8]'
                          : 'bg-gradient-to-b from-[#162364] to-[#0B123A]'
                      }`}
                    >
                      <div
                        className={`w-20 h-20 rounded-full flex items-center justify-center font-display text-2xl font-bold ${
                          isSpotlight
                            ? 'bg-[#2B44E7] text-white shadow-lg'
                            : 'bg-white/12 text-white border border-white/20'
                        }`}
                      >
                        {person.initials}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="font-display text-lg font-bold">
                        {person.name}
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          isSpotlight ? 'text-[#5B617A]' : 'text-white/70'
                        }`}
                      >
                        {person.role}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={prevTeam}
                aria-label="Previous team leader"
                className="w-10 h-10 rounded-full border border-white/30 bg-white/8 hover:bg-white/18 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextTeam}
                aria-label="Next team leader"
                className="w-10 h-10 rounded-full bg-white text-[#0B0F1A] hover:bg-[#EEF1FA] flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 11 Production Facilities & 13 QC Instruments */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
            <div className="lg:col-span-7 rounded-[24px] bg-white/6 border border-white/12 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-white">
                  07 • Production Facilities (11 Units &amp; Booths)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRODUCTION_FACILITIES.map((fac) => (
                  <div
                    key={fac.no}
                    className="rounded-xl bg-white/6 border border-white/10 px-3.5 py-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-tech text-[11px] font-bold text-[#A3B4FF]">
                        {fac.no}
                      </span>
                      <span className="text-xs sm:text-[13px] font-medium text-white truncate">
                        {fac.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-white/50 shrink-0">
                      {fac.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[24px] bg-white text-[#0B0F1A] p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5">
                <Gauge className="w-5 h-5 text-[#2B44E7]" />
                <h3 className="font-display text-xl font-bold">
                  Quality &amp; Process Equipment
                </h3>
              </div>

              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                  Testing / Process Instruments
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUALITY_EQUIPMENT.testingProcess.map((eq) => (
                    <span
                      key={eq}
                      className="inline-flex items-center gap-1.5 bg-[#F3F4F8] px-3 py-1.5 rounded-full text-xs font-medium text-[#0B0F1A]"
                    >
                      <Wrench className="w-3 h-3 text-[#2B44E7]" />
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E4E6EF]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                  Additional Instruments
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUALITY_EQUIPMENT.additionalInstruments.map((eq) => (
                    <span
                      key={eq}
                      className="inline-flex items-center gap-1.5 bg-[#F3F4F8] px-3 py-1.5 rounded-full text-xs font-medium text-[#0B0F1A]"
                    >
                      <Check className="w-3 h-3 text-[#2B44E7]" />
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ISO 9001:2015 Certification & 20+ Clients */}
          <div id="quality" className="space-y-8 pt-4">
            <div className="rounded-[28px] bg-white/8 border border-white/15 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 bg-[#2B44E7]/30 border border-[#8EA4FF]/30 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#DDE4FA]">
                  <Award className="w-4 h-4 text-[#A3B4FF]" />
                  <span>08 • {ISO_CERTIFICATION.standard} Certified</span>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/60">
                    Certificate Number
                  </div>
                  <div className="font-mono-tech text-3xl sm:text-4xl font-bold text-white mt-1">
                    {ISO_CERTIFICATION.certificateNumber}
                  </div>
                  <div className="text-xs text-[#A3B4FF] mt-1">
                    Accreditation: {ISO_CERTIFICATION.accreditation}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="bg-white/6 rounded-xl p-3">
                    <div className="text-white/60">Initial Registration</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.initialRegistration}
                    </div>
                  </div>
                  <div className="bg-white/6 rounded-xl p-3">
                    <div className="text-white/60">Certificate Date</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.certificateDate}
                    </div>
                  </div>
                  <div className="bg-white/6 rounded-xl p-3">
                    <div className="text-white/60">Surveillance Audit</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.surveillanceAudit}
                    </div>
                  </div>
                  <div className="bg-white/6 rounded-xl p-3">
                    <div className="text-white/60">Recertification Due</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.recertificationDue}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-white/12 lg:pl-8">
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/60">
                    Certifying Body
                  </div>
                  <p className="text-sm text-white/85 mt-1">
                    {ISO_CERTIFICATION.certifyingBody}
                  </p>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/60">
                    Certified Address
                  </div>
                  <p className="text-sm text-white/85 mt-1 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#A3B4FF] shrink-0 mt-0.5" />
                    <span>{ISO_CERTIFICATION.certifiedAddress}</span>
                  </p>
                </div>
                <div className="bg-white/8 border border-white/12 rounded-2xl p-4">
                  <div className="text-xs uppercase tracking-widest text-[#A3B4FF] font-semibold">
                    Certified Scope
                  </div>
                  <p className="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed">
                    {ISO_CERTIFICATION.certifiedScope}
                  </p>
                </div>
              </div>
            </div>

            {/* 20+ Clients Marquee & Grid */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-white">
                  Companies We Have Worked With
                </h3>
                <span className="text-xs text-white/65">
                  20+ Aerospace, Defence &amp; Industrial Leaders ....and others.
                </span>
              </div>

              <div className="overflow-hidden border border-white/12 bg-white/5 py-3.5 rounded-2xl">
                <div className="animate-marquee flex items-center gap-6 px-4">
                  {[...CLIENTS, ...CLIENTS].map((client, idx) => (
                    <span
                      key={`${client}-${idx}`}
                      className="inline-flex items-center gap-3 text-sm font-semibold text-white whitespace-nowrap"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A3B4FF]" />
                      <span>{client}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {CLIENTS.map((client, idx) => (
                  <div
                    key={client}
                    className="rounded-xl bg-white/6 border border-white/10 px-4 py-3 flex items-center gap-3"
                  >
                    <span className="font-mono-tech text-[11px] text-[#A3B4FF]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-[13px] font-medium text-white/90 leading-snug">
                      {client}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* SECTION 06 • CONTACT & LOCATIONS (Seamless White Blend to Footer) */}
        {/* ================================================================= */}
        <div
          id="contact"
          className="mt-20 sm:mt-24 rounded-t-[28px] sm:rounded-t-[40px] bg-gradient-to-b from-[#F4F6FC] via-[#FAFBFD] to-[#FFFFFF] text-[#0B0F1A] pt-16 sm:pt-24 pb-16 sm:pb-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Side: Heading, 3 Peenya Units & Direct Contact */}
              <div className="lg:col-span-6 space-y-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2B44E7]">
                  09 • Contact &amp; Locations
                </div>
                <ScrollFillHeading
                  text="Three Units. One Capability. Submit Your Request"
                  highlightWords={['One', 'Capability.', 'Request']}
                  tone="light"
                  oneWay
                  as="h2"
                  className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.1]"
                />
                <p className="text-sm sm:text-[15px] text-[#5B617A] leading-relaxed max-w-lg">
                  Specialized surface finishing and coating solutions from our three integrated facilities in Peenya, Bengaluru.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {UNITS.map((u) => (
                    <div
                      key={u.unit}
                      className="rounded-2xl bg-white border border-[#E4E6EF] p-4 space-y-1.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono-tech font-bold text-[#2B44E7]">
                        <span>{u.unit}</span>
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="font-display text-xs font-bold text-[#0B0F1A]">
                        {u.entity}
                      </div>
                      <p className="text-[11px] text-[#5B617A] leading-snug">
                        {u.address}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {LOCATION_ADVANTAGES.map((adv) => (
                    <span
                      key={adv}
                      className="text-[11px] font-semibold bg-white border border-[#E4E6EF] text-[#0B0F1A] px-3 py-1 rounded-full"
                    >
                      {adv}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E4E6EF] space-y-2 text-xs text-[#3F4559]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                    {COMPANY_META.emails.map((email) => (
                      <a
                        key={email}
                        href={`mailto:${email}`}
                        className="inline-flex items-center gap-1.5 text-[#0B0F1A] hover:text-[#2B44E7]"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#2B44E7]" />
                        <span>{email}</span>
                      </a>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-[11.5px]">
                    {COMPANY_META.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-[#2B44E7]"
                      >
                        <Phone className="w-3 h-3 text-[#2B44E7]" />
                        <span>{phone}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Side: Clean White Request Card */}
              <div className="lg:col-span-6 lg:pl-6">
                <div className="rounded-[28px] bg-white text-[#0B0F1A] p-6 sm:p-8 shadow-[0_24px_60px_-24px_rgba(10,18,66,0.16)] border border-[#E4E6EF]">
                  {submitted ? (
                    <div className="py-12 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-[#EEF1FA] text-[#2B44E7] flex items-center justify-center mx-auto">
                        <Check className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-2xl font-bold">
                        Request Prepared
                      </h3>
                      <p className="text-sm text-[#5B617A] max-w-sm mx-auto">
                        Thank you, {formState.name || 'Partner'}. You can also write directly to{' '}
                        <a
                          href={`mailto:${COMPANY_META.emails[0]}`}
                          className="text-[#2B44E7] font-semibold underline"
                        >
                          {COMPANY_META.emails[0]}
                        </a>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="bg-[#0B0F1A] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
                      >
                        New Request
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-center text-[#0B0F1A]">
                        Let&apos;s build{' '}
                        <span className="text-[#2B44E7]">better surfaces</span> today
                      </h3>

                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, name: e.target.value }))
                        }
                        placeholder="Your name"
                        aria-label="Your name"
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3.5 text-sm text-[#0B0F1A] placeholder:text-[#7C8296] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      />

                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, email: e.target.value }))
                        }
                        placeholder="Your email"
                        aria-label="Your email"
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3.5 text-sm text-[#0B0F1A] placeholder:text-[#7C8296] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      />

                      <select
                        value={formState.service}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, service: e.target.value }))
                        }
                        aria-label="Select process capability"
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3.5 text-sm text-[#0B0F1A] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      >
                        <option>Fluoropolymer / PTFE Coating</option>
                        <option>PU / Epoxy / Liquid Spray Painting</option>
                        <option>Abrasive Blasting (Glass Bead / Grit / Shot)</option>
                        <option>Thermal Spray &amp; Metallization</option>
                        <option>Hydro Dipping / Specialized Coatings</option>
                      </select>

                      <textarea
                        rows={3}
                        value={formState.message}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, message: e.target.value }))
                        }
                        placeholder="Part substrate, coating spec, or volume"
                        aria-label="Specifications"
                        className="w-full rounded-2xl bg-[#ECEEF3] px-5 py-3 text-sm text-[#0B0F1A] placeholder:text-[#7C8296] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      />

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#0B0F1A] hover:bg-[#2B44E7] text-white text-sm font-semibold py-3.5 transition-colors cursor-pointer"
                      >
                        Leave a request
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
