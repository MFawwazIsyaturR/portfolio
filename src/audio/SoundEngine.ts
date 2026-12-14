/**
 * Procedural Web Audio synthesizer.
 * No audio files: every tone is generated with oscillators and filters.
 */

export interface SoundSettings {
  volume: number;
  ambience: boolean;
  interfaceSounds: boolean;
}

type OscillatorSpec = {
  frequency: number;
  type: OscillatorType;
  detune?: number;
};

const MIN_GAIN = 0.0001;

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private ambienceOscillators: OscillatorNode[] = [];

  private volume = 55;
  private muted = true;
  private ambienceEnabled = false;
  private interfaceEnabled = true;
  private disposed = false;

  /* ---------------------------------------------------------------- */
  /* Context                                                          */
  /* ---------------------------------------------------------------- */

  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') return null;

    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;

      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.gainForVolume(this.volume);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.master = master;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private gainForVolume(volume: number): number {
    const normalized = Math.min(100, Math.max(0, volume)) / 100;
    return Math.pow(normalized, 1.6) * 0.9;
  }

  private applyMasterGain(): void {
    if (!this.ctx || !this.master) return;
    const target = this.muted ? 0 : this.gainForVolume(this.volume);
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  /* ---------------------------------------------------------------- */
  /* Public settings                                                  */
  /* ---------------------------------------------------------------- */

  setVolume(volume: number): void {
    this.volume = Math.min(100, Math.max(0, Math.round(volume)));
    this.applyMasterGain();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) this.ensureContext();
    this.applyMasterGain();
  }

  getSettings(): SoundSettings {
    return {
      volume: this.volume,
      ambience: this.ambienceEnabled,
      interfaceSounds: this.interfaceEnabled,
    };
  }

  async setAmbience(enabled: boolean): Promise<void> {
    this.ambienceEnabled = enabled;

    if (!enabled && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;

    if (enabled) {
      if (!this.ambienceBus) this.createAmbience(ctx);
      if (this.ambienceBus) {
        this.ambienceBus.gain.cancelScheduledValues(ctx.currentTime);
        this.ambienceBus.gain.setTargetAtTime(0.5, ctx.currentTime, 0.9);
      }
      return;
    }

    if (this.ambienceBus) {
      this.ambienceBus.gain.cancelScheduledValues(ctx.currentTime);
      this.ambienceBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    }
    const oscillators = this.ambienceOscillators;
    this.ambienceOscillators = [];
    window.setTimeout(() => {
      for (const osc of oscillators) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          /* already stopped */
        }
      }
    }, 700);
  }

  setInterfaceSounds(enabled: boolean): void {
    this.interfaceEnabled = enabled;
  }

  /* ---------------------------------------------------------------- */
  /* Ambience bed                                                     */
  /* ---------------------------------------------------------------- */

  private createAmbience(ctx: AudioContext): void {
    if (!this.master) return;

    const bus = ctx.createGain();
    bus.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    filter.Q.value = 2.4;

    const panner = ctx.createStereoPanner();
    panner.pan.value = 0;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const panLfo = ctx.createOscillator();
    panLfo.type = 'sine';
    panLfo.frequency.value = 0.031;
    const panGain = ctx.createGain();
    panGain.gain.value = 0.35;
    panLfo.connect(panGain);
    panGain.connect(panner.pan);

    bus.connect(filter);
    filter.connect(panner);
    panner.connect(this.master);

    const specs: OscillatorSpec[] = [
      { frequency: 55, type: 'sine' },
      { frequency: 82.4, type: 'triangle', detune: 6 },
      { frequency: 110, type: 'sine', detune: -4 },
    ];

    for (const spec of specs) {
      const osc = ctx.createOscillator();
      osc.type = spec.type;
      osc.frequency.value = spec.frequency;
      if (typeof spec.detune === 'number') osc.detune.value = spec.detune;
      osc.connect(bus);
      osc.start();
      this.ambienceOscillators.push(osc);
    }

    lfo.start();
    panLfo.start();
    this.ambienceOscillators.push(lfo, panLfo);

    bus.gain.setTargetAtTime(0.5, ctx.currentTime, 1.2);
    this.ambienceBus = bus;
  }

  /* ---------------------------------------------------------------- */
  /* Interface sounds                                                 */
  /* ---------------------------------------------------------------- */

  private canPlay(): boolean {
    return this.interfaceEnabled && !this.muted && !this.disposed;
  }

  private tone(
    startFrequency: number,
    endFrequency: number,
    duration: number,
    peak: number,
    type: OscillatorType,
    delay = 0,
  ): void {
    if (!this.canPlay()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFrequency), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);

    gain.gain.setValueAtTime(MIN_GAIN, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.008, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /** 25ms high sine blip, very quiet. */
  playHover(): void {
    this.tone(880, 1120, 0.025, 0.03, 'sine');
  }

  /** 40ms mechanical low-mid transient. */
  playClick(): void {
    this.tone(180, 60, 0.04, 0.09, 'triangle');
    this.tone(640, 420, 0.02, 0.02, 'sine');
  }

  playModalOpen(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      this.tone(frequency, frequency * 1.002, 0.5, 0.05, 'sine', index * 0.05);
    });
    this.tone(261.63, 392, 0.6, 0.035, 'triangle');
  }

  playModalClose(): void {
    const notes = [783.99, 659.25, 523.25];
    notes.forEach((frequency, index) => {
      this.tone(frequency, frequency * 0.998, 0.32, 0.04, 'sine', index * 0.045);
    });
  }

  /** Short confirmation used by copy actions. */
  playConfirm(): void {
    this.tone(1046.5, 1318.5, 0.09, 0.045, 'sine');
    this.tone(1568, 1568, 0.12, 0.025, 'sine', 0.06);
  }

  dispose(): void {
    this.disposed = true;
    for (const osc of this.ambienceOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        /* already stopped */
      }
    }
    this.ambienceOscillators = [];
    this.ambienceBus = null;
    this.master = null;
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
  }
}
