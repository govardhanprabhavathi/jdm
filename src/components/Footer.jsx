import { useState } from 'react';
import { FOOTER_COLUMNS } from '../data/jdmContent';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative bg-white overflow-hidden pt-16 sm:pt-24 border-t border-[#E4E6EF]">
      {/* Top White Editorial Section — Exact Altura Reference Layout */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pb-16 sm:pb-24">
        <div className="flex flex-col lg:flex-row justify-between gap-12 lg:gap-16">
          {/* Left Brand + Subscribe Form */}
          <div className="max-w-[320px] space-y-4">
            <a
              href="#home"
              className="inline-flex items-center gap-2.5 group"
              aria-label="JDM Aerospace Home"
            >
              <div className="w-8 h-8 rounded-md bg-white border border-[#E4E6EF] p-1 flex items-center justify-center shadow-2xs">
                <img
                  src="/images/jdmlogo.png"
                  alt="JDM Aerospace Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display text-[15px] font-bold tracking-tight text-[#0B0F1A]">
                JDM Aerospace
              </span>
            </a>

            <p className="text-[13.5px] leading-[1.55] text-[#5B617A]">
              Advanced surface finishing &amp; protective coating solutions engineered for precision.
            </p>

            {subscribed ? (
              <div className="pt-1 text-[13px] font-medium text-[#2B44E7]">
                Subscribed — thank you for connecting with JDM Aerospace.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="pt-2 flex items-stretch w-full max-w-[310px]"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Work email address"
                  className="min-w-0 flex-1 bg-white border border-[#E4E6EF] border-r-0 px-3.5 py-2.5 text-[13px] text-[#0B0F1A] placeholder:text-[#8E94AB] focus:outline-none focus:border-[#2B44E7] rounded-l-[2px]"
                />
                <button
                  type="submit"
                  className="bg-[#0B0F1A] hover:bg-[#18289A] text-white text-[13px] font-medium px-5 py-2.5 transition-colors shrink-0 cursor-pointer rounded-r-[2px]"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {/* Right 4 Link Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12 lg:gap-14">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3">
                <h3 className="text-[12.5px] font-medium text-[#8E94AB]">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[13px] font-medium text-[#0B0F1A] hover:text-[#2B44E7] transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Continuous Sweeping Atmospheric Wave + Left-Aligned Flush JDM Lockup */}
      <div className="relative w-full pt-44 sm:pt-68 pb-0 overflow-hidden select-none bg-white">
        {/* Continuous multi-curve blurred SVG wave — zero breaks, zero pinched lobes */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1440 460"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="footerDeepWaveGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#01040c" />
              <stop offset="48%" stopColor="#06193d" />
              <stop offset="100%" stopColor="#0b2f6b" />
            </linearGradient>
            <linearGradient id="footerTopFadeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="22%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="footerWaveBlur" x="-25%" y="-40%" width="150%" height="180%">
              <feGaussianBlur stdDeviation="44" />
            </filter>
          </defs>

          <rect width="1440" height="460" fill="#ffffff" />

          <g filter="url(#footerWaveBlur)">
            {/* Smooth continuous cerulean horizon arc: high on left, sloping smoothly lower on right */}
            <path
              d="M -220 75 C 320 105, 860 198, 1660 258 L 1660 620 L -220 620 Z"
              fill="#6ba8e6"
            />
            {/* Continuous royal-cobalt mid band */}
            <path
              d="M -220 128 C 320 162, 860 242, 1660 294 L 1660 620 L -220 620 Z"
              fill="#1f5eb3"
            />
            {/* Continuous deep obsidian-to-navy bottom band */}
            <path
              d="M -220 202 C 300 246, 820 332, 1660 374 L 1660 620 L -220 620 Z"
              fill="url(#footerDeepWaveGrad)"
            />
          </g>

          {/* Soft top veil guaranteeing zero cutoff line against upper white footer */}
          <rect width="1440" height="460" fill="url(#footerTopFadeGrad)" />
        </svg>

        {/* Left-Edge-Spaced Monumental "JDM" + Horizontal "Aerospace Special Process™" Top-Aligned */}
        <div className="relative z-10 w-full pl-11 pr-5 sm:px-10 lg:px-14 flex items-start justify-start">
          <div className="inline-flex items-start gap-2.5 sm:gap-5 translate-y-[0.06em]">
            <span className="font-display font-extrabold tracking-[-0.055em] leading-[0.72] text-white text-[clamp(4.8rem,20vw,16.5rem)]">
              JDM
            </span>
            <div className="flex flex-col leading-[1.06] pt-[1px] sm:pt-[4px] lg:pt-[6px]">
              <span className="font-display font-bold tracking-[-0.025em] text-white text-[clamp(1.05rem,3.6vw,2.75rem)]">
                Aerospace
              </span>
              <span className="font-display font-semibold uppercase tracking-[0.18em] text-white/90 text-[clamp(0.55rem,1.35vw,1.02rem)] mt-1 sm:mt-1.5">
                Special Process™
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
