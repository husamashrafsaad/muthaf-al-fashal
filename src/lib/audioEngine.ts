// Minimalist Ambient Harmonic Engine (Warm Sine Chords & Quiet Tactile Ticks)

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = false;
  private isPlaying: boolean = false;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private intervalId: NodeJS.Timeout | null = null;

  private initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public getIsEnabled(): boolean {
    return this.isEnabled;
  }

  public toggleSound(): boolean {
    if (!this.isEnabled) {
      this.isEnabled = true;
      this.startAmbience();
    } else {
      this.isEnabled = false;
      this.stopAmbience();
    }
    return this.isEnabled;
  }

  public startAmbience() {
    if (this.isPlaying || !this.isEnabled) return;
    try {
      const ctx = this.initContext();
      this.isPlaying = true;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 2.5);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, ctx.currentTime);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);
      this.masterGain = masterGain;

      // Pure sine fifths/octaves for a warm, barely-there gallery room tone
      const chords = [
        [110.0, 164.81, 220.0, 261.63],
        [98.0, 146.83, 196.0, 246.94],
        [87.31, 130.81, 174.61, 220.0],
      ];

      let idx = 0;
      const oscs: OscillatorNode[] = [];
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(chords[0][i], ctx.currentTime);
        osc.connect(filter);
        osc.start();
        oscs.push(osc);
      }
      this.oscillators = oscs;

      this.intervalId = setInterval(() => {
        if (!this.ctx || !this.isPlaying) return;
        idx = (idx + 1) % chords.length;
        const now = this.ctx.currentTime;
        this.oscillators.forEach((osc, i) => {
          osc.frequency.setTargetAtTime(chords[idx][i], now, 3.0);
        });
      }, 9000);
    } catch {}
  }

  public stopAmbience() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.oscillators.length > 0) {
      this.oscillators.forEach((o) => {
        try {
          o.stop();
        } catch {}
      });
      this.oscillators = [];
    }
    this.isPlaying = false;
  }

  public playTick() {
    if (!this.isEnabled) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {}
  }

  public playRespectNote() {
    if (!this.isEnabled) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      [293.66, 440.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.06, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + 1.15);
      });
    } catch {}
  }
}

export const museumAudio = new MuseumAudioEngine();
