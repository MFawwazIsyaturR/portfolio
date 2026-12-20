import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { ObservatoryEngine } from './webgl/ObservatoryEngine';
import { SECTIONS, type Project } from './data/portfolio';
import { setLenis } from './lib/scroll';

import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { CaseFileModal } from './components/CaseFileModal';

import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { WorkSection } from './sections/WorkSection';
import { SkillsSection } from './sections/SkillsSection';
import { JourneySection } from './sections/JourneySection';
import { ContactSection } from './sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

function Observatory(): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ObservatoryEngine | null>(null);
  const workSlotRef = useRef<HTMLButtonElement>(null);

  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [showSkip, setShowSkip] = useState(true);
  const [booting, setBooting] = useState(true);

  /* Smooth scroll: Lenis driven by the GSAP ticker. */
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });
    setLenis(lenis);

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(ticker);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  /* Three.js world + scroll choreography. */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ObservatoryEngine(canvas, {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      getWorkSlotRect: () => workSlotRef.current?.getBoundingClientRect() ?? null,
    });
    engineRef.current = engine;

    const triggers: ScrollTrigger[] = [];

    SECTIONS.forEach((section) => {
      const element = document.getElementById(`section-${section.id}`);
      if (!element) return;

      triggers.push(
        ScrollTrigger.create({
          trigger: element,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => engine.setStage(section.stage),
          onEnterBack: () => engine.setStage(section.stage),
        }),
      );
    });

    const refresh = () => ScrollTrigger.refresh();
    const refreshTimer = window.setTimeout(refresh, 600);
    void document.fonts?.ready.then(refresh);

    return () => {
      window.clearTimeout(refreshTimer);
      for (const trigger of triggers) trigger.kill();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  /* Skip intro availability, counted from the end of the loading screen. */
  useEffect(() => {
    if (booting) return;
    const timer = window.setTimeout(() => setShowSkip(false), 3400);
    return () => window.clearTimeout(timer);
  }, [booting]);

  const handleBooted = useCallback(() => setBooting(false), []);

  const handleSkipIntro = useCallback(() => {
    engineRef.current?.skipIntro();
    setShowSkip(false);
  }, []);

  const handleHighlightSkill = useCallback((skillId: string | null) => {
    engineRef.current?.highlightSkill(skillId);
  }, []);

  const handleOpenProject = useCallback((project: Project) => {
    setOpenProject(project);
  }, []);

  const handleActiveProject = useCallback((index: number) => {
    engineRef.current?.setProject(index);
  }, []);

  const handleCloseProject = useCallback(() => {
    setOpenProject(null);
  }, []);

  return (
    <div className="relative min-h-screen bg-void">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      <div className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(130%_100%_at_50%_0%,rgba(5,7,12,0)_0%,rgba(5,7,12,0.12)_60%,rgba(5,7,12,0.45)_100%)]" />
      <div className="pointer-events-none fixed inset-0 z-[1] bg-grain opacity-[0.18] mix-blend-overlay" />

      <Navbar showSkip={showSkip} onSkipIntro={handleSkipIntro} />

      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <WorkSection
          onOpenProject={handleOpenProject}
          slotRef={workSlotRef}
          onActiveProjectChange={handleActiveProject}
        />
        <SkillsSection onHighlightSkill={handleHighlightSkill} />
        <JourneySection />
        <ContactSection />
        <div className="h-24 md:h-16" aria-hidden="true" />
      </main>

      <CaseFileModal project={openProject} onClose={handleCloseProject} />
      {booting ? <Preloader onDone={handleBooted} /> : null}
    </div>
  );
}

export default function App(): ReactNode {
  return <Observatory />;
}
