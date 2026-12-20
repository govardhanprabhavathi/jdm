import { useEffect, useRef, useState } from 'react';

// 11 rows (0..9 + 0) allow seamless wrap from 9.x -> 0.0 without reversing
const WHEEL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const CELL_EM = 1.08;

function smoothstep(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function carryFraction(frac, windowSize = 0.28) {
  const start = 1 - windowSize;
  if (frac <= start) return 0;
  return smoothstep((frac - start) / windowSize);
}

/**
 * 3-second continuous mechanical odometer preloader:
 * - Black canvas with dark-to-electric-blue bottom gradient fade
 * - Centered pure-white JDM logo cutout (zero extra text)
 * - Bottom-left 60fps continuous rolling digits (01 -> 100 over 3s) growing smoothly in size
 */
export function Preloader() {
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);

  const scaleWrapRef = useRef(null);
  const hundredsSlotRef = useRef(null);
  const hundredsTrackRef = useRef(null);
  const tensTrackRef = useRef(null);
  const onesTrackRef = useRef(null);

  useEffect(() => {
    // 1.95s roll (01 -> 100) + 50ms settle + 1.0s slow black dissolve = 3.0s total launch
    const rollDurationMs = 1950;
    const holdAtFullMs = 50;
    const fadeDurationMs = 1000;

    // Gentle randomized organic speed variation that stays strictly forward (never stalls/reverses)
    const phaseA = Math.random() * Math.PI * 2;
    const phaseB = Math.random() * Math.PI * 2;
    const ampA = 0.022;
    const ampB = 0.014;

    const evalProgress = (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      // Smooth ease-in-out base blended with linear so 3s pace stays steady and settles cleanly at 100
      const base = 0.52 * t + 0.48 * (t * t * (3 - 2 * t));
      const envelope = Math.sin(Math.PI * t);
      const ripple =
        envelope * (ampA * Math.sin(Math.PI * 3 * t + phaseA) + ampB * Math.sin(Math.PI * 5 * t + phaseB));
      return Math.max(0, Math.min(1, base + ripple));
    };

    const applyFrame = (v) => {
      const clamped = Math.max(1, Math.min(100, v));
      const norm = (clamped - 1) / 99;

      // Continuous scale growth from 0.42x (at 01) -> 1.0x (at 100)
      if (scaleWrapRef.current) {
        const scale = 0.42 + norm * 0.58;
        scaleWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }

      // Ones wheel: continuous upward roll 0..10 (wrapping seamlessly on 11th row '0')
      if (onesTrackRef.current) {
        const onesPos = clamped >= 100 ? 10 : clamped % 10;
        onesTrackRef.current.style.transform = `translate3d(0, ${(-onesPos * CELL_EM).toFixed(4)}em, 0)`;
      }

      // Tens wheel: holds crisp digit, rolls upward smoothly into next ten on carry
      if (tensTrackRef.current) {
        let tensPos = 0;
        if (clamped >= 100) {
          tensPos = 10;
        } else {
          const tensInt = Math.floor(clamped / 10);
          const onesFrac = (clamped % 10) / 10;
          tensPos = (tensInt % 10) + carryFraction(onesFrac, 0.28);
        }
        tensTrackRef.current.style.transform = `translate3d(0, ${(-tensPos * CELL_EM).toFixed(4)}em, 0)`;
      }

      // Hundreds '1' slot: smoothly expands and rolls 0 -> 1 cleanly into 100
      if (hundredsSlotRef.current && hundredsTrackRef.current) {
        const hReveal = smoothstep((clamped - 94) / 6);
        hundredsSlotRef.current.style.width = `${(hReveal * 0.64).toFixed(4)}em`;
        hundredsSlotRef.current.style.opacity = `${hReveal.toFixed(3)}`;
        hundredsTrackRef.current.style.transform = `translate3d(0, ${(-hReveal * CELL_EM).toFixed(4)}em, 0)`;
      }
    };

    applyFrame(1);

    let rafId = 0;
    let holdTimer = 0;
    let doneTimer = 0;
    let startTime = 0;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / rollDurationMs);
      const value = 1 + evalProgress(t) * 99;
      applyFrame(value);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        applyFrame(100);
        holdTimer = window.setTimeout(() => {
          setFading(true);
          doneTimer = window.setTimeout(() => {
            setDone(true);
          }, fadeDurationMs);
        }, holdAtFullMs);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (done) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading JDM Aerospace Special Process"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none transition-opacity duration-[1000ms] ease-in-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
      style={{
        background:
          'radial-gradient(88% 48% at 50% 104%, rgba(37, 99, 255, 0.72) 0%, rgba(20, 62, 205, 0.44) 32%, rgba(6, 17, 68, 0.2) 58%, rgba(0, 0, 0, 0) 82%), linear-gradient(180deg, #000000 0%, #02040d 54%, #061442 82%, #1545e8 100%)',
      }}
    >
      {/* Subtle electric-blue radial glow behind centered logo cutout */}
      <div
        className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full pointer-events-none blur-3xl opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(43, 99, 255, 0.45) 0%, rgba(15, 38, 128, 0.14) 52%, rgba(0, 0, 0, 0) 75%)',
        }}
        aria-hidden="true"
      />

      {/* Centered white JDM logo cutout only — fades gently ahead of the black veil */}
      <div
        className={`relative z-10 flex items-center justify-center px-6 transition-opacity duration-[550ms] ease-out ${
          fading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src="/images/jdmlogo-white.png"
          alt="JDM Logo"
          className="w-28 sm:w-36 h-auto object-contain drop-shadow-[0_0_32px_rgba(43,99,255,0.45)]"
        />
      </div>

      {/* Bottom-left corner: continuous 60fps odometer rolling digits growing from 01 -> 100 (half final size) */}
      <div
        className={`absolute bottom-6 left-6 sm:bottom-10 sm:left-10 lg:left-14 z-10 transition-opacity duration-[550ms] ease-out ${
          fading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          ref={scaleWrapRef}
          className="inline-flex items-end font-display font-extrabold tracking-[-0.04em] leading-none text-white text-[2.625rem] sm:text-[3.75rem] lg:text-[4.75rem] origin-bottom-left will-change-transform"
          style={{ transform: 'scale(0.42)' }}
        >
          {/* Hundreds digit ('1' smoothly rolls in at 100) */}
          <span
            ref={hundredsSlotRef}
            className="relative inline-flex h-[1.08em] overflow-hidden align-bottom"
            style={{ width: '0em', opacity: 0 }}
          >
            <span ref={hundredsTrackRef} className="flex flex-col will-change-transform">
              {WHEEL_DIGITS.map((d, idx) => (
                <span
                  key={idx}
                  className="h-[1.08em] w-[0.64em] leading-[1.08em] flex items-center justify-center"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>

          {/* Tens digit reel */}
          <span className="relative inline-flex h-[1.08em] w-[0.64em] overflow-hidden align-bottom">
            <span ref={tensTrackRef} className="flex flex-col will-change-transform">
              {WHEEL_DIGITS.map((d, idx) => (
                <span
                  key={idx}
                  className="h-[1.08em] w-[0.64em] leading-[1.08em] flex items-center justify-center"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>

          {/* Ones digit reel */}
          <span className="relative inline-flex h-[1.08em] w-[0.64em] overflow-hidden align-bottom">
            <span ref={onesTrackRef} className="flex flex-col will-change-transform">
              {WHEEL_DIGITS.map((d, idx) => (
                <span
                  key={idx}
                  className="h-[1.08em] w-[0.64em] leading-[1.08em] flex items-center justify-center"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
