// src/utils/audio.js

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = true; // Muted by default until user toggles sound on
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (!muted) {
      this.init();
      this.playBlip(660, 0.06);
    }
  }

  isMuted() {
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.08, type = 'square', volume = 0.06, delay = 0 }) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  // Subtle low-end footstep thud when walking across tiles
  playStep() {
    const pitch = 115 + Math.random() * 25;
    this.playTone({
      freq: pitch,
      endFreq: 55,
      duration: 0.045,
      type: 'triangle',
      volume: 0.04,
    });
  }

  // UI hover / button click blip
  playBlip(freq = 520, duration = 0.05) {
    this.playTone({
      freq,
      endFreq: freq * 1.15,
      duration,
      type: 'square',
      volume: 0.045,
    });
  }

  // Rising arpeggio when inspecting a landmark or shrine
  playInspect() {
    this.playTone({ freq: 392, duration: 0.06, type: 'square', volume: 0.05, delay: 0 });
    this.playTone({ freq: 523.25, duration: 0.06, type: 'square', volume: 0.05, delay: 0.05 });
    this.playTone({ freq: 659.25, duration: 0.1, type: 'square', volume: 0.055, delay: 0.1 });
  }

  // Descending / ascending mechanical hum for the geothermal elevator
  playElevator(descending = true) {
    this.playTone({
      freq: descending ? 260 : 120,
      endFreq: descending ? 95 : 310,
      duration: 0.35,
      type: 'sawtooth',
      volume: 0.045,
    });
  }

  // Classic coin / copy confirmation chime
  playChime() {
    this.playTone({ freq: 987.77, duration: 0.07, type: 'square', volume: 0.05, delay: 0 });
    this.playTone({ freq: 1318.51, duration: 0.18, type: 'square', volume: 0.05, delay: 0.07 });
  }
}

export const retroAudio = new RetroAudioEngine();