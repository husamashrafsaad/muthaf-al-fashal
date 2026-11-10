// Web Audio API Ambient Classical Soundscape & Theatrical Museum SFX

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isAmbiencePlaying: boolean = false;
  private ambienceNodes: {
    oscillators: OscillatorNode[];
    gains: GainNode[];
    masterGain: GainNode | null;
    filter: BiquadFilterNode | null;
  } | null = null;
  private chordIntervalId: NodeJS.Timeout | null = null;
  private speechSynth: SpeechSynthesis | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.speechSynth = window.speechSynthesis;
    }
  }

  private initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ambienceNodes?.masterGain && this.ctx) {
      this.ambienceNodes.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.08,
        this.ctx.currentTime,
        0.2
      );
    }
    if (muted && this.speechSynth) {
      this.speechSynth.cancel();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  // --- AMBIENT BAROQUE / CATHEDRAL SOUNDSCAPE ---
  public startAmbience() {
    if (this.isAmbiencePlaying) return;
    try {
      const ctx = this.initContext();
      this.isAmbiencePlaying = true;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.08, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.Q.setValueAtTime(2.5, ctx.currentTime);

      // Subtle room reverb simulation using delay and feedback
      const delay = ctx.createDelay();
      delay.delayTime.setValueAtTime(0.45, ctx.currentTime);
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.35, ctx.currentTime);

      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(masterGain);

      filter.connect(masterGain);
      filter.connect(delay);
      masterGain.connect(ctx.destination);

      // Chord progression in D minor / Classical Baroque modes
      // [D, F, A, C], [G, Bb, D, F], [A, C#, E, G], [D, F, A, D]
      const chords = [
        [146.83, 220.0, 261.63, 349.23], // Dm7
        [130.81, 196.0, 233.08, 293.66], // Gm7/C
        [110.0, 164.81, 220.0, 277.18],  // A7
        [146.83, 220.0, 293.66, 349.23], // Dm
        [116.54, 174.61, 233.08, 293.66],// Bb maj7
        [123.47, 185.0, 246.94, 329.63], // Em7b5
      ];

      let chordIndex = 0;
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];

      // Create 4 voice oscillators for rich string/organ emulation
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
        oscillators.push(osc);
        gains.push(gain);
      }

      this.ambienceNodes = { oscillators, gains, masterGain, filter };

      const applyChord = (idx: number) => {
        if (!this.ctx || !this.ambienceNodes) return;
        const currentChord = chords[idx % chords.length];
        const now = this.ctx.currentTime;
        this.ambienceNodes.oscillators.forEach((osc, i) => {
          const freq = currentChord[i] || 220;
          osc.frequency.setTargetAtTime(freq, now, 1.2);
        });
        // Slowly sweep filter for breathing acoustic effect
        const targetFreq = 380 + Math.sin(idx) * 150;
        this.ambienceNodes.filter?.frequency.setTargetAtTime(targetFreq, now, 2.0);
      };

      applyChord(chordIndex);
      this.chordIntervalId = setInterval(() => {
        chordIndex++;
        applyChord(chordIndex);
      }, 5500);

    } catch (e) {
      console.warn('AudioContext auto-start blocked or unavailable', e);
    }
  }

  public stopAmbience() {
    if (this.chordIntervalId) {
      clearInterval(this.chordIntervalId);
      this.chordIntervalId = null;
    }
    if (this.ambienceNodes) {
      this.ambienceNodes.oscillators.forEach(osc => {
        try { osc.stop(); } catch {}
      });
      this.ambienceNodes = null;
    }
    this.isAmbiencePlaying = false;
  }

  // --- SOUND EFFECT: ECHOING MUSEUM FOOTSTEPS ---
  public playFootstep() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Low heel impact
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      // Noise texture for marble scuff
      const bufferSize = ctx.sampleRate * 0.08;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1200, now);
      noiseFilter.Q.setValueAtTime(3.0, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
      noise.start(now);
    } catch {}
  }

  // --- SOUND EFFECT: SOLEMN CATHEDRAL DEATH BELL ---
  public playDeathBell() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      const baseFreq = 110; // Deep A2 bell toll

      // Harmonics characteristic of a grand cathedral bronze bell
      const partials = [
        { mult: 0.5, gain: 0.35, decay: 4.5 },
        { mult: 1.0, gain: 0.5, decay: 3.8 },
        { mult: 1.5, gain: 0.25, decay: 2.8 },
        { mult: 2.76, gain: 0.2, decay: 2.0 },
        { mult: 4.07, gain: 0.15, decay: 1.4 },
        { mult: 5.4, gain: 0.08, decay: 0.9 },
      ];

      partials.forEach(p => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * p.mult, now);

        gain.gain.setValueAtTime(p.gain * 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + p.decay);
      });
    } catch {}
  }

  // --- SOUND EFFECT: FLORAL TRIBUTE SHIMMER (PRESS F) ---
  public playFloralTribute() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      // Ascending harp arpeggio: C5, E5, G5, B5, D6, E6
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];

      notes.forEach((freq, idx) => {
        const time = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.95);
      });
    } catch {}
  }

  // --- SOUND EFFECT: SPOTLIGHT CLICK ---
  public playSpotlightClick() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.04);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch {}
  }

  // --- CURATOR VOICE SYNTHESIS GUIDE ---
  public speakCurator(text: string, onEnd?: () => void, onStart?: () => void) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (this.isMuted) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    // Find distinguished British or formal English voice
    const voices = window.speechSynthesis.getVoices();
    const formalVoice = voices.find(v => 
      v.lang.includes('GB') || 
      v.name.includes('Daniel') || 
      v.name.includes('George') || 
      v.name.includes('Oliver') || 
      v.name.includes('Serena') || 
      v.name.includes('UK')
    ) || voices.find(v => v.lang.startsWith('en'));

    if (formalVoice) {
      utterance.voice = formalVoice;
    }

    utterance.rate = 0.93; // Deliberate, contemplative cadence
    utterance.pitch = 0.95; // Slightly grounded, authoritative tone

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      onEnd?.();
    };

    utterance.onerror = () => {
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  public isVoiceActive(): boolean {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      return window.speechSynthesis.speaking;
    }
    return false;
  }
}

// Global singleton instance
export const museumAudio = new MuseumAudioEngine();
