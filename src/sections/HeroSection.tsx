import type { ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { CONTACT_LINKS, HERO } from '../data/portfolio';
import { scrollToSection } from '../lib/scroll';
import { useSound } from '../audio/SoundProvider';

export function HeroSection(): ReactNode {
  const { playClick, playHover } = useSound();

  return (
    <section
      id="section-hero"
      className="relative flex min-h-[100svh] items-center pb-24 pt-28 sm:pb-28 sm:pt-32"
    >
      <div className="section-shell">
        <div>
          <p className="label flex items-center gap-3">
            <span className="h-px w-8 bg-celestial/60" />
            {HERO.eyebrow}
          </p>

          <h1 className="display mt-7 text-[clamp(2.35rem,7.4vw,4.9rem)] leading-[0.98]">
            Muhammad Fawwaz
            <br />
            <span className="text-ink/85">Isyatur Rahman</span>
          </h1>

          <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base sm:leading-relaxed">
            {HERO.lead}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                playClick();
                scrollToSection('work');
              }}
              onMouseEnter={playHover}
              className="btn-primary group"
            >
              {HERO.primaryCta}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                scrollToSection('contact');
              }}
              onMouseEnter={playHover}
              className="btn-ghost"
            >
              {HERO.secondaryCta}
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={CONTACT_LINKS.github}
              target="_blank"
              rel="noreferrer noopener"
              onMouseEnter={playHover}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-muted transition-colors hover:text-ink"
            >
              <Github className="h-3.5 w-3.5" strokeWidth={1.6} />
              GitHub
            </a>
            <a
              href={CONTACT_LINKS.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              onMouseEnter={playHover}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-muted transition-colors hover:text-ink"
            >
              <Linkedin className="h-3.5 w-3.5" strokeWidth={1.6} />
              LinkedIn
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              scrollToSection('about');
            }}
            className="mt-14 inline-flex animate-scrollHint items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/60 transition-colors hover:text-celestial"
          >
            {HERO.scrollHint}
            <ArrowDown className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  );
}
