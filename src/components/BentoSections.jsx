import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Building2,
  Check,
  Flame,
  Gauge,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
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
  WHAT_WE_DO,
  WORKFLOW_STEPS,
} from '../data/jdmContent';
import { ScrollFillHeading } from './ScrollFillHeading';

const COATING_CATEGORIES = [
  'All',
  'Fluoropolymer',
  'Chemical Barrier',
  'High-Temp',
  'Thick-Film',
  'Pharma & Food',
  'Dip Coating',
];

const FACILITY_CATEGORY_ACCENTS = {
  Thermal: 'bg-[#2B44E7]/25 text-[#B8C6FF] border-[#5E78FF]/40',
  QC: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Metallization: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
};

export function BentoSections() {
  const [activeTeamIdx, setActiveTeamIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    service: 'Fluoropolymer / PTFE Coating',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const buildWhatsAppUrl = () => {
    const lines = [
      'Hello JDM Aerospace Special Process Team,',
      '',
      `Name: ${formState.name.trim()}`,
      `Email: ${formState.email.trim()}`,
      `Process / Service: ${formState.service}`,
      `Details / Query: ${formState.message.trim() || 'Requesting callback / quote'}`,
    ];
    return `https://wa.me/${COMPANY_META.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const url = buildWhatsAppUrl();
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  const filteredCoatings =
    selectedCategory === 'All'
      ? SPECIAL_COATINGS
      : SPECIAL_COATINGS.filter((c) => c.category === selectedCategory);

  return (
    <>
      {/* ================================================================= */}
      {/* SECTION 04 • COBALT LIQUID SPRAY & SPECIAL COATINGS BENTO         */}
      {/* ================================================================= */}
      <section
        id="services-carousel"
        className="relative ref-services-gradient text-white py-14 sm:py-24 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-14">
          {/* Header Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-end">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                04 • Spray Painting &amp; Liquid Systems
              </div>
              <ScrollFillHeading
                text="Unleashing The Peak Performance Of Your Components"
                highlightWords={['Peak', 'Performance']}
                tone="dark"
                as="h2"
                className="text-2xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12]"
              />
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col lg:items-end justify-between gap-3">
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md lg:text-right">
                Precision HVLP spray painting, Polyurethane, Epoxy resin, and automotive finishing inside controlled dust-free booths.
              </p>
              <a
                href="#contact"
                className="self-start lg:self-end inline-flex items-center gap-2 bg-white text-[#0B0F1A] hover:bg-[#EEF1FA] text-xs font-semibold px-5 py-2.5 rounded-full transition-colors shadow-md"
              >
                <span>Request Coating Spec</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#2B44E7]" />
              </a>
            </div>
          </div>

          {/* 4 Spray Services Asymmetric Bento Grid (replaces cut-off carousel) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">
            {WHAT_WE_DO.services.map((service, idx) => {
              const isPrimary = idx === 0;
              const isSecond = idx === 1;
              const colClass = isPrimary
                ? 'sm:col-span-2 lg:col-span-7 bg-white text-[#0B0F1A] shadow-2xl'
                : isSecond
                  ? 'sm:col-span-1 lg:col-span-5 bg-white/14 border border-white/25 backdrop-blur-md text-white'
                  : 'sm:col-span-1 lg:col-span-6 bg-white/10 border border-white/20 backdrop-blur-md text-white';

              return (
                <div
                  key={service.name}
                  className={`${colClass} rounded-[22px] sm:rounded-[26px] p-5 sm:p-7 flex flex-col justify-between gap-4`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`font-mono-tech text-[10.5px] font-bold px-2.5 py-1 rounded-full ${
                        isPrimary
                          ? 'bg-[#EEF1FA] text-[#2B44E7]'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      0{idx + 1} / 04
                    </span>
                    {isPrimary && (
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                        Primary Booth Process
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-lg sm:text-2xl font-bold leading-snug">
                      {service.name}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isPrimary ? 'text-[#5B617A]' : 'text-white/80'
                      }`}
                    >
                      {service.description}
                    </p>
                  </div>

                  {isPrimary && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {['PU Coating', 'Epoxy Resin', 'Enamel', 'Automobile'].map(
                        (tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-semibold bg-[#F4F6FB] border border-[#E4E6EF] text-[#0B0F1A] px-3 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 05 • Special Coating Catalog Bento Card */}
          <div
            id="coatings"
            className="rounded-[24px] sm:rounded-[30px] bg-white text-[#0B0F1A] p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8 shadow-2xl"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2B44E7]">
                  05 • Special Process Coating Catalog
                </div>
                <ScrollFillHeading
                  text="High-Performance Coatings for Demanding Applications."
                  highlightWords={['High-Performance', 'Coatings']}
                  tone="light"
                  oneWay
                  as="h3"
                  className="text-xl sm:text-3xl font-bold"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-0.5 sm:pb-0 sm:flex-wrap">
                {COATING_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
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

            {/* 2-Col Mobile / 3-Col Desktop Coating Bento Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
              {filteredCoatings.map((item) => (
                <div
                  key={item.type}
                  className="ref-card p-3.5 sm:p-5 flex flex-col justify-between gap-3 bg-[#FAFBFD]"
                >
                  <span className="self-start text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#2B44E7] bg-[#EEF1FA] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">
                    {item.category}
                  </span>
                  <div>
                    <h4 className="font-display text-sm sm:text-lg font-bold text-[#0B0F1A]">
                      {item.type}
                    </h4>
                    <p className="text-[11px] sm:text-[13px] text-[#5B617A] leading-snug sm:leading-relaxed mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* ISO Certified Scope Banner */}
            <div className="rounded-2xl bg-[#080E2B] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#8EA4FF]">
                  Additional Certified Scope (ISO 9001:2015)
                </div>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {ADDITIONAL_ISO_SCOPE}
                </p>
              </div>
              <ShieldCheck className="w-6 h-6 text-[#8EA4FF] shrink-0 hidden sm:block" />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 05 • BLASTING, METALLIZATION & 5-STEP WORKFLOW BENTO      */}
      {/* ================================================================= */}
      <section
        id="blasting"
        className="relative bg-[#F4F6FC] text-[#0B0F1A] py-14 sm:py-20 border-y border-[#E4E6EF]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2B44E7]">
                06 • Surface Preparation &amp; Execution
              </div>
              <ScrollFillHeading
                text="Blasting, Thermal Metallization & 5-Step Traceability."
                highlightWords={['Blasting,', 'Metallization', 'Traceability.']}
                tone="light"
                oneWay
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold mt-1"
              />
            </div>
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#5B617A]">
              Step 01 → Step 05
            </span>
          </div>

          {/* Dual Asymmetric Photo-Bento Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-6 rounded-[24px] bg-white border border-[#E4E6EF] overflow-hidden shadow-xs flex flex-col justify-between">
              <div className="relative h-44 sm:h-52 overflow-hidden">
                <img
                  src="/images/hero-turbine.jpg"
                  alt="Precision aerospace hardware prepared for abrasive blasting"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050817]/90 via-[#050817]/30 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#A3B4FF]">
                      Surface Conditioning
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold">
                      Abrasive Blasting Capabilities
                    </h3>
                  </div>
                  <Sparkles className="w-5 h-5 text-[#A3B4FF] shrink-0" />
                </div>
              </div>
              <div className="p-4 sm:p-6 space-y-3.5">
                <p className="text-xs sm:text-sm text-[#5B617A] leading-relaxed">
                  {BLASTING_AND_METALLIZATION.blastingIntro}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {BLASTING_AND_METALLIZATION.blastingTypes.map((type) => (
                    <div
                      key={type}
                      className="flex items-center gap-2 bg-[#F4F6FB] border border-[#E4E6EF] px-3 py-2.5 rounded-xl text-[11px] sm:text-xs font-semibold text-[#0B0F1A]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#2B44E7] shrink-0" />
                      <span>{type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[24px] bg-white border border-[#E4E6EF] overflow-hidden shadow-xs flex flex-col justify-between">
              <div className="relative h-44 sm:h-52 overflow-hidden">
                <img
                  src="/images/thermal-spray.jpg"
                  alt="Thermal spray metallization application"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050817]/90 via-[#050817]/30 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#A3B4FF]">
                      Thermal Barrier &amp; Build-Up
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold">
                      Thermal Spray &amp; Metallization
                    </h3>
                  </div>
                  <Flame className="w-5 h-5 text-[#A3B4FF] shrink-0" />
                </div>
              </div>
              <div className="p-4 sm:p-6 space-y-3.5">
                <p className="text-xs sm:text-sm text-[#5B617A] leading-relaxed">
                  {BLASTING_AND_METALLIZATION.metallizationIntro}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {BLASTING_AND_METALLIZATION.metallizationTypes.map((metal) => (
                    <div
                      key={metal}
                      className="flex items-center justify-between gap-2 bg-[#F4F6FB] border border-[#E4E6EF] px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-[#0B0F1A]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Flame className="w-4 h-4 text-[#2B44E7] shrink-0" />
                        <span>{metal}</span>
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#2B44E7] bg-[#EEF1FA] px-2.5 py-1 rounded-full">
                        Thermal Spray Process
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 5-Step Workflow Bento Grid (2-col mobile with full-width Step 05, 5-col desktop) */}
          <div id="workflow" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B0F1A]">
                5-Step Controlled Workflow
              </h3>
              <span className="font-mono-tech text-[11px] text-[#5B617A]">
                End-to-End QC
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {WORKFLOW_STEPS.map((step, i) => {
                const isFinal = i === 4;
                return (
                  <div
                    key={step.step}
                    className={`${
                      isFinal ? 'col-span-2 lg:col-span-1' : 'col-span-1'
                    } rounded-[20px] p-4 sm:p-5 border flex flex-col justify-between gap-3 ${
                      isFinal
                        ? 'bg-[#080E2B] border-[#080E2B] text-white shadow-lg'
                        : 'bg-white border-[#E4E6EF] text-[#0B0F1A]'
                    }`}
                  >
                    <span
                      className={`self-start font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isFinal
                          ? 'bg-[#2B44E7] text-white'
                          : 'bg-[#EEF1FA] text-[#2B44E7]'
                      }`}
                    >
                      STEP {step.step}
                    </span>
                    <div>
                      <div className="font-display text-sm sm:text-[15px] font-bold">
                        {step.stage}
                      </div>
                      <p
                        className={`text-[11px] sm:text-xs mt-1.5 leading-relaxed ${
                          isFinal ? 'text-white/80' : 'text-[#5B617A]'
                        }`}
                      >
                        {step.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 06 • FACILITIES, QC, TEAM, ISO 9001 & CLIENTS BENTO       */}
      {/* ================================================================= */}
      <section
        id="facilities"
        className="relative bg-[#060B28] text-white pt-14 sm:pt-24 pb-0"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12 sm:space-y-16">
          {/* Leadership 2x2 Mobile / 4-col Desktop Bento */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8EA4FF]">
                  Leadership &amp; Engineering Team
                </div>
                <p className="text-xs sm:text-sm text-white/70">
                  Experienced plant leadership driving repeatability across all four Peenya units.
                </p>
              </div>
              <div className="lg:col-span-7">
                <ScrollFillHeading
                  text="Experts Who Don't Follow Standards — They Exceed Them"
                  highlightWords={['Exceed']}
                  tone="dark"
                  oneWay
                  as="h2"
                  className="text-2xl sm:text-3xl lg:text-[40px] font-bold leading-[1.12]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {ABOUT_CONTENT.leadership.map((person, idx) => {
                const isSpotlight = idx === activeTeamIdx;
                return (
                  <button
                    key={person.name}
                    type="button"
                    onClick={() => setActiveTeamIdx(idx)}
                    className={`text-left rounded-[20px] sm:rounded-[24px] p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer ${
                      isSpotlight
                        ? 'bg-white text-[#0B0F1A] border-white shadow-2xl'
                        : 'bg-white/7 text-white border-white/12 hover:bg-white/12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-display text-sm sm:text-base font-bold ${
                          isSpotlight
                            ? 'bg-[#2B44E7] text-white'
                            : 'bg-white/12 text-white border border-white/15'
                        }`}
                      >
                        {person.initials}
                      </div>
                      <span
                        className={`font-mono-tech text-[10px] px-2 py-0.5 rounded-full ${
                          isSpotlight
                            ? 'bg-[#EEF1FA] text-[#2B44E7]'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>
                    <div>
                      <div className="font-display text-sm sm:text-base font-bold leading-snug">
                        {person.name}
                      </div>
                      <div
                        className={`text-[11px] sm:text-xs mt-1 ${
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
          </div>

          {/* Facilities (11 Units/Booths) & QC Equipment (13 Instruments) Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            <div className="lg:col-span-7 rounded-[20px] sm:rounded-[24px] bg-white/[0.06] border border-white/12 p-3.5 sm:p-7 space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#8EA4FF]">
                    07 • Infrastructure
                  </div>
                  <h3 className="font-display text-base sm:text-xl font-bold text-white">
                    Production Facilities (11 Units &amp; Booths)
                  </h3>
                </div>
                <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] bg-[#2B44E7]/30 border border-[#8EA4FF]/30 text-[#DDE4FA] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">
                  5 Ton Crane • 600°C Ovens
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
                {PRODUCTION_FACILITIES.map((fac, idx) => {
                  const badgeTone =
                    FACILITY_CATEGORY_ACCENTS[fac.category] ||
                    'bg-white/10 text-white/70 border-white/15';
                  const isWideMobile = idx === 8;
                  return (
                    <div
                      key={fac.no}
                      className={`${
                        isWideMobile
                          ? 'col-span-2 sm:col-span-1 max-sm:flex-row max-sm:items-center max-sm:justify-between'
                          : ''
                      } rounded-lg sm:rounded-xl bg-white/[0.06] border border-white/10 p-2 sm:p-3 flex flex-col justify-between gap-1 sm:gap-2`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono-tech text-[9.5px] sm:text-[10px] font-bold text-[#8EA4FF]">
                          {fac.no}
                        </span>
                        <span
                          className={`text-[8.5px] sm:text-[9.5px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full border ${badgeTone}`}
                        >
                          {fac.category}
                        </span>
                      </div>
                      <div className="text-[11px] sm:text-xs font-semibold text-white leading-tight sm:leading-snug">
                        {fac.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-[24px] bg-white text-[#0B0F1A] p-4 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Gauge className="w-5 h-5 text-[#2B44E7]" />
                  <h3 className="font-display text-lg sm:text-xl font-bold">
                    Quality &amp; QC Instruments
                  </h3>
                </div>
                <span className="font-mono-tech text-[10.5px] font-bold bg-[#EEF1FA] text-[#2B44E7] px-2.5 py-1 rounded-full">
                  13 Calibrated
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                  Testing / Process Instruments
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUALITY_EQUIPMENT.testingProcess.map((eq) => (
                    <div
                      key={eq}
                      className="flex items-center gap-1.5 bg-[#F4F6FB] border border-[#E4E6EF] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-medium text-[#0B0F1A]"
                    >
                      <Wrench className="w-3 h-3 text-[#2B44E7] shrink-0" />
                      <span className="truncate">{eq}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#E4E6EF]">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#2B44E7]">
                  Additional Metrology &amp; Standards
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUALITY_EQUIPMENT.additionalInstruments.map((eq) => (
                    <div
                      key={eq}
                      className="flex items-center gap-1.5 bg-[#F4F6FB] border border-[#E4E6EF] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-medium text-[#0B0F1A]"
                    >
                      <Check className="w-3 h-3 text-[#2B44E7] shrink-0" />
                      <span className="leading-tight">{eq}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ISO 9001:2015 Certification Bento + 20+ Clients Grid */}
          <div id="quality" className="space-y-8 sm:space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Cert Card + 2x2 Date Grid */}
              <div className="lg:col-span-5 rounded-[24px] bg-gradient-to-br from-[#162364] to-[#0B123A] border border-white/15 p-5 sm:p-7 space-y-4">
                <div className="inline-flex items-center gap-2 bg-white/12 border border-white/20 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#DDE4FA]">
                  <Award className="w-3.5 h-3.5 text-[#A3B4FF]" />
                  <span>08 • {ISO_CERTIFICATION.standard} Certified</span>
                </div>
                <div>
                  <div className="text-[10.5px] uppercase tracking-widest text-white/60">
                    Certificate Number
                  </div>
                  <div className="font-mono-tech text-3xl sm:text-4xl font-bold text-white mt-0.5">
                    {ISO_CERTIFICATION.certificateNumber}
                  </div>
                  <div className="text-xs text-[#A3B4FF] mt-1">
                    Accreditation: {ISO_CERTIFICATION.accreditation}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white/8 border border-white/10 rounded-xl p-3">
                    <div className="text-[10.5px] text-white/60">Initial Reg.</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.initialRegistration}
                    </div>
                  </div>
                  <div className="bg-white/8 border border-white/10 rounded-xl p-3">
                    <div className="text-[10.5px] text-white/60">Issue Date</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.certificateDate}
                    </div>
                  </div>
                  <div className="bg-white/8 border border-white/10 rounded-xl p-3">
                    <div className="text-[10.5px] text-white/60">Surveillance</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.surveillanceAudit}
                    </div>
                  </div>
                  <div className="bg-white/8 border border-white/10 rounded-xl p-3">
                    <div className="text-[10.5px] text-white/60">Valid Until</div>
                    <div className="font-semibold mt-0.5">
                      {ISO_CERTIFICATION.recertificationDue}
                    </div>
                  </div>
                </div>
              </div>

              {/* Body, Address & Scope Bento Tiles */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-[22px] bg-white/[0.06] border border-white/12 p-5 space-y-1.5">
                  <div className="text-[10.5px] uppercase tracking-widest text-[#8EA4FF] font-semibold">
                    Certifying Body
                  </div>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {ISO_CERTIFICATION.certifyingBody}
                  </p>
                </div>
                <div className="rounded-[22px] bg-white/[0.06] border border-white/12 p-5 space-y-1.5">
                  <div className="text-[10.5px] uppercase tracking-widest text-[#8EA4FF] font-semibold">
                    Certified Facility Address
                  </div>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#A3B4FF] shrink-0 mt-0.5" />
                    <span>{ISO_CERTIFICATION.certifiedAddress}</span>
                  </p>
                </div>
                <div className="sm:col-span-2 rounded-[22px] bg-white/[0.08] border border-white/15 p-5 space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="text-[10.5px] uppercase tracking-widest text-[#A3B4FF] font-semibold">
                      Certified Quality Scope
                    </div>
                    <p className="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed">
                      {ISO_CERTIFICATION.certifiedScope}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ISO_CERTIFICATION.pillars.map((pillar) => (
                      <span
                        key={pillar}
                        className="text-[10.5px] font-semibold bg-white/12 border border-white/15 text-white px-2.5 py-1 rounded-full"
                      >
                        {pillar}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Clients Header (full-bleed white rolling strip moved outside container below) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                Trusted By Aerospace &amp; Industrial Leaders
              </h3>
              <span className="text-xs text-white/65">
                20+ OEMs &amp; Tier-1 Partners
              </span>
            </div>
          </div>
        </div>

        {/* Full-Bleed Edge-to-Edge White Companies Rolling Container (No Duplicate List Below) */}
        <div className="mt-5 w-full bg-white text-[#0B0F1A] py-2 sm:py-2.5 border-y border-[#E4E6EF] overflow-hidden">
          <div className="animate-marquee flex items-center gap-7 sm:gap-10 px-4">
            {[...CLIENTS, ...CLIENTS].map((client, idx) => (
              <span
                key={`${client}-${idx}`}
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-display font-semibold text-[#0B0F1A] whitespace-nowrap leading-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#2B44E7] shrink-0" />
                <span>{client}</span>
              </span>
            ))}
          </div>
        </div>

        {/* ================================================================= */}
        {/* SECTION 07 • CONTACT & 4 PEENYA UNITS (Light Blend to Footer)     */}
        {/* ================================================================= */}
        <div
          id="contact"
          className="mt-14 sm:mt-20 rounded-t-[28px] sm:rounded-t-[40px] bg-gradient-to-b from-[#F4F6FC] via-[#FAFBFD] to-[#FFFFFF] text-[#0B0F1A] pt-14 sm:pt-20 pb-14 sm:pb-18"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
              {/* Left Side: Heading, 4 Units Bento & Direct Contact */}
              <div className="lg:col-span-6 space-y-5 sm:space-y-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2B44E7]">
                  09 • Contact &amp; Locations
                </div>
                <ScrollFillHeading
                  text="Four Units. One Capability. Submit Your Request"
                  highlightWords={['One', 'Capability.', 'Request']}
                  tone="light"
                  oneWay
                  as="h2"
                  className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.1]"
                />
                <p className="text-xs sm:text-[15px] text-[#5B617A] leading-relaxed max-w-lg">
                  Integrated surface preparation, coating, and thermal curing from four Peenya Industrial Area facilities.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {UNITS.map((u, idx) => (
                    <div
                      key={u.unit}
                      className={`rounded-2xl p-4 space-y-1.5 border ${
                        idx === 0
                          ? 'bg-[#080E2B] border-[#080E2B] text-white'
                          : 'bg-white border-[#E4E6EF] text-[#0B0F1A] shadow-2xs'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between text-[10.5px] font-mono-tech font-bold ${
                          idx === 0 ? 'text-[#8EA4FF]' : 'text-[#2B44E7]'
                        }`}
                      >
                        <span>{u.unit}</span>
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="font-display text-xs font-bold">
                        {u.entity}
                      </div>
                      <p
                        className={`text-[11px] leading-snug ${
                          idx === 0 ? 'text-white/75' : 'text-[#5B617A]'
                        }`}
                      >
                        {u.address}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {LOCATION_ADVANTAGES.map((adv) => (
                    <span
                      key={adv}
                      className="text-[10.5px] sm:text-[11px] font-semibold bg-white border border-[#E4E6EF] text-[#0B0F1A] px-3 py-1.5 rounded-xl sm:rounded-full text-center"
                    >
                      {adv}
                    </span>
                  ))}
                </div>

                <div className="rounded-2xl bg-white border border-[#E4E6EF] p-4 space-y-2.5 text-xs text-[#3F4559]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium">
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
                  <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono-tech text-[11px]">
                    {COMPANY_META.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-[#2B44E7]"
                      >
                        <Phone className="w-3 h-3 text-[#2B44E7] shrink-0" />
                        <span>{phone}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Side: Clean White Request Card */}
              <div className="lg:col-span-6 lg:pl-6">
                <div className="rounded-[24px] sm:rounded-[28px] bg-white text-[#0B0F1A] p-5 sm:p-8 shadow-[0_24px_60px_-24px_rgba(10,18,66,0.16)] border border-[#E4E6EF]">
                  {submitted ? (
                    <div className="py-12 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-[#EEF1FA] text-[#2B44E7] flex items-center justify-center mx-auto">
                        <Check className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-2xl font-bold">
                        Redirecting to WhatsApp
                      </h3>
                      <p className="text-sm text-[#5B617A] max-w-sm mx-auto">
                        Thank you, {formState.name || 'Partner'}. Your inquiry details for{' '}
                        <span className="font-semibold text-[#0B0F1A]">{formState.service}</span>{' '}
                        are ready to send on WhatsApp (+91 90367 27251).
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                        <a
                          href={buildWhatsAppUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1FB858] text-[#051B0D] text-xs font-bold px-6 py-2.5 rounded-full transition-colors"
                        >
                          <span>Open WhatsApp Chat</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmitted(false)}
                          className="bg-[#0B0F1A] text-white text-xs font-semibold px-6 py-2.5 rounded-full cursor-pointer"
                        >
                          Edit Request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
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
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3 text-sm text-[#0B0F1A] placeholder:text-[#7C8296] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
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
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3 text-sm text-[#0B0F1A] placeholder:text-[#7C8296] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      />

                      <select
                        value={formState.service}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, service: e.target.value }))
                        }
                        aria-label="Select process capability"
                        className="w-full rounded-full bg-[#ECEEF3] px-5 py-3 text-sm text-[#0B0F1A] focus:outline-none focus:ring-2 focus:ring-[#2B44E7]/40"
                      >
                        <option>Fluoropolymer / PTFE Coating</option>
                        <option>PU / Epoxy / Liquid Spray Painting</option>
                        <option>Abrasive Blasting (Glass Bead / Grit / Shot)</option>
                        <option>Thermal Spray &amp; Zinc Metallization</option>
                        <option>Custom Coating / General Inquiry</option>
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
                        Send via WhatsApp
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
