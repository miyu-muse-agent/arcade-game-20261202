// EMBER RUSH — sound. Every sound is synthesized live with WebAudio:
// no audio files, no network, just oscillators and a little noise.

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.enabled = true;
  }

  // Browsers only let audio start after a gesture, so the first click or
  // key press builds the context lazily.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.context.destination);
  }

  tone({ frequency = 440, endFrequency = null, duration = 0.12, type = 'sine', volume = 1, delay = 0 }) {
    if (!this.context || !this.enabled) return;
    const now = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  // A short burst of filtered noise, used for hits and explosions.
  noise({ duration = 0.25, volume = 0.8, lowpass = 1200 }) {
    if (!this.context || !this.enabled) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  pickup(multiplier) {
    // Pitch climbs with the combo, so a hot streak sounds like one.
    const base = 520 + Math.min(multiplier, 5) * 70;
    this.tone({ frequency: base, endFrequency: base * 1.5, duration: 0.1, type: 'triangle', volume: 0.9 });
    this.tone({ frequency: base * 2, duration: 0.08, type: 'sine', volume: 0.35, delay: 0.04 });
  }

  hotPickup(multiplier) {
    const base = 620 + Math.min(multiplier, 5) * 70;
    this.tone({ frequency: base, endFrequency: base * 1.6, duration: 0.12, type: 'triangle', volume: 1 });
    this.tone({ frequency: base * 1.5, endFrequency: base * 2.2, duration: 0.12, type: 'sine', volume: 0.5, delay: 0.05 });
  }

  novaPickup() {
    [880, 1108, 1318, 1760].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.16, type: 'sine', volume: 0.6, delay: i * 0.06 });
    });
  }

  nearMiss() {
    this.tone({ frequency: 300, endFrequency: 900, duration: 0.14, type: 'sawtooth', volume: 0.25 });
  }

  hit() {
    this.noise({ duration: 0.3, volume: 1, lowpass: 900 });
    this.tone({ frequency: 160, endFrequency: 40, duration: 0.35, type: 'square', volume: 0.7 });
  }

  waveStart() {
    [523, 659, 784].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.14, type: 'triangle', volume: 0.55, delay: i * 0.07 });
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.28, type: 'triangle', volume: 0.6, delay: i * 0.16 });
    });
  }

  start() {
    [262, 392, 523, 784].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.12, type: 'triangle', volume: 0.5, delay: i * 0.05 });
    });
  }
}
