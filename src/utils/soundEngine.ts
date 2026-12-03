import { AnswerPoints } from '../data/cases';

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private unlocked = false;
  private pendingScoreTimer: number | null = null;
  private activeOscillators: Set<OscillatorNode> = new Set();

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.cancelPending();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Call on a direct user click/tap to unlock Web Audio on desktop and mobile browsers.
   */
  public unlock(): void {
    this.unlocked = true;
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Ignore resume errors if browser blocks audio
      });
    }
  }

  public cancelPending(): void {
    if (this.pendingScoreTimer !== null) {
      window.clearTimeout(this.pendingScoreTimer);
      this.pendingScoreTimer = null;
    }
  }

  private canPlay(): AudioContext | null {
    if (!this.enabled || !this.unlocked) return null;
    const ctx = this.getContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  private playTone(
    ctx: AudioContext,
    options: {
      frequency: number;
      endFrequency?: number;
      startOffset: number;
      duration: number;
      volume: number;
      type?: OscillatorType;
    },
  ): void {
    try {
      const now = ctx.currentTime + options.startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = options.type ?? 'sine';
      osc.frequency.setValueAtTime(options.frequency, now);
      if (options.endFrequency && options.endFrequency !== options.frequency) {
        osc.frequency.exponentialRampToValueAtTime(
          options.endFrequency,
          now + options.duration,
        );
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(options.volume, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      this.activeOscillators.add(osc);
      osc.onended = () => {
        this.activeOscillators.delete(osc);
        osc.disconnect();
        gain.disconnect();
      };

      osc.start(now);
      osc.stop(now + options.duration + 0.02);
    } catch {
      // Fail gracefully on unsupported audio devices
    }
  }

  /**
   * Short, recognizable incoming chat bubble pop (WhatsApp-style, gentle).
   */
  public playWhatsAppIncoming(): void {
    this.cancelPending();
    const ctx = this.canPlay();
    if (!ctx) return;

    this.playTone(ctx, {
      frequency: 580,
      endFrequency: 720,
      startOffset: 0,
      duration: 0.085,
      volume: 0.09,
      type: 'sine',
    });
    this.playTone(ctx, {
      frequency: 860,
      endFrequency: 940,
      startOffset: 0.075,
      duration: 0.11,
      volume: 0.085,
      type: 'sine',
    });
  }

  /**
   * Subtle outgoing chat send pop (distinct from incoming).
   */
  public playWhatsAppOutgoing(): void {
    const ctx = this.canPlay();
    if (!ctx) return;

    this.playTone(ctx, {
      frequency: 440,
      endFrequency: 620,
      startOffset: 0,
      duration: 0.095,
      volume: 0.075,
      type: 'triangle',
    });
  }

  /**
   * Warm desktop mail notification chime (distinct from WhatsApp).
   */
  public playEmailIncoming(): void {
    this.cancelPending();
    const ctx = this.canPlay();
    if (!ctx) return;

    this.playTone(ctx, {
      frequency: 493.88, // B4
      startOffset: 0,
      duration: 0.19,
      volume: 0.08,
      type: 'sine',
    });
    this.playTone(ctx, {
      frequency: 739.99, // F#5
      startOffset: 0.11,
      duration: 0.28,
      volume: 0.085,
      type: 'sine',
    });
  }

  /**
   * Subtle email sent swoop-chime (distinct from WhatsApp outgoing & email incoming).
   */
  public playEmailOutgoing(): void {
    const ctx = this.canPlay();
    if (!ctx) return;

    this.playTone(ctx, {
      frequency: 360,
      endFrequency: 520,
      startOffset: 0,
      duration: 0.13,
      volume: 0.07,
      type: 'sine',
    });
    this.playTone(ctx, {
      frequency: 520,
      endFrequency: 640,
      startOffset: 0.08,
      duration: 0.11,
      volume: 0.055,
      type: 'triangle',
    });
  }

  /**
   * Score feedback sound:
   * -1: soft low descending gentle tone (never harsh or alarming)
   *  1: calm neutral chime
   *  3: clear bright positive rising chime
   */
  public playScoreSound(points: AnswerPoints): void {
    const ctx = this.canPlay();
    if (!ctx) return;

    if (points === 3) {
      this.playTone(ctx, {
        frequency: 523.25, // C5
        startOffset: 0,
        duration: 0.11,
        volume: 0.085,
        type: 'sine',
      });
      this.playTone(ctx, {
        frequency: 659.25, // E5
        startOffset: 0.09,
        duration: 0.12,
        volume: 0.085,
        type: 'sine',
      });
      this.playTone(ctx, {
        frequency: 783.99, // G5
        startOffset: 0.18,
        duration: 0.22,
        volume: 0.09,
        type: 'sine',
      });
      return;
    }

    if (points === 1) {
      this.playTone(ctx, {
        frequency: 440, // A4 calm neutral note
        startOffset: 0,
        duration: 0.16,
        volume: 0.075,
        type: 'sine',
      });
      this.playTone(ctx, {
        frequency: 493.88, // B4 gentle lift
        startOffset: 0.12,
        duration: 0.16,
        volume: 0.055,
        type: 'sine',
      });
      return;
    }

    // points === -1: soft, gentle low two-note cue (non-alarming)
    this.playTone(ctx, {
      frequency: 293.66, // D4
      startOffset: 0,
      duration: 0.14,
      volume: 0.075,
      type: 'triangle',
    });
    this.playTone(ctx, {
      frequency: 246.94, // B3
      startOffset: 0.13,
      duration: 0.22,
      volume: 0.075,
      type: 'sine',
    });
  }

  /**
   * Plays outgoing send sound first, then score feedback sound sequentially without overlap.
   */
  public playSentThenScore(
    channel: 'whatsapp' | 'email',
    points: AnswerPoints,
  ): void {
    this.cancelPending();
    if (!this.enabled || !this.unlocked) return;

    if (channel === 'whatsapp') {
      this.playWhatsAppOutgoing();
    } else {
      this.playEmailOutgoing();
    }

    const delayMs = channel === 'whatsapp' ? 230 : 270;
    this.pendingScoreTimer = window.setTimeout(() => {
      this.pendingScoreTimer = null;
      this.playScoreSound(points);
    }, delayMs);
  }

  /**
   * Tiny pleasant click when the user turns sound ON via the toggle button.
   */
  public playToggleOnCue(): void {
    const ctx = this.canPlay();
    if (!ctx) return;

    this.playTone(ctx, {
      frequency: 587.33,
      startOffset: 0,
      duration: 0.09,
      volume: 0.065,
      type: 'sine',
    });
  }
}

export const soundEngine = new SoundEngine();
