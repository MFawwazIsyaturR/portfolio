import type { ReactNode } from 'react';
import { JOURNEY } from '../data/portfolio';
import { Reveal } from '../components/Reveal';

export function JourneySection(): ReactNode {
  return (
    <section
      id="section-journey"
      className="relative scroll-mt-16 border-t border-white/[0.05] py-24 sm:py-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-celestial/50" />
            <span className="label">05 Journey</span>
          </div>
          <h2 className="display mt-5 max-w-3xl text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06]">
            From a vocational lab to an observatory
          </h2>
        </Reveal>

        <div className="mt-12 max-w-3xl">
          <ol className="relative">
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-[5px] top-2 w-px bg-gradient-to-b from-celestial/40 via-white/10 to-transparent"
            />

            {JOURNEY.map((entry, index) => (
              <li key={entry.id} className="relative pb-10 pl-8 last:pb-0 sm:pl-10">
                <Reveal delay={index * 0.03}>
                  <span
                    aria-hidden="true"
                    className={`absolute left-[1px] top-[7px] h-[9px] w-[9px] rounded-full border ${
                      entry.active
                        ? 'border-celestial/70 bg-celestial shadow-[0_0_12px_2px_rgba(56,189,248,0.45)]'
                        : 'border-white/20 bg-void'
                    }`}
                  />
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-celestial/80">
                      {entry.period}
                    </span>
                    <span className="hidden font-mono text-[10px] text-muted/30 sm:inline">
                      /
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/50">
                      {entry.organization}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-medium tracking-[-0.01em] text-ink sm:text-lg">
                    {entry.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                    {entry.description}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
