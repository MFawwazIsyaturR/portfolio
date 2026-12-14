import type { ReactNode } from 'react';
import { SKILL_CATEGORIES, SKILLS_BY_CATEGORY, type SkillNode } from '../data/portfolio';
import { Reveal } from '../components/Reveal';
import { useSound } from '../audio/SoundProvider';

interface SkillsSectionProps {
  onHighlightSkill: (skillId: string | null) => void;
}

export function SkillsSection({ onHighlightSkill }: SkillsSectionProps): ReactNode {
  const { playHover } = useSound();

  const handleEnter = (skill: SkillNode) => {
    playHover();
    onHighlightSkill(skill.id);
  };

  return (
    <section
      id="section-skills"
      className="relative scroll-mt-16 border-t border-white/[0.05] py-24 sm:py-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-celestial/50" />
                <span className="label">04 Skills</span>
              </div>
              <h2 className="display mt-5 text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06]">
                A constellation of tools
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                Grouped by what they do. Point at one to find its star. Bright stars are tools
                used in the projects above; dimmer ones are part of my wider toolkit.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/70">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-celestial shadow-[0_0_10px_2px_rgba(56,189,248,0.6)]" />
                Core
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo/50" />
                Toolkit
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SKILL_CATEGORIES.map((category, index) => {
            const skills = SKILLS_BY_CATEGORY[category.id];

            return (
              <Reveal key={category.id} delay={(index % 3) * 0.05}>
                <div
                  className="group relative h-full rounded-2xl border border-white/[0.07] bg-panel/40 p-5 backdrop-blur-md transition-colors duration-500 hover:border-white/15 sm:p-6"
                  onMouseLeave={() => onHighlightSkill(null)}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-sm font-medium text-ink">{category.label}</h3>
                    <span className="font-mono text-[9px] tracking-[0.16em] text-muted/40">
                      {String(skills.length).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted/50">
                    {category.hint}
                  </p>

                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <li key={skill.id}>
                        <button
                          type="button"
                          onMouseEnter={() => handleEnter(skill)}
                          onFocus={() => handleEnter(skill)}
                          onMouseLeave={() => onHighlightSkill(null)}
                          onBlur={() => onHighlightSkill(null)}
                          className={`inline-flex min-h-[32px] items-center rounded-full border px-2.5 py-1.5 font-mono text-[10px] tracking-wide transition-all duration-300 ${
                            skill.tier === 'bright'
                              ? 'border-celestial/20 bg-celestial/[0.06] text-ink/90 hover:border-celestial/50 hover:bg-celestial/15'
                              : 'border-white/[0.06] bg-white/[0.015] text-muted/80 hover:border-indigo/30 hover:text-ink/80'
                          }`}
                        >
                          {skill.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-8">
          <p className="font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted/40">
            Node map / {SKILL_CATEGORIES.length} clusters · {Object.values(SKILLS_BY_CATEGORY).flat().length} stars
          </p>
        </Reveal>
      </div>
    </section>
  );
}
