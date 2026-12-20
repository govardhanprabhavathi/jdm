import { useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { SprayGun3DStage } from './components/SprayGun3DStage';
import {
  CapabilitiesAndIndustriesSection,
  HeroAndAboutStage,
  HorizonCardSection,
} from './components/ScrollSections';
import { BentoSections } from './components/BentoSections';
import { Footer } from './components/Footer';

export function App() {
  const scrollZoneRef = useRef(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateProgress = () => {
      const zone = scrollZoneRef.current;
      if (!zone) return;

      const y = window.scrollY;
      // Exact scrollable span of the sticky track so p=1.0 hits right when sticky stops
      const scrollableSpan = Math.max(400, zone.offsetHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, y / scrollableSpan));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0B0F1A] flex flex-col">
      <Preloader />
      <Navbar />

      <main className="flex-1">
        {/* Sticky 3D Zone: #home (Centered Gun) -> #about Editorial (Gun Stops Right at Marked Spot) */}
        <div ref={scrollZoneRef} className="relative bg-white">
          <div className="pointer-events-none absolute inset-0 z-20">
            <SprayGun3DStage scrollProgressRef={scrollProgressRef} />
          </div>

          <HeroAndAboutStage />
        </div>

        {/* 3rd-Section Dark Space-Horizon Card at z-30 — Gun bottom & pipe tuck behind its top lip! */}
        <HorizonCardSection />

        <CapabilitiesAndIndustriesSection />

        <BentoSections />
      </main>

      <Footer />
    </div>
  );
}

export default App;
