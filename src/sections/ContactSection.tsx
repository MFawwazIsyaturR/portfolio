import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import {
  CONTACT,
  CONTACT_CARDS,
  CONTACT_LINKS,
  FOOTER,
  type ContactCard,
} from '../data/portfolio';
import { Reveal } from '../components/Reveal';
import { useSound } from '../audio/SoundProvider';

const CARD_ICONS: Record<ContactCard['id'], typeof Mail> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
  location: MapPin,
};

export function ContactSection(): ReactNode {
  const { playClick, playConfirm, playHover } = useSound();
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyValue = useCallback(
    async (id: string, label: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setToast(`Copied ${label}`);
        setCopiedId(id);
      } catch {
        setToast('Copy is blocked in this browser');
      }

      playConfirm();

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        setCopiedId(null);
      }, 2200);
    },
    [playConfirm],
  );

  return (
    <section
      id="section-contact"
      className="relative scroll-mt-16 border-t border-white/[0.05] pt-24 sm:pt-32"
    >
      <div className="section-shell">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-celestial/50" />
                <span className="label">{CONTACT.label}</span>
              </div>
              <h2 className="display mt-5 text-[clamp(2.1rem,5.2vw,3.6rem)] leading-[1.02]">
                {CONTACT.headline}
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                {CONTACT.subtext}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={`mailto:${CONTACT_LINKS.email}`}
                  onClick={() => {
                    playClick();
                    void copyValue('email-primary', 'email address', CONTACT_LINKS.email);
                  }}
                  onMouseEnter={playHover}
                  className="btn-primary group"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.8} />
                  {CONTACT.emailCta}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>

                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/50">
                  {CONTACT.copyHint}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {CONTACT_CARDS.map((card) => {
                const Icon = CARD_ICONS[card.id];
                const isCopied = copiedId === card.id || (card.id === 'email' && copiedId === 'email-primary');

                return (
                  <div
                    key={card.id}
                    className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-panel/40 p-5 backdrop-blur-md transition-colors duration-500 hover:border-white/15"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted/70">
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                        {card.label}
                      </span>
                      {card.href ? (
                        <a
                          href={card.href}
                          target={card.id === 'email' ? undefined : '_blank'}
                          rel="noreferrer noopener"
                          onMouseEnter={playHover}
                          aria-label={`Open ${card.label}`}
                          className="rounded-full p-1 text-muted/40 transition-colors hover:text-celestial"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </a>
                      ) : null}
                    </div>

                    <p className="mt-6 truncate text-sm text-ink/85">{card.value}</p>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        void copyValue(card.id, card.label, card.copyValue);
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-white/[0.08] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/70 transition-colors hover:border-celestial/30 hover:text-ink"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3 text-emerald-300" strokeWidth={2} />
                      ) : (
                        <Copy className="h-3 w-3" strokeWidth={1.8} />
                      )}
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        <footer className="mt-20 flex flex-col gap-3 border-t border-white/[0.06] py-8 sm:mt-24 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] leading-relaxed tracking-[0.08em] text-muted/60">
            {FOOTER.left}
          </p>
          <p className="font-mono text-[10px] leading-relaxed tracking-[0.08em] text-muted/40">
            {FOOTER.right}
          </p>
        </footer>
      </div>

      <div
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 sm:bottom-20 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-void/90 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/90 shadow-glass backdrop-blur-md">
          <Check className="h-3 w-3 text-emerald-300" strokeWidth={2} />
          {toast ?? 'Copied'}
        </span>
      </div>
    </section>
  );
}
