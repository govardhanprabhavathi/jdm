import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/jdmContent';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Frosted glass blur backdrop behind the header (separate z-[49] layer so mix-blend-difference stays intact) */}
      <div
        className="fixed top-0 inset-x-0 z-[49] h-16 sm:h-[74px] pointer-events-none bg-white/[0.04] backdrop-blur-xl backdrop-saturate-150 border-b border-slate-400/15 shadow-[0_4px_24px_rgba(5,8,23,0.06)]"
        aria-hidden="true"
      />

      {/* Negative-blend transparent header for all text & buttons */}
      <header className="fixed top-0 inset-x-0 z-50 mix-blend-difference bg-transparent pointer-events-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          <a
            href="#home"
            className="pointer-events-auto flex items-center gap-2.5 sm:gap-3 shrink-0"
            aria-label="JDM Aerospace Special Process Home"
          >
            {/* Transparent spacer matching exact dimensions of original-color logo icon overlay */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" aria-hidden="true" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-bold tracking-tight text-white">
                JDM Aerospace
              </span>
              <span className="text-[9.5px] font-medium tracking-[0.16em] uppercase mt-0.5 text-white/85">
                Special Process™
              </span>
            </div>
          </a>

          {/* Clean uppercase micro-nav */}
          <nav className="pointer-events-auto hidden lg:flex items-center gap-7" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-white/90 hover:text-white transition-opacity hover:opacity-75"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="pointer-events-auto flex items-center gap-2.5">
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center justify-center text-[12.5px] font-semibold px-5 py-2.5 rounded-full bg-white text-[#0B0F1A] hover:opacity-85 transition-opacity"
            >
              Request Quote
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2.5 rounded-full border border-white/60 text-white transition-opacity hover:opacity-75 cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Normal-blend overlay holding ONLY the JDM logo icon so its brand colors stay intact */}
      <div className="fixed top-0 inset-x-0 z-[51] pointer-events-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center">
          <a
            href="#home"
            className="pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#E4E6EF] p-1 flex items-center justify-center shadow-xs"
            aria-label="JDM Aerospace Logo"
          >
            <img
              src="/images/jdmlogo.png"
              alt="JDM Aerospace Logo"
              className="w-full h-full object-contain"
            />
          </a>
        </div>
      </div>

      {/* Normal-blend mobile dropdown drawer */}
      {mobileOpen && (
        <div className="fixed top-16 sm:top-[74px] inset-x-0 z-50 lg:hidden bg-white/95 backdrop-blur-xl border-b border-[#E4E6EF] px-5 py-5 space-y-1.5 shadow-xl">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm font-semibold text-[#0B0F1A] hover:bg-[#F3F4F8]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="mt-3 inline-flex w-full items-center justify-center bg-[#0B0F1A] text-white text-sm font-semibold px-5 py-3 rounded-full"
          >
            Request Quote
          </a>
        </div>
      )}
    </>
  );
}
