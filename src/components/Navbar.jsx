import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/jdmContent';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/92 backdrop-blur-xl border-b border-[#E4E6EF] shadow-[0_8px_32px_-16px_rgba(10,18,66,0.12)]'
          : 'bg-transparent border-b border-white/10 backdrop-blur-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
        <a
          href="#home"
          className="flex items-center gap-2.5 sm:gap-3 shrink-0"
          aria-label="JDM Aerospace Special Process Home"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#E4E6EF] p-1 flex items-center justify-center shadow-xs">
            <img
              src="/images/jdmlogo.png"
              alt="JDM Aerospace Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span
              className={`font-display text-[15px] font-bold tracking-tight transition-colors ${
                scrolled ? 'text-[#0B0F1A]' : 'text-white'
              }`}
            >
              JDM Aerospace
            </span>
            <span
              className={`text-[9.5px] font-medium tracking-[0.16em] uppercase mt-0.5 transition-colors ${
                scrolled ? 'text-[#7C8296]' : 'text-white/70'
              }`}
            >
              Special Process™
            </span>
          </div>
        </a>

        {/* Clean uppercase micro-nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-[11.5px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                scrolled
                  ? 'text-[#7C8296] hover:text-[#0B0F1A]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            className={`hidden sm:inline-flex items-center justify-center text-[12.5px] font-semibold px-5 py-2.5 rounded-full transition-all ${
              scrolled
                ? 'bg-[#0B0F1A] hover:bg-[#2B44E7] text-white'
                : 'bg-white hover:bg-[#EEF1FA] text-[#0B0F1A]'
            }`}
          >
            Request Quote
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden p-2.5 rounded-full border transition-colors ${
              scrolled
                ? 'border-[#E4E6EF] text-[#0B0F1A] bg-white'
                : 'border-white/25 text-white bg-white/10'
            }`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E4E6EF] px-5 py-5 space-y-1.5 shadow-xl">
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
    </header>
  );
}
