import type { Pillar } from "@/lib/profile";

type LabFilter = "all" | Pillar;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noteBus: GainNode | null = null;
let delaySend: GainNode | null = null;
let airBand: BiquadFilterNode | null = null;
let padFilter: BiquadFilterNode | null = null;
let motionPan: StereoPannerNode | null = null;
let focusOsc: OscillatorNode | null = null;
let focusGain: GainNode | null = null;
let started = false;
let muted = true;
let schedulerId = 0;
let nextEvent = 0;
let degree = 4;
let eventsUntilScan = 5;

const SCALE = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 987.77];
const STEPS = [-2, -1, -1, 0, 1, 1, 1, 2];

const ARPS: Record<Pillar, number[]> = {
  ai: [830.61, 1046.5, 1318.51],
  three: [659.25, 830.61, 987.77],
  audio: [523.25, 659.25, 783.99],
};

function audioCtor() {
  return window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
}

function noiseBuffer(audio: AudioContext, seconds: number) {
  const length = Math.floor(audio.sampleRate * seconds);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function impulse(audio: AudioContext, seconds = 1.8, decay = 2.6) {
  const length = Math.floor(audio.sampleRate * seconds);
  const buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay;
    }
  }
  return buffer;
}

function connectEnded(nodes: AudioNode[], sources: AudioScheduledSourceNode[]) {
  const last = sources[sources.length - 1];
  if (!last) return;
  last.onended = () => {
    for (const node of nodes) node.disconnect();
    for (const source of sources) source.disconnect();
  };
}

function buildGraph(audio: AudioContext, dest: GainNode) {
  const hpf = audio.createBiquadFilter();
  hpf.type = "highpass";
  hpf.frequency.value = 160;
  hpf.Q.value = 0.65;

  const comp = audio.createDynamicsCompressor();
  comp.threshold.value = -22;
  comp.knee.value = 18;
  comp.ratio.value = 2.4;
  comp.attack.value = 0.02;
  comp.release.value = 0.25;

  const pan = audio.createStereoPanner();
  motionPan = pan;
  hpf.connect(pan);
  pan.connect(comp);
  comp.connect(dest);

  const bus = audio.createGain();
  bus.gain.value = 1;
  bus.connect(hpf);
  noteBus = bus;

  const send = audio.createGain();
  send.gain.value = 0.28;
  delaySend = send;

  const delay = audio.createDelay(1.2);
  delay.delayTime.value = 0.34;
  const delayFilter = audio.createBiquadFilter();
  delayFilter.type = "lowpass";
  delayFilter.frequency.value = 2200;
  const feedback = audio.createGain();
  feedback.gain.value = 0.32;
  send.connect(delay);
  delay.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delay);
  delayFilter.connect(hpf);

  const verb = audio.createConvolver();
  verb.buffer = impulse(audio);
  const verbGain = audio.createGain();
  verbGain.gain.value = 0.22;
  bus.connect(verb);
  send.connect(verb);
  verb.connect(verbGain);
  verbGain.connect(hpf);

  buildAir(audio, hpf);
  buildPad(audio, hpf);
}

function buildAir(audio: AudioContext, dest: AudioNode) {
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer(audio, 2.4);
  src.loop = true;

  const band = audio.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 2400;
  band.Q.value = 0.9;
  airBand = band;

  const airGain = audio.createGain();
  airGain.gain.value = 0.012;

  const lfo = audio.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.05;
  const lfoGain = audio.createGain();
  lfoGain.gain.value = 1400;
  lfo.connect(lfoGain);
  lfoGain.connect(band.frequency);

  src.connect(band);
  band.connect(airGain);
  airGain.connect(dest);
  src.start();
  lfo.start();
}

function buildPad(audio: AudioContext, dest: AudioNode) {
  const mix = audio.createGain();
  mix.gain.value = 0.0001;

  const a = audio.createOscillator();
  a.type = "sine";
  a.frequency.value = 659.25;
  const b = audio.createOscillator();
  b.type = "sine";
  b.frequency.value = 662.1;
  const c = audio.createOscillator();
  c.type = "sine";
  c.frequency.value = 987.77;

  const ha = audio.createGain();
  ha.gain.value = 0.55;
  const hb = audio.createGain();
  hb.gain.value = 0.4;
  const hc = audio.createGain();
  hc.gain.value = 0.18;

  a.connect(ha);
  b.connect(hb);
  c.connect(hc);
  ha.connect(mix);
  hb.connect(mix);
  hc.connect(mix);

  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  filter.Q.value = 0.5;
  padFilter = filter;
  mix.connect(filter);
  filter.connect(dest);

  const drone = audio.createOscillator();
  drone.type = "sine";
  drone.frequency.value = 659.25;
  const droneGain = audio.createGain();
  droneGain.gain.value = 0.0001;
  drone.connect(droneGain);
  droneGain.connect(dest);
  drone.start();
  focusOsc = drone;
  focusGain = droneGain;

  const now = audio.currentTime;
  mix.gain.setValueAtTime(0.0001, now);
  mix.gain.exponentialRampToValueAtTime(0.016, now + 4);

  const breathe = audio.createOscillator();
  breathe.type = "sine";
  breathe.frequency.value = 0.035;
  const breatheGain = audio.createGain();
  breatheGain.gain.value = 0.014;
  breathe.connect(breatheGain);
  breatheGain.connect(mix.gain);

  const drift = audio.createOscillator();
  drift.type = "sine";
  drift.frequency.value = 0.07;
  const driftGain = audio.createGain();
  driftGain.gain.value = 1.6;
  drift.connect(driftGain);
  driftGain.connect(a.frequency);

  a.start();
  b.start();
  c.start();
  breathe.start();
  drift.start();
}

