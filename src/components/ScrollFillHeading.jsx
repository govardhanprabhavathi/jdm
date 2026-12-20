import { useEffect, useMemo, useRef } from 'react';

const LIGHT_WAVE = {
  ahead: '#C6CCE6',
  front: '#3B56F5',
  mid: '#18289A',
  passed: '#0B0F1A',
  passedHighlight: '#2B44E7',
};

const DARK_WAVE = {
  ahead: 'rgba(255, 255, 255, 0.24)',
  front: '#8EA4FF',
  mid: '#4C66F5',
  passed: '#FFFFFF',
  passedHighlight: '#A3B4FF',
};

/**
 * Letter-by-letter blue wave scroll color-fill heading.
 * Replicates the 3-stage wave (ahead -> front spark -> mid indigo -> passed)
 * calibrated to blue shades on both light and dark surfaces, with optional one-way latch.
 */
export function ScrollFillHeading({
  text,
  highlightWords = [],
  tone = 'light',
  oneWay = false,
  as = 'h2',
  className = '',
}) {
  const headingRef = useRef(null);
  const letterRefs = useRef([]);

  const wordTokens = useMemo(() => {
    const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));
    let cursor = 0;
    return text.split(' ').map((word) => {
      const clean = word.replace(/[.,;:!?—-]/g, '').toLowerCase();
      const isHighlight = highlightSet.has(clean);
      const chars = Array.from(word).map((ch) => ({
        ch,
        index: cursor++,
        isHighlight,
      }));
      return { word, chars };
    });
  }, [text, highlightWords]);

  const totalLetters = useMemo(
    () => wordTokens.reduce((acc, w) => acc + w.chars.length, 0),
    [wordTokens]
  );

  useEffect(() => {
    const el = headingRef.current;
    if (!el || totalLetters === 0) return undefined;

    const palette = tone === 'dark' ? DARK_WAVE : LIGHT_WAVE;
    const waveWidth = Math.max(4, totalLetters * 0.35);
    const maxScrollProgress = totalLetters + waveWidth * 2.5;
    let highestProgress = 0;
    let rafId = 0;

    const updateColors = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || 900;
      const start = windowHeight;
      const end = windowHeight * (oneWay ? 0.4 : 0.32);

      let progress = (start - rect.top) / Math.max(1, start - end);
      progress = Math.max(0, Math.min(1, progress));

      if (oneWay) {
        if (progress > highestProgress) highestProgress = progress;
        progress = highestProgress;
      }

      const currentFront = progress * maxScrollProgress;
      const nodes = letterRefs.current;

      for (let i = 0; i < totalLetters; i++) {
        const node = nodes[i];
        if (!node) continue;
        const distance = currentFront - i;
        if (distance <= 0) {
          node.style.color = palette.ahead;
        } else if (distance < waveWidth) {
          node.style.color = palette.front;
        } else if (distance < waveWidth * 2) {
          node.style.color = palette.mid;
        } else {
          node.style.color =
            node.dataset.highlight === 'true'
              ? palette.passedHighlight
              : palette.passed;
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateColors);
      }
    };

    updateColors();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [totalLetters, tone, oneWay]);

  const palette = tone === 'dark' ? DARK_WAVE : LIGHT_WAVE;
  const Tag = as;

  return (
    <Tag
      ref={headingRef}
      aria-label={text}
      className={`font-display tracking-[-0.025em] leading-[1.1] ${className}`}
    >
      {wordTokens.map((w, wIdx) => (
        <span
          key={`${w.word}-${wIdx}`}
          className="inline-block mr-[0.26em] last:mr-0"
          aria-hidden="true"
        >
          {w.chars.map((c) => (
            <span
              key={c.index}
              ref={(node) => {
                letterRefs.current[c.index] = node;
              }}
              data-highlight={c.isHighlight ? 'true' : 'false'}
              style={{
                color: palette.ahead,
                transition: 'color 0.15s ease',
              }}
            >
              {c.ch}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
