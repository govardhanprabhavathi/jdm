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

      {/* Bottom Atmospheric Blue-to-Navy Horizon + Monumental White Wordmark */}
      <div className="relative w-full pt-28 sm:pt-48 overflow-hidden select-none">
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background: `
              radial-gradient(62% 84% at 14% 105%, #020817 0%, #071930 42%, rgba(11, 37, 69, 0.72) 65%, rgba(255, 255, 255, 0) 92%),
              radial-gradient(58% 92% at 54% 98%, #1d70b8 0%, #009fe3 36%, rgba(125, 211, 252, 0.48) 64%, rgba(255, 255, 255, 0) 90%),
              radial-gradient(54% 82% at 88% 105%, #03152c 0%, #0b2545 45%, rgba(0, 159, 227, 0.36) 68%, rgba(255, 255, 255, 0) 92%)
            `,
          }}
        />

        {/* Single-line Monumental White Wordmark */}
        <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-8 flex flex-col items-center">
          <div className="w-full text-center whitespace-nowrap font-display font-extrabold tracking-[-0.045em] leading-[0.82] text-white text-[clamp(2.1rem,10.5vw,9.1rem)] translate-y-[0.12em]">
            JDM Aerospace
          </div>
        </div>
      </div>
    </footer>
  );
}