function playTone(freq: number, when: number, dur: number, peak: number, pan: number) {
  if (!ctx || !noteBus || !delaySend) return;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, when);
  const harm = ctx.createOscillator();
  harm.type = "sine";
  harm.frequency.setValueAtTime(freq * 2.003, when);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(peak, when + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  const harmGain = ctx.createGain();
  harmGain.gain.value = 0.14;

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(pan, when);

  osc.connect(env);
  harm.connect(harmGain);
  harmGain.connect(env);
  env.connect(panner);
  panner.connect(noteBus);
  panner.connect(delaySend);

  osc.start(when);
  harm.start(when);
  osc.stop(when + dur + 0.04);
  harm.stop(when + dur + 0.04);
  connectEnded([env, harmGain, panner], [osc, harm]);
}

function playScan(when: number) {
  if (!ctx || !noteBus) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, 0.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 8;
  filter.frequency.setValueAtTime(420, when);
  filter.frequency.exponentialRampToValueAtTime(2800, when + 0.22);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(0.045, when + 0.03);
  env.gain.exponentialRampToValueAtTime(0.0001, when + 0.28);
  src.connect(filter);
  filter.connect(env);
  env.connect(noteBus);
  src.start(when);
  src.stop(when + 0.3);
  connectEnded([filter, env], [src]);
}

function nextPitch() {
  const step = STEPS[(Math.random() * STEPS.length) | 0] ?? 1;
  degree = Math.max(0, Math.min(SCALE.length - 1, degree + step));
  return SCALE[degree] ?? 659.25;
}

function scheduleEvent(when: number) {
  eventsUntilScan -= 1;
  if (eventsUntilScan <= 0) {
    playScan(when);
    eventsUntilScan = 4 + ((Math.random() * 5) | 0);
    return;
  }
  if (Math.random() < 0.3) return;

  const freq = nextPitch();
  const pan = Math.random() * 1.6 - 0.8;
  const dur = 1.4 + Math.random() * 1.8;
  playTone(freq, when, dur, 0.055 + Math.random() * 0.025, pan);

  if (Math.random() < 0.18) {
    const fifth = freq * 1.498;
    playTone(fifth, when + 0.04, dur * 0.85, 0.028, pan * -0.6);
  }
}

function schedulerTick() {
  if (!ctx || muted) return;
  const horizon = ctx.currentTime + 1.25;
  while (nextEvent < horizon) {
    scheduleEvent(nextEvent);
    nextEvent += 1.6 + Math.random() * 2.6;
  }
  schedulerId = window.setTimeout(schedulerTick, 120);
}

function startScheduler() {
  if (!ctx || muted || schedulerId) return;
  nextEvent = ctx.currentTime + 0.9;
  schedulerTick();
}

function stopScheduler() {
  if (schedulerId) {
    window.clearTimeout(schedulerId);
    schedulerId = 0;
  }
}

function onVisibility() {
  if (document.visibilityState === "visible") void ctx?.resume();
}

export function startLabAudio() {
  const Ctor = audioCtor();
  if (!Ctor) return;
  if (started) {
    void ctx?.resume();
    muted = false;
    startScheduler();
    return;
  }

  ctx = new Ctor({ latencyHint: "playback" });
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  buildGraph(ctx, master);

  started = true;
  muted = false;
  void ctx.resume();
  const t = ctx.currentTime;
  master.gain.setValueAtTime(0.0001, t);
  master.gain.exponentialRampToValueAtTime(1, t + 2.2);
  document.addEventListener("visibilitychange", onVisibility);
  startScheduler();
}

export function setLabAudioMuted(next: boolean) {
  muted = next;
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(next ? 0.0001 : 1, t, 0.08);
  if (next) stopScheduler();
  else {
    void ctx.resume();
    startScheduler();
  }
}

export function cueLabSelect(pillar: Pillar) {
  if (!ctx || muted) return;
  void ctx.resume();
  const notes = ARPS[pillar];
  const t = ctx.currentTime + 0.02;
  notes.forEach((freq, i) => {
    playTone(freq, t + i * 0.11, 0.95, 0.07 - i * 0.012, (i - 1) * 0.35);
  });
}

const FILTER_CUT: Record<LabFilter, number> = {
  all: 1400,
  ai: 2400,
  three: 1100,
  audio: 680,
};

export function cueLabFilter(filter: LabFilter) {
  if (!ctx || muted) return;
  void ctx.resume();
  playScan(ctx.currentTime + 0.02);
  if (padFilter) padFilter.frequency.setTargetAtTime(FILTER_CUT[filter], ctx.currentTime, 0.12);
}

export function setLabMotion(distance: number, azimuth: number) {
  if (!ctx || muted || !airBand || !padFilter || !motionPan) return;
  const t = ctx.currentTime;
  const dist = Math.min(14, Math.max(4.5, distance));
  airBand.frequency.setTargetAtTime(1400 + dist * 80, t, 0.25);
  motionPan.pan.setTargetAtTime(Math.sin(azimuth) * 0.42, t, 0.18);
}

export function setLabFocus(pillar: Pillar | null) {
  if (!ctx || !focusOsc || !focusGain) return;
  const t = ctx.currentTime;
  if (!pillar) {
    focusGain.gain.setTargetAtTime(0.0001, t, 0.15);
    return;
  }
  focusOsc.frequency.setTargetAtTime(ARPS[pillar][0] ?? 659.25, t, 0.08);
  if (!muted) focusGain.gain.setTargetAtTime(0.028, t, 0.12);
}
