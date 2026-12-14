import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { ObservatoryEngine } from './webgl/ObservatoryEngine';
import { SoundProvider, useSound } from './audio/SoundProvider';
import { PROJECTS, SECTIONS, type Project } from './data/portfolio';
import { setLenis } from './lib/scroll';

import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { HudOverlay } from './components/HudOverlay';
import { SoundControl } from './components/SoundControl';
import { CaseFileModal } from './components/CaseFileModal';

import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { WorkSection } from './sections/WorkSection';
import { SkillsSection } from './sections/SkillsSection';
import { JourneySection } from './sections/JourneySection';
import { ContactSection } from './sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

const WORK_STAGES = ['work-0', 'work-1', 'work-2'] as const;

function Observatory(): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ObservatoryEngine | null>(null);

  const [activeSection, setActiveSection] = useState(0);
  const [activeProject, setActiveProject] = useState(0);
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [showSkip, setShowSkip] = useState(true);
  const [booting, setBooting] = useState(true);

  const { playModalOpen, playModalClose } = useSound();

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
    });
    engineRef.current = engine;

    const triggers: ScrollTrigger[] = [];

    SECTIONS.forEach((section, index) => {
      const element = document.getElementById(`section-${section.id}`);
      if (!element) return;

      triggers.push(
        ScrollTrigger.create({
          trigger: element,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => {
            setActiveSection(index);
            engine.setStage(section.stage);
          },
          onEnterBack: () => {
            setActiveSection(index);
            engine.setStage(section.stage);
          },
        }),
      );
    });

    PROJECTS.forEach((project, index) => {
      const card = document.getElementById(`project-${project.id}`);
      if (!card) return;

      triggers.push(
        ScrollTrigger.create({
          trigger: card,
          start: 'top 75%',
          end: 'bottom 35%',
          onEnter: () => {
            setActiveProject(index);
            engine.setStage(WORK_STAGES[index]);
          },
          onEnterBack: () => {
            setActiveProject(index);
            engine.setStage(WORK_STAGES[index]);
          },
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

  const handleOpenProject = useCallback(
    (project: Project) => {
      playModalOpen();
      setOpenProject(project);
    },
    [playModalOpen],
  );

  const handleCloseProject = useCallback(() => {
    playModalClose();
    setOpenProject(null);
  }, [playModalClose]);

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
        <WorkSection activeProject={activeProject} onOpenProject={handleOpenProject} />
        <SkillsSection onHighlightSkill={handleHighlightSkill} />
        <JourneySection />
        <ContactSection />
        <div className="h-24 md:h-16" aria-hidden="true" />
      </main>

      <HudOverlay activeIndex={activeSection} projectIndex={activeProject} />
      <SoundControl />
      <CaseFileModal project={openProject} onClose={handleCloseProject} />
      {booting ? <Preloader onDone={handleBooted} /> : null}
    </div>
  );
}

export default function App(): ReactNode {
  return (
    <SoundProvider>
      <Observatory />
    </SoundProvider>
  );
}
