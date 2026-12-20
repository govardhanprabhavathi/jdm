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

      {/* Bottom Atmospheric White-to-Cerulean-to-Obsidian Sweep + Monumental JDM | AEROSPACE */}
      <div className="relative w-full pt-36 sm:pt-60 pb-3 sm:pb-4 overflow-hidden select-none">
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background: `
              linear-gradient(180deg, #ffffff 0%, rgba(255, 255, 255, 0.94) 12%, rgba(255, 255, 255, 0) 38%),
              radial-gradient(62% 52% at 86% 14%, #ffffff 0%, rgba(255, 255, 255, 0.92) 42%, rgba(255, 255, 255, 0) 78%),
              radial-gradient(56% 58% at 14% 96%, #01040c 0%, #040d21 38%, rgba(8, 28, 66, 0.65) 66%, rgba(255, 255, 255, 0) 92%),
              radial-gradient(48% 58% at 88% 96%, #05183c 0%, #0f3d85 45%, rgba(62, 132, 212, 0.45) 76%, rgba(255, 255, 255, 0) 96%),
              radial-gradient(66% 54% at 12% 68%, rgba(92, 152, 222, 0.88) 0%, rgba(40, 102, 186, 0.72) 44%, rgba(255, 255, 255, 0) 86%),
              radial-gradient(62% 58% at 54% 84%, rgba(22, 74, 152, 0.92) 0%, rgba(65, 136, 214, 0.7) 48%, rgba(255, 255, 255, 0) 88%),
              linear-gradient(194deg, #ffffff 0%, #ffffff 34%, #cfe3f9 50%, #4d8fd9 67%, #0f3673 84%, #020612 100%)
            `,
          }}
        />

        {/* Monumental "JDM" + Vertical "AEROSPACE" Line Beside It */}
        <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-8 flex items-center justify-center">
          <div className="inline-flex items-center justify-center gap-2 sm:gap-5">
            <span className="font-display font-extrabold tracking-[-0.055em] leading-[0.78] text-white text-[clamp(6.8rem,28vw,20.5rem)]">
              JDM
            </span>
            <span
              className="font-display font-bold uppercase text-white tracking-[0.2em] sm:tracking-[0.23em] leading-none text-[clamp(0.7rem,2.4vw,1.85rem)] border-l border-white/40 pl-2 sm:pl-4 py-1"
              style={{ writingMode: 'vertical-rl' }}
            >
              Aerospace
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
