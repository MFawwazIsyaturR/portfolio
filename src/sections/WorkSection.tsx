import type { ReactNode } from 'react';
import { ArrowUpRight, FolderOpen } from 'lucide-react';
import { ARCHIVE, PROJECTS, type Project } from '../data/portfolio';
import { Reveal } from '../components/Reveal';
import { useSound } from '../audio/SoundProvider';

interface WorkSectionProps {
  activeProject: number;
  onOpenProject: (project: Project) => void;
}

export function WorkSection({ activeProject, onOpenProject }: WorkSectionProps): ReactNode {
  const { playClick, playHover } = useSound();

  return (
    <section
      id="section-work"
      className="relative scroll-mt-16 border-t border-white/[0.05] py-24 sm:py-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-celestial/50" />
                <span className="label">03 Selected Work</span>
              </div>
              <h2 className="display mt-5 max-w-2xl text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06]">
                Three systems I built, each in its own orbit.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
                Every project is an object in this observatory. Scroll to fly between them, or
                open a case file for the full engineering story.
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted">
              <span className="h-px w-6 bg-white/15" />
              <span className="text-ink/90">
                {PROJECTS[activeProject]?.index ?? '01 / 04'}
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 space-y-4 sm:mt-14 sm:space-y-5">
          {PROJECTS.map((project, index) => {
            const isActive = index === activeProject;

            return (
              <Reveal key={project.id} delay={index * 0.04}>
                <article
                  id={`project-${project.id}`}
                  onMouseEnter={playHover}
                  className={`group relative scroll-mt-24 overflow-hidden rounded-3xl border p-6 backdrop-blur-md transition-all duration-500 sm:p-8 lg:p-10 ${
                    isActive
                      ? 'border-celestial/30 bg-panel/60 shadow-[0_0_60px_-40px_rgba(56,189,248,0.9)]'
                      : 'border-white/[0.07] bg-panel/40 hover:border-white/15 hover:bg-panel/50'
                  }`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-celestial/70 to-transparent transition-opacity duration-500 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
                    <div className="min-w-0 lg:w-[52%]">
                      <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-celestial/80">
                        <span>{project.index}</span>
                        <span className="h-px w-8 bg-white/15" />
                        <span className="uppercase text-muted/80">{project.year}</span>
                      </div>

                      <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-ink sm:text-[1.7rem]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                        {project.subtitle}
                      </p>
                      <p className="mt-5 text-sm leading-relaxed text-ink/70">
                        {project.summary}
                      </p>
                    </div>

                    <div className="lg:w-[44%]">
                      <ul className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-wide text-muted/90"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60">
                          {project.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            onOpenProject(project);
                          }}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-ink transition-all duration-300 hover:border-celestial/40 hover:bg-celestial/10"
                        >
                          <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
                          Open case file
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12 sm:mt-16">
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
