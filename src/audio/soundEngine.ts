// Synthesized Web Audio API sound engine — zero external MP3 dependencies.
// Follows a cohesive sine + triangle instrument voice with micro-detune wander.

export type SoundCue =
  | 'press'
  | 'pick'
  | 'cardOpen'
  | 'cardClose'
  | 'correct'
  | 'incorrect'
  | 'drawTheme'
  | 'timerFinish'
  | 'toggleOn'
  | 'toggleOff'
  | 'destructive';

interface PlayOptions {
  optionIndex?: number; // 0..3 for A..D pitch stepping
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private readonly masterGainLevel = 0.55;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore browser autoplay rejection before gesture
      });
    }
    return this.ctx;
  }

  private randomDetune(cents: number): number {
    return (Math.random() * 2 - 1) * cents;
  }

  private randomVelocity(): number {
    return 0.9 + Math.random() * 0.1;
  }

  private playTone(
    ctx: AudioContext,
    {
      type,
      freqStart,
      freqEnd,
      startTime,
      attack,
      decay,
      gain,
      detuneCents = 0,
      lowpassHz,
    }: {
      type: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      startTime: number;
      attack: number;
      decay: number;
      gain: number;
      detuneCents?: number;
      lowpassHz?: number;
    },
  ): void {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== undefined && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + attack + decay);
    }
    if (detuneCents !== 0) {
      osc.detune.setValueAtTime(detuneCents, startTime);
    }

    const peakGain = Math.max(0.0001, gain * this.masterGainLevel * this.randomVelocity());
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + Math.max(0.001, attack));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + decay);

    if (lowpassHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(lowpassHz, startTime);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + attack + decay + 0.02);
  }

  play(cue: SoundCue, options: PlayOptions = {}): void {
    if (this.muted && cue !== 'toggleOn') return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (cue) {
      case 'press': {
        this.playTone(ctx, {
          type: 'sine',
          freqStart: 980,
          freqEnd: 740,
          startTime: now,
          attack: 0.001,
          decay: 0.024,
          gain: 0.16,
          detuneCents: this.randomDetune(24),
        });
        break;
      }

      case 'pick': {
        // Step up across A/B/C/D options: C5, D5, E5, G5
        const scale = [523.25, 587.33, 659.25, 783.99];
        const idx = Math.min(scale.length - 1, Math.max(0, options.optionIndex ?? 0));
        const baseFreq = scale[idx];
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: baseFreq,
          freqEnd: baseFreq * 1.04,
          startTime: now,
          attack: 0.002,
          decay: 0.065,
          gain: 0.2,
          detuneCents: this.randomDetune(14),
          lowpassHz: 2800,
        });
        break;
      }

      case 'cardOpen': {
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: 320,
          freqEnd: 620,
          startTime: now,
          attack: 0.006,
          decay: 0.14,
          gain: 0.22,
          detuneCents: this.randomDetune(10),
          lowpassHz: 2400,
        });
        break;
      }

      case 'cardClose': {
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: 540,
          freqEnd: 300,
          startTime: now,
          attack: 0.004,
          decay: 0.11,
          gain: 0.18,
          detuneCents: this.randomDetune(10),
          lowpassHz: 2000,
        });
        break;
      }

      case 'correct': {
        // Celebratory rising major chime (C5 -> E5 -> G5 -> C6) with warm triangle + shimmer sine
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const t = now + i * 0.072;
          const isFinal = i === notes.length - 1;
          this.playTone(ctx, {
            type: 'triangle',
            freqStart: freq,
            startTime: t,
            attack: 0.004,
            decay: isFinal ? 0.36 : 0.16,
            gain: isFinal ? 0.28 : 0.22,
            detuneCents: this.randomDetune(4),
            lowpassHz: 3400,
          });
          if (isFinal) {
            this.playTone(ctx, {
              type: 'sine',
              freqStart: freq * 1.5,
              startTime: t + 0.02,
              attack: 0.006,
              decay: 0.3,
              gain: 0.12,
              detuneCents: this.randomDetune(3),
            });
          }
        });
        break;
      }

      case 'incorrect': {
        // Gentle, encouraging descending soft tone (D4 -> A3)
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: 311.13,
          freqEnd: 293.66,
          startTime: now,
          attack: 0.005,
          decay: 0.15,
          gain: 0.22,
          detuneCents: this.randomDetune(5),
          lowpassHz: 1450,
        });
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: 233.08,
          freqEnd: 220.0,
          startTime: now + 0.105,
          attack: 0.005,
          decay: 0.21,
          gain: 0.2,
          detuneCents: this.randomDetune(5),
          lowpassHz: 1200,
        });
        break;
      }

      case 'drawTheme': {
        // Mystery draw shimmer: G4 -> B4 -> D5 -> G5
        const notes = [392.0, 493.88, 587.33, 783.99];
        notes.forEach((freq, i) => {
          this.playTone(ctx, {
            type: 'sine',
            freqStart: freq,
            startTime: now + i * 0.055,
            attack: 0.004,
            decay: i === notes.length - 1 ? 0.28 : 0.12,
            gain: 0.2,
            detuneCents: this.randomDetune(6),
          });
        });
        break;
      }

      case 'timerFinish': {
        // Clear double stage chime
        [783.99, 1046.5, 783.99, 1046.5].forEach((freq, i) => {
          this.playTone(ctx, {
            type: 'triangle',
            freqStart: freq,
            startTime: now + i * 0.14,
            attack: 0.006,
            decay: 0.34,
            gain: 0.26,
            lowpassHz: 3000,
          });
        });
        break;
      }

      case 'toggleOn': {
        this.playTone(ctx, {
          type: 'sine',
          freqStart: 520,
          freqEnd: 880,
          startTime: now,
          attack: 0.002,
          decay: 0.085,
          gain: 0.22,
          detuneCents: this.randomDetune(8),
        });
        break;
      }

      case 'toggleOff': {
        this.playTone(ctx, {
          type: 'sine',
          freqStart: 780,
          freqEnd: 420,
          startTime: now,
          attack: 0.002,
          decay: 0.085,
          gain: 0.2,
          detuneCents: this.randomDetune(8),
        });
        break;
      }

      case 'destructive': {
        this.playTone(ctx, {
          type: 'triangle',
          freqStart: 280,
          freqEnd: 165,
          startTime: now,
          attack: 0.003,
          decay: 0.14,
          gain: 0.24,
          detuneCents: this.randomDetune(8),
          lowpassHz: 1300,
        });
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();
