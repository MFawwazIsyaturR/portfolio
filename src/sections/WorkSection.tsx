import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowUpRight, ExternalLink, FolderOpen, Github } from 'lucide-react';
import { ARCHIVE, PROJECTS, type Project } from '../data/portfolio';
import { Reveal } from '../components/Reveal';

interface WorkSectionProps {
  onOpenProject: (project: Project) => void;
  /** The right-column slot. The engine reads its rect to place the WebGL preview. */
  slotRef?: RefObject<HTMLButtonElement | null>;
  onActiveProjectChange?: (index: number) => void;
}

export function WorkSection({
  onOpenProject,
  slotRef,
  onActiveProjectChange,
}: WorkSectionProps): ReactNode {
  const [scrollActive, setScrollActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  /* Scroll tracking: whichever project crosses the middle of the viewport is active. */
  useEffect(() => {
    const nodes = itemRefs.current.filter((node): node is HTMLElement => node !== null);
    if (!nodes.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        const target = visible.target as HTMLElement;
        const index = Number(target.dataset.projectIndex ?? 0);
        if (Number.isNaN(index)) return;

        setScrollActive(index);
        setFocused(null);
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const active = hovered ?? focused ?? scrollActive;
  const activeProject = PROJECTS[active] ?? PROJECTS[0];

  useEffect(() => {
    onActiveProjectChange?.(active);
  }, [active, onActiveProjectChange]);

  return (
    <section
      id="section-work"
      className="relative scroll-mt-16 border-t border-white/[0.05] py-24 sm:py-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-celestial/50" />
              <span className="label">03 Selected Work</span>
            </div>
            <h2 className="display mt-5 max-w-2xl text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06]">
              Three systems I built, each in its own orbit.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Every project is an object in this observatory. Scroll to switch the preview, or
              open a case file for the full engineering story.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,42%)_minmax(0,58%)] lg:items-start lg:gap-14">
          {/* Left column: project cards / details */}
          <div className="space-y-6 lg:space-y-8">
            {PROJECTS.map((project, index) => {
              const isActive = index === active;

              return (
                <Reveal key={project.id} delay={index * 0.04}>
                  <article
                    id={`project-${project.id}`}
                    data-project-index={index}
                    ref={(node) => {
                      itemRefs.current[index] = node;
                    }}
                    onClick={() => setFocused(index)}
                    onMouseEnter={() => setHovered(index)}
                    onMouseLeave={() => setHovered(null)}
                    className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-all duration-500 sm:p-7 lg:opacity-55 lg:hover:opacity-100 ${
                      isActive
                        ? 'border-celestial/35 bg-panel/70 shadow-[0_0_70px_-45px_rgba(56,189,248,0.95)] lg:opacity-100'
                        : 'border-white/[0.07] bg-panel/35 hover:border-white/15'
                    }`}
                  >
                    <span
                      className={`absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-celestial/70 to-transparent transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Mobile / tablet only: stacked DOM preview on top of each card */}
                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      aria-label={`Open ${project.title} case file`}
                      className="group/preview relative mb-6 block w-full cursor-pointer overflow-hidden rounded-xl border border-white/10 lg:hidden"
                    >
                      <img
                        src={project.image}
                        alt={`${project.title} preview`}
                        loading="lazy"
                        draggable={false}
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover/preview:scale-[1.02]"
                      />
                    </button>

                    <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-celestial/80">
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                          isActive
                            ? 'bg-celestial shadow-[0_0_10px_rgba(56,189,248,0.9)]'
                            : 'bg-white/20'
                        }`}
                      />
                      <span>{project.index}</span>
                      <span className="h-px w-6 bg-white/15" />
                      <span className="uppercase text-muted/80">{project.year}</span>
                    </div>

                    <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                      {project.subtitle}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/60">
                      {project.role}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-ink/75">
                      {project.summary}
                    </p>

                    <ul className="mt-5 flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide transition-colors duration-500 ${
                            isActive
                              ? 'border-celestial/25 bg-celestial/[0.07] text-ink/85'
                              : 'border-white/[0.08] bg-white/[0.03] text-muted/85'
                          }`}
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/[0.06] pt-5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-celestial/30 bg-celestial/10 px-4 py-2 text-xs font-medium text-ink transition-all duration-300 hover:border-celestial/60 hover:bg-celestial/20"
                      >
                        <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
                        Open case file
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </button>

                      {project.github ? (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-ink/90 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.08]"
                        >
                          <Github className="h-3.5 w-3.5" strokeWidth={1.7} />
                          GitHub
                        </a>
                      ) : null}

                      {project.liveDemo ? (
                        <a
                          href={project.liveDemo}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-ink/90 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.08]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
                          Live Demo
                        </a>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Right column: invisible slot. The Three.js plane is the only preview here. */}
          <div className="hidden self-start lg:sticky lg:top-24 lg:block">
            <div className="w-full">
              <button
                ref={slotRef}
                type="button"
                onClick={() => onOpenProject(activeProject)}
                aria-label={`Open ${activeProject.title} case file`}
                className="block aspect-[16/10] w-full cursor-pointer bg-transparent"
              />

              <div
                aria-live="polite"
                className="mt-5 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/70"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-celestial">{activeProject.index}</span>
                  <span className="truncate text-ink/85">{activeProject.title}</span>
                </span>
                <span className="shrink-0">Click preview to open case file</span>
              </div>
            </div>
          </div>
        </div>

        <Reveal className="mt-16 sm:mt-20">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-6 backdrop-blur-sm sm:p-7">
            <div className="flex items-center gap-3">
              <span className="label">Also in the archive</span>
              <span className="h-px flex-1 bg-white/[0.06]" />
              <span className="font-mono text-[10px] tracking-[0.16em] text-muted/50">
                02 entries
              </span>
            </div>

            <ul className="mt-5 divide-y divide-white/[0.05]">
              {ARCHIVE.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1.5 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-ink/90">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-muted/60">
                    {item.date}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
