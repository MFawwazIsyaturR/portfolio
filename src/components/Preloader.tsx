import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { CONTACT_LINKS, PROFILE } from '../data/portfolio';
import { lockScroll } from '../lib/scroll';

interface PreloaderProps {
  onDone: () => void;
}

const WORD = 'FAWWAZ';

export function Preloader({ onDone }: PreloaderProps): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      lockScroll(false);
      onDone();
    };

    lockScroll(true);
    window.scrollTo(0, 0);

    const counter = { value: 0 };
    const render = () => {
      if (countRef.current) {
        countRef.current.textContent = String(Math.round(counter.value)).padStart(3, '0');
      }
    };

    if (reduced) {
      render();
      finish();
      return;
    }

    let started = false;
    let timeline: gsap.core.Timeline | null = null;

    const start = () => {
      if (started) return;
      started = true;

      const letters = root.querySelectorAll<HTMLElement>('[data-letter]');
      const fades = root.querySelectorAll<HTMLElement>('[data-fade]');

      timeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });

      timeline
        .fromTo(letters, { yPercent: 118 }, { yPercent: 0, duration: 1.05, stagger: 0.05, ease: 'expo.out' })
        .fromTo(fades, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.08 }, 0.15)
        .to(counter, { value: 100, duration: 1.65, ease: 'power2.inOut', onUpdate: render }, 0)
        .fromTo(barRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1.65, ease: 'power2.inOut' }, 0)
        .to(fades, { opacity: 0, duration: 0.3, ease: 'power2.out' }, 1.55)
        .to(letters, { yPercent: -118, duration: 0.65, stagger: 0.025, ease: 'power3.in' }, 1.62)
        .to(root, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, 1.98);
    };

    const timer = window.setTimeout(start, 140);
    void document.fonts?.ready.then(() => {
      window.clearTimeout(timer);
      start();
    });

    /* Safety net: never hold the page if frames are paused (e.g. hidden tab). */
    const guard = window.setTimeout(finish, 7000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(guard);
      timeline?.kill();
      if (!doneRef.current) lockScroll(false);
    };
  }, [onDone]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] bg-void"
      role="status"
      aria-live="polite"
      aria-label="Loading the observatory"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[62vh] bg-[radial-gradient(80%_70%_at_50%_0%,rgba(56,189,248,0.10)_0%,rgba(5,7,12,0)_70%)]" />

      <div className="relative flex h-full w-full flex-col justify-between px-5 py-6 sm:px-9 sm:py-8">
        <div
          data-fade
          className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted/55"
        >
          <span>Observatory · 2026</span>
          <span className="tabular-nums text-ink/70">
            <span ref={countRef}>000</span>
            <span className="text-muted/35"> / 100</span>
          </span>
        </div>

        <div className="overflow-hidden">
          <h1 className="flex w-full justify-between font-medium leading-[0.78] tracking-[-0.055em] text-ink [font-size:clamp(3.25rem,17vw,13rem)]">
            {WORD.split('').map((letter, index) => (
              <span key={`${letter}-${index}`} className="inline-block overflow-hidden">
                <span data-letter className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div className="space-y-5 sm:space-y-6">
          <div
            data-fade
            className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted sm:text-[15px]"
          >
            <span className="max-w-[22ch] leading-snug text-ink/80">{PROFILE.name}</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted/50 sm:inline">
              {PROFILE.role}
            </span>
          </div>

          <div className="h-px w-full bg-white/[0.09]">
            <span ref={barRef} className="block h-px w-full origin-left bg-ink/85" />
          </div>

          <div
            data-fade
            className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted/45"
          >
            <span>Calibrating instruments</span>
            <span className="hidden sm:inline">{CONTACT_LINKS.location}</span>
            <span className="sm:hidden">WebGL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
