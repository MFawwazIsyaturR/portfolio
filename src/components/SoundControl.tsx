import { useState, type ReactNode } from 'react';
import { Volume2, VolumeX, SlidersHorizontal, X } from 'lucide-react';
import { useSound } from '../audio/SoundProvider';

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}): ReactNode {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-300 ${
        checked ? 'border-celestial/50 bg-celestial/25' : 'border-white/10 bg-white/[0.05]'
      }`}
    >
      <span
        className={`absolute h-3.5 w-3.5 rounded-full transition-all duration-300 ${
          checked ? 'left-[18px] bg-celestial' : 'left-[3px] bg-muted/70'
        }`}
      />
    </button>
  );
}

export function SoundControl(): ReactNode {
  const {
    muted,
    setMuted,
    settings,
    setVolume,
    setAmbience,
    setInterfaceSounds,
    playClick,
    playHover,
  } = useSound();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 md:bottom-16 md:right-6">
      {open ? (
        <div className="w-64 rounded-2xl border border-white/[0.08] bg-void/[0.85] p-4 shadow-glass backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="label">Sound</span>
            <button
              type="button"
              onClick={() => {
                playClick();
                setOpen(false);
              }}
              className="rounded-full p-1 text-muted transition-colors hover:text-ink"
              aria-label="Collapse sound controls"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              <span>Volume</span>
              <span className="text-ink/80">{settings.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-celestial"
              aria-label="Volume"
            />
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink/85">Ambience</span>
              <Switch
                checked={settings.ambience}
                label="Ambience"
                onChange={(next) => {
                  playClick();
                  setAmbience(next);
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink/85">Interface sounds</span>
              <Switch
                checked={settings.interfaceSounds}
                label="Interface sounds"
                onChange={(next) => {
                  playClick();
                  setInterfaceSounds(next);
                }}
              />
            </div>
          </div>

          <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-muted/60">
            Synthesized live with the Web Audio API. No audio files.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => {
          if (muted) setMuted(false);
          playClick();
          setOpen((current) => !current);
        }}
        onMouseEnter={playHover}
        aria-expanded={open}
        className="group inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-void/70 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted backdrop-blur-md transition-colors hover:border-celestial/40 hover:text-ink"
      >
        {muted ? (
          <VolumeX className="h-3.5 w-3.5" strokeWidth={1.7} />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-celestial" strokeWidth={1.7} />
        )}
        <span>{muted ? 'Sound off' : 'Sound on'}</span>
        <SlidersHorizontal className="h-3 w-3 text-muted/50 transition-colors group-hover:text-muted" strokeWidth={1.7} />
      </button>
    </div>
  );
}
