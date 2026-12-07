// audio.js — every sound is synthesised with WebAudio: no audio files, no
// network. Waves murmur under everything; clicks, gears, a match strike and
// the lamp's low hum answer the player's actions.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.waveNodes = null;
  }

  // Browsers only let audio start after a user gesture; call from the first
  // click or key press, then everything else is free.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startWaves();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.waveNodes) this.waveNodes.gain.gain.value = this.muted ? 0 : 0.05;
    return this.muted;
  }

  // The sea, forever: looped brown noise through a low-pass filter, breathing
  // slowly in and out like a swell.
  startWaves() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    lfo.start();
    this.waveNodes = { gain };
  }

  blip(freq = 660, dur = 0.07, type = 'sine', vol = 0.12) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  click() { this.blip(520, 0.06, 'triangle', 0.1); }

  // A wrong move: two low notes, Mara sighing in harmony.
  wrong() {
    this.blip(220, 0.12, 'sine', 0.1);
    setTimeout(() => this.blip(174, 0.16, 'sine', 0.09), 90);
  }

  // The chest lock: a clunk, a scrape, then a bright catch.
  gear() {
    this.blip(140, 0.1, 'square', 0.07);
    setTimeout(() => this.blip(90, 0.14, 'square', 0.06), 110);
    setTimeout(() => this.blip(880, 0.1, 'sine', 0.1), 260);
  }

  // A match: a short noise burst, then a warm low flare.
  match() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    const gain = ctx.createGain();
    gain.gain.value = 0.22;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    setTimeout(() => this.blip(196, 0.5, 'sine', 0.06), 120);
  }

  // The lamp catching: a rising chord, then the hum of the lit lens.
  chime() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.blip(f, 0.4, 'sine', 0.09), i * 110));
  }

  oil() {
    this.blip(330, 0.1, 'sine', 0.08);
    setTimeout(() => this.blip(415, 0.12, 'sine', 0.08), 100);
  }
}
