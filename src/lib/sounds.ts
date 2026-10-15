"use client";

/**
 * Tiny synthesized UI sounds — no audio files, generated with Web Audio API.
 * Created lazily on the first user gesture (browser autoplay rules).
 */

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08,
  delay = 0
) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const start = ac.currentTime + delay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration);
}

/**
 * Real-feeling button click: a 12ms noise snap + a low thump,
 * like a mechanical switch. Synthesized — no audio files.
 */
export function playClick() {
  const ac = audio();
  if (!ac) return;

  // sharp noise snap
  const length = Math.floor(ac.sampleRate * 0.012);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
  }
  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ac.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 2400;
  bandpass.Q.value = 0.8;

  const noiseGain = ac.createGain();
  noiseGain.gain.setValueAtTime(0.12, ac.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.03);

  noise.connect(bandpass).connect(noiseGain).connect(ac.destination);
  noise.start();

  // low thump right after — the "press"
  tone(160, 0.04, "sine", 0.1);
}

/** cheerful pop for copy/actions */
export function playPop() {
  tone(880, 0.08, "sine", 0.08);
  tone(1320, 0.06, "sine", 0.04, 0.04);
}

/** two-note success chime */
export function playSuccess() {
  tone(660, 0.12, "sine", 0.09);
  tone(990, 0.18, "sine", 0.09, 0.1);
}

/** soft low buzz for errors */
export function playError() {
  tone(220, 0.15, "sawtooth", 0.05);
}
