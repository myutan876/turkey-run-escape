// Gobble Dash — every sound is synthesized with WebAudio: no audio files,
// no network, just oscillators and noise shaped into gobbles, thuds and jingles.
export function createSoundBank() {
  let context = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  // A tiny autumn fiddle-ish tune, one note at a time on a triangle wave.
  const TUNE = [
    [523, 0.22], [659, 0.22], [784, 0.22], [659, 0.22],
    [587, 0.22], [523, 0.22], [587, 0.44], [0, 0.22],
    [523, 0.22], [659, 0.22], [880, 0.22], [784, 0.22],
    [659, 0.22], [587, 0.22], [523, 0.66], [0, 0.22],
  ];

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noiseBurst(seconds, volume, lowpass) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  }

  return {
    unlock() { ensureContext(); },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopMusic();
      return muted;
    },
    get muted() { return muted; },

    gobble() {
      // A turkey's gobble: three fast descending squawks.
      tone(420, 0.09, 'square', 0.12, 0, 260);
      tone(380, 0.09, 'square', 0.12, 0.1, 240);
      tone(340, 0.14, 'square', 0.12, 0.2, 200);
    },
    jump() { tone(280, 0.16, 'sine', 0.14, 0, 520); },
    dash() { noiseBurst(0.18, 0.16, 2400); },
    pickup(combo) {
      const base = 660 + Math.min(combo, 8) * 40;
      tone(base, 0.1, 'triangle', 0.16);
      tone(base * 1.5, 0.14, 'triangle', 0.14, 0.07);
    },
    feather() {
      tone(880, 0.12, 'sine', 0.16);
      tone(1174, 0.12, 'sine', 0.16, 0.09);
      tone(1568, 0.2, 'sine', 0.16, 0.18);
    },
    stumble() {
      noiseBurst(0.22, 0.22, 900);
      tone(180, 0.25, 'sawtooth', 0.12, 0, 90);
    },
    spotted() {
      // The farmer's alarm: two sharp blasts.
      tone(740, 0.12, 'square', 0.14);
      tone(740, 0.18, 'square', 0.14, 0.16);
    },
    caught() {
      tone(392, 0.25, 'sawtooth', 0.16, 0, 196);
      tone(311, 0.25, 'sawtooth', 0.16, 0.24, 155);
      tone(233, 0.5, 'sawtooth', 0.16, 0.48, 116);
    },
    escaped() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((freq, i) => tone(freq, 0.3, 'triangle', 0.16, i * 0.12));
    },
    startMusic() {
      if (musicTimer || muted) return;
      ensureContext();
      musicTimer = window.setInterval(() => {
        if (muted) return;
        const [freq, seconds] = TUNE[musicStep % TUNE.length];
        musicStep += 1;
        if (freq > 0) tone(freq, seconds, 'triangle', 0.045);
      }, 220);
    },
    stopMusic() {
      if (musicTimer) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
