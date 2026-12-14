import type { ReactNode } from 'react';
import { ABOUT } from '../data/portfolio';
import { Reveal } from '../components/Reveal';
import { useSound } from '../audio/SoundProvider';

export function AboutSection(): ReactNode {
  const { playHover } = useSound();

  return (
    <section
      id="section-about"
      className="relative scroll-mt-16 border-t border-white/[0.05] py-24 sm:py-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-celestial/50" />
            <span className="label">{ABOUT.label}</span>
          </div>
          <h2 className="display mt-5 max-w-2xl text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06]">
            {ABOUT.headline}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <Reveal className="space-y-5">
            {ABOUT.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="text-[15px] leading-[1.8] text-muted first:text-ink/85 sm:text-base"
              >
                {paragraph}
              </p>
            ))}

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-6 sm:grid-cols-3">
              <div>
                <p className="label">Education</p>
                <p className="mt-1.5 text-xs text-ink/80">S1 Sains Data · ITS</p>
              </div>
              <div>
                <p className="label">Base</p>
                <p className="mt-1.5 text-xs text-ink/80">Surabaya, Indonesia</p>
              </div>
              <div>
                <p className="label">Focus</p>
                <p className="mt-1.5 text-xs text-ink/80">Systems · Data · AI</p>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4">
            {ABOUT.pillars.map((pillar, index) => (
              <Reveal key={pillar.id} delay={index * 0.08}>
                <article
                  onMouseEnter={playHover}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/45 p-6 backdrop-blur-md transition-colors duration-500 hover:border-celestial/25 hover:bg-panel/60 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-celestial/70">
                      {pillar.meta}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-white/15 transition-colors duration-500 group-hover:bg-celestial" />
                  </div>
                  <h3 className="mt-5 text-lg font-medium text-ink">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.body}</p>
                  <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-celestial/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
