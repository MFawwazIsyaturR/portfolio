import type { ReactNode } from 'react';
import { PROJECTS, SECTIONS } from '../data/portfolio';

interface HudOverlayProps {
  activeIndex: number;
  projectIndex: number;
}

export function HudOverlay({ activeIndex, projectIndex }: HudOverlayProps): ReactNode {
  const active = SECTIONS[activeIndex] ?? SECTIONS[0];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden md:block">
      <div className="mx-auto flex w-full max-w-content items-end justify-between px-5 pb-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3 rounded-full border border-white/[0.07] bg-void/[0.55] px-3.5 py-2 backdrop-blur-md">
          <span className="relative flex h-1.5 w-1.5 items-center justify-center">
            <span className="absolute inline-flex h-1.5 w-1.5 animate-statusPulse rounded-full bg-celestial/70" />
            <span className="relative inline-flex h-1 w-1 rounded-full bg-celestial" />
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-muted">
            <span className="text-ink/90">{active.index}</span> / 06
            <span className="mx-1.5 text-muted/40">·</span>
            <span className="uppercase tracking-[0.18em]">{active.telemetry}</span>
          </span>
          {active.id === 'work' ? (
            <span className="hidden font-mono text-[10px] tracking-[0.2em] text-celestial/80 md:inline">
              0{projectIndex + 1} / 0{PROJECTS.length}
            </span>
          ) : null}
        </div>

        <div className="hidden items-center gap-3 rounded-full border border-white/[0.07] bg-void/[0.55] px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-muted/70 backdrop-blur-md md:flex">
          <span>SURABAYA / UTC+7</span>
          <span className="h-1 w-1 rounded-full bg-emerald-400/80" />
          <span>WebGL</span>
        </div>
      </div>
    </div>
  );
}
