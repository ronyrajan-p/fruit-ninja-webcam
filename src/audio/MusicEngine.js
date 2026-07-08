// An original, MIT-licensed 8-bit/chiptune-style score and sound effects,
// synthesized live via the Web Audio API — no external audio files are
// downloaded or bundled, so there's zero licensing risk and zero added
// bundle weight, in keeping with this project's lightweight tech stack.

const TEMPO_BPM = 132;
const STEP_DURATION = 60 / TEMPO_BPM / 4; // 16th notes
const STEPS_PER_BAR = 16;

// C major pentatonic — a classic, upbeat arcade feel. `null` = rest.
const BASS_PATTERN = [
  "C3", null, "C3", null, "G2", null, "G2", null,
  "A2", null, "A2", null, "G2", null, null, null,
];
const LEAD_PATTERN = [
  "C5", null, "E5", null, "G5", null, "E5", null,
  "A5", null, "G5", null, "E5", null, "D5", null,
];

const NOTE_INDEX = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

function noteToFreq(note) {
  const match = /^([A-G]#?)(\d)$/.exec(note);
  if (!match) return 440;
  const [, name, octaveStr] = match;
  const octave = Number(octaveStr);
  const semitonesFromA4 = (octave - 4) * 12 + (NOTE_INDEX[name] - NOTE_INDEX.A);
  return 440 * 2 ** (semitonesFromA4 / 12);
}

class MusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.playing = false;
    this.step = 0;
    this.nextStepTime = 0;
    this.timerId = null;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return; // Web Audio unsupported — fail silently, game still playable

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.5;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.35;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.8;
    this.sfxGain.connect(this.masterGain);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    }
  }

  start() {
    this.ensureContext();
    if (!this.ctx || this.playing) return;
    this.playing = true;
    this.step = 0;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    this.scheduleLoop();
  }

  stop() {
    this.playing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  // Lookahead scheduler: wakes up frequently but only schedules audio events
  // slightly ahead of real time, keeping rhythm tight regardless of tab throttling.
  scheduleLoop = () => {
    if (!this.playing || !this.ctx) return;
    while (this.nextStepTime < this.ctx.currentTime + 0.12) {
      this.playStep(this.step, this.nextStepTime);
      this.nextStepTime += STEP_DURATION;
      this.step = (this.step + 1) % STEPS_PER_BAR;
    }
    this.timerId = setTimeout(this.scheduleLoop, 25);
  };

  playStep(step, time) {
    const bassNote = BASS_PATTERN[step];
    if (bassNote) this.playTone(noteToFreq(bassNote), time, STEP_DURATION * 1.8, "triangle", 0.5);

    const leadNote = LEAD_PATTERN[step];
    if (leadNote) this.playTone(noteToFreq(leadNote), time, STEP_DURATION * 0.9, "square", 0.2);
  }

  playTone(freq, time, duration, type, peakGain) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  playSlice() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const noise = this.makeNoiseBurst(0.15);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 2500;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  playBomb() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.6, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.4);

    const noise = this.makeNoiseBurst(0.3);
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    noise.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(now);
  }

  makeNoiseBurst(durationSeconds) {
    const bufferSize = Math.floor(this.ctx.sampleRate * durationSeconds);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    return source;
  }
}

export const musicEngine = new MusicEngine();
