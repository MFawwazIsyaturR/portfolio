import { useEffect, useState, type ReactNode } from 'react';
import { Menu, Orbit, X } from 'lucide-react';
import { CONTACT_LINKS, NAV_ITEMS } from '../data/portfolio';
import { scrollToSection } from '../lib/scroll';
import { useSound } from '../audio/SoundProvider';

interface NavbarProps {
  showSkip: boolean;
  onSkipIntro: () => void;
}

const LINKS = NAV_ITEMS.filter((item) => item.id !== 'contact' && item.id !== 'hero');

export function Navbar({ showSkip, onSkipIntro }: NavbarProps): ReactNode {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { playClick, playHover } = useSound();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    playClick();
    scrollToSection(id);
  };

  const shell = scrolled
    ? 'bg-[#0e0f13]/95 shadow-[0_22px_50px_-26px_rgba(0,0,0,0.95)]'
    : 'bg-[#0e0f13]/85 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.9)]';

  return (
    <>
      {/* Desktop: floating pill, centered at the top. */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 hidden justify-center px-6 md:flex">
        <div
          className={`pointer-events-auto flex items-center gap-1 rounded-full p-2 pr-2 ring-1 ring-white/10 backdrop-blur-xl transition-colors duration-500 ${shell}`}
        >
          <button
            type="button"
            onClick={() => go('hero')}
            onMouseEnter={playHover}
            aria-label="Back to top"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#0e0f13] transition-transform duration-300 hover:scale-[1.04]"
          >
            <Orbit className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </button>

          <nav className="flex items-center" aria-label="Sections">
            {LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                onMouseEnter={playHover}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-white/65 transition-colors duration-300 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {showSkip ? (
            <button
              type="button"
              onClick={() => {
                playClick();
                onSkipIntro();
              }}
              className="mx-1 hidden rounded-full px-3 py-2 text-xs font-medium text-white/40 transition-colors hover:text-white/80 xl:inline-flex"
            >
              Skip intro
            </button>
          ) : null}

          <a
            href={`mailto:${CONTACT_LINKS.email}`}
            onMouseEnter={playHover}
            className="ml-1 flex h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-[#0e0f13] transition-colors duration-300 hover:bg-white/85"
          >
            {CONTACT_LINKS.email}
          </a>
        </div>
      </div>

      {/* Mobile: floating pill at the bottom, with a margin. */}
      <div className="fixed inset-x-0 bottom-4 z-50 px-4 md:hidden">
        <div className="relative mx-auto w-full max-w-md">
          <div
            className={`absolute inset-x-0 bottom-full mb-2 origin-bottom overflow-hidden rounded-[1.75rem] p-2 ring-1 ring-white/10 backdrop-blur-xl transition-[opacity,transform] duration-300 ${
              menuOpen ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
            } ${shell}`}
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className="rounded-2xl px-4 py-3 text-left text-[15px] font-medium text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  {item.label}
                </button>
              ))}
              {showSkip ? (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setMenuOpen(false);
                    onSkipIntro();
                  }}
                  className="rounded-2xl px-4 py-3 text-left text-[13px] font-medium text-white/40 hover:bg-white/[0.06]"
                >
                  Skip intro
                </button>
              ) : null}
            </nav>
          </div>

          <div
            className={`flex items-center gap-2 rounded-full p-2 ring-1 ring-white/10 backdrop-blur-xl transition-colors duration-500 ${shell}`}
          >
            <button
              type="button"
              onClick={() => go('hero')}
              aria-label="Back to top"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#0e0f13]"
            >
              <Orbit className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <a
              href={`mailto:${CONTACT_LINKS.email}`}
              className="ml-auto flex h-10 items-center rounded-full bg-white px-4 text-[13px] font-medium text-[#0e0f13]"
            >
              Email
            </a>

            <button
              type="button"
              onClick={() => {
                playClick();
                setMenuOpen((open) => !open);
              }}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/[0.08]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
