import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../data/portfolio';
import { lockScroll, scrollToSection } from '../lib/scroll';

interface CaseFileModalProps {
  project: Project | null;
  onClose: () => void;
}

export function CaseFileModal({ project, onClose }: CaseFileModalProps): ReactNode {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    lockScroll(true);
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const opening: Array<{ label: string; body?: string }> = [
    {
      label: project.caseFile.overview ? 'Overview' : 'The problem',
      body: project.caseFile.overview ?? project.caseFile.problem,
    },
    { label: 'My role', body: project.caseFile.role },
  ];

  const closing: Array<{ label: string; body?: string }> = [
    { label: 'Technical challenges', body: project.caseFile.challenges },
    { label: 'Outcomes', body: project.caseFile.outcomes },
  ];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto overscroll-contain bg-void/70 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-file-title"
      data-lenis-prevent
      onClick={onClose}
    >
      <div
        className="relative my-6 w-full max-w-3xl animate-riseIn rounded-3xl border border-white/[0.09] bg-panel/95 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)] sm:my-12"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-3xl border-b border-white/[0.07] bg-panel/95 px-5 py-4 backdrop-blur-xl sm:px-8 sm:py-5">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <span className="text-celestial">{project.index}</span>
            <span>Case file</span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-white/25 hover:text-ink"
          >
            Close
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        </div>

        <div className="border-b border-white/[0.06] bg-void/40 p-4 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-void/60">
            <img
              src={project.image}
              alt={`${project.title} preview`}
              loading="lazy"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </div>

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <h2
            id="case-file-title"
            className="display text-[clamp(1.6rem,4vw,2.3rem)] leading-[1.08]"
          >
            {project.title}
          </h2>
          <p className="mt-2 text-sm text-muted">{project.subtitle}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-white/[0.06] py-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">
            <span>
              Role <span className="text-ink/80">{project.role}</span>
            </span>
            <span>
              Year <span className="text-ink/80">{project.year}</span>
            </span>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink/80">{project.summary}</p>

          <div className="mt-8 space-y-7">
            {opening.map((block) =>
              block.body ? (
                <section key={block.label}>
                  <h3 className="label">{block.label}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{block.body}</p>
                </section>
              ) : null,
            )}

            <section>
              <h3 className="label">Key features</h3>
              <ul className="mt-3 space-y-2.5">
                {project.caseFile.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm leading-relaxed text-muted">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-celestial/80" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>

            {project.caseFile.pipeline?.length ? (
              <section>
                <h3 className="label">Technical pipeline</h3>
                <ul className="mt-3 space-y-2.5">
                  {project.caseFile.pipeline.map((step) => (
                    <li key={step} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-celestial/80" />
                      {step}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {project.caseFile.stack ? (
              <section>
                <h3 className="label">Stack / Architecture</h3>
                <p className="mt-2.5 font-mono text-xs leading-relaxed text-muted">
                  {project.caseFile.stack}
                </p>
              </section>
            ) : null}

            {closing.map((block) =>
              block.body ? (
                <section key={block.label}>
                  <h3 className="label">{block.label}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{block.body}</p>
                </section>
              ) : null,
            )}
          </div>

          <div className="mt-8 border-t border-white/[0.06] pt-6">
            <h3 className="label">Stack</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-wide text-muted transition-colors hover:border-celestial/30 hover:text-ink"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/50">
              End of case file · {project.index}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-ink transition-colors hover:border-celestial/40 hover:bg-celestial/10"
                >
                  View on GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </a>
              ) : null}
              <a
                href="#section-contact"
                onClick={(event) => {
                  event.preventDefault();
                  onClose();
                  window.setTimeout(() => scrollToSection('contact'), 160);
                }}
                className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-ink transition-colors hover:border-celestial/40 hover:bg-celestial/10"
              >
                Ask about this project
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
