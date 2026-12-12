/**
 * Generative ambient soundtrack + UI sound effects, built entirely with the Web Audio API (no audio files).
 *
 *  - Pad: detuned saw chords through a slowly breathing low-pass filter, into a long synthetic reverb.
 *  - Bass: soft sine + triangle drone on the chord root.
 *  - Bells: FM "crystal" notes that wander a D-minor pentatonic scale, echoed by a ping-pong-ish delay.
 *  - Wind: band-passed noise drifting in the background.
 *
 * Scrolling raises the "intensity" (filter opens, bells get busier); chapter changes in the intro
 * trigger a whoosh and jump the harmony. Off by default; the choice is remembered in localStorage.
 */

const KEY = "sound";
const BPM = 72;
const EIGHTH = 60 / BPM / 2;
const BARS_PER_CHORD = 4;

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// D minor, cinematic voicings: bass note + upper pad notes (MIDI).
const CHORDS: { bass: number; pad: number[] }[] = [
  { bass: 38, pad: [53, 57, 60, 64] }, // Dm9
  { bass: 34, pad: [50, 57, 62, 64] }, // Bbmaj9(#11)
  { bass: 41, pad: [57, 60, 64, 67] }, // Fmaj9
  { bass: 36, pad: [52, 57, 62, 67] }, // C6/9
  { bass: 43, pad: [53, 58, 62, 69] }, // Gm9
  { bass: 45, pad: [50, 55, 57, 64] }, // A7sus4
];
const PROGRESSION = [0, 1, 2, 3, 0, 1, 4, 5];
/** Which chord each intro chapter lands on. */
const CHAPTER_CHORD = [0, 2, 3, 1, 4, 2, 3, 5];
const SCALE = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]; // D minor pentatonic, D4..F6

type Voice = { stop: (t: number) => void };
type Listener = () => void;

class SpaceAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private reverb!: ConvolverNode;
  private delayIn!: GainNode;
  private padFilter!: BiquadFilterNode;
  private padBus!: GainNode;
  private bellBus!: GainNode;
  private wind!: GainNode;
  private noise!: AudioBuffer;

  private on = false;
  private armed = false;
  private listeners = new Set<Listener>();
  private voices: Voice[] = [];
  private timer: ReturnType<typeof setInterval> | undefined;
  private nextNote = 0;
  private step = 0;
  private prog = 0;
  private chord = 0;
  private melody = 5;
  private intensity = 0;
  private lastY = 0;
  private lastBlip = 0;
  private hovered: Element | null = null;

  // ---- public API ----
  get enabled() {
    return this.on;
  }

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = () => this.on;

  /** Called once on mount: if the visitor left sound on last time, start on their first interaction. */
  init() {
    if (this.armed || typeof window === "undefined") return;
    this.armed = true;
    document.addEventListener("visibilitychange", this.onVisibility);
    document.addEventListener("pointerover", this.onHover, { passive: true });
    document.addEventListener("click", this.onClick, { passive: true });
    window.addEventListener("scroll", this.onScroll, { passive: true });
    if (localStorage.getItem(KEY) === "on") {
      const go = (e: Event) => {
        // Let the toggle's own click handler win.
        if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
        remove();
        if (!this.on) this.start();
      };
      const remove = () => ["pointerdown", "keydown", "touchend"].forEach((t) => window.removeEventListener(t, go, true));
      ["pointerdown", "keydown", "touchend"].forEach((t) => window.addEventListener(t, go, true));
    }
  }

  toggle() {
    if (this.on) this.stop();
    else this.start();
  }

  start() {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    void ctx.resume();
    this.on = true;
    localStorage.setItem(KEY, "on");
    this.emit();

    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.9, now + 2.5);

    if (!this.voices.length) this.setChord(this.chord, now);
    this.nextNote = now + 0.15;
    clearInterval(this.timer);
    this.timer = setInterval(this.tick, 50);
  }

  stop() {
    this.on = false;
    localStorage.setItem(KEY, "off");
    this.emit();
    clearInterval(this.timer);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.setTargetAtTime(0, now, 0.25);
    setTimeout(() => {
      if (!this.on) void this.ctx?.suspend();
    }, 1600);
  }

  /** The intro moved to a new chapter. */
  chapter(k: number) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.whoosh(t);
    const c = CHAPTER_CHORD[k % CHAPTER_CHORD.length];
    if (c !== this.chord) this.setChord(c, t + 0.15);
    this.step = 0;
  }

  // ---- graph ----
  private build() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC({ latencyHint: "playback" });
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 24;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.35;
    comp.connect(ctx.destination);

    this.master = this.gain(0, comp);
    this.music = this.gain(1, this.master);
    this.sfx = this.gain(0.8, this.master);

    // Long, dark synthetic hall.
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(5.5, 2.8);
    this.reverb.connect(this.gain(0.6, this.master));

    // Dotted-eighth echo with damped feedback.
    this.delayIn = ctx.createGain();
    const delay = ctx.createDelay(2);
    delay.delayTime.value = EIGHTH * 1.5;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 2400;
    const fb = this.gain(0.38, delay);
    this.delayIn.connect(delay);
    delay.connect(damp);
    damp.connect(fb);
    const delayOut = this.gain(0.45, this.music);
    damp.connect(delayOut);
    delayOut.connect(this.reverb);

    // Pad bus: breathing low-pass.
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = "lowpass";
    this.padFilter.frequency.value = 650;
    this.padFilter.Q.value = 0.6;
    this.lfo(0.045, 240, this.padFilter.frequency);
    this.padBus = this.gain(0.55, this.music);
    this.padFilter.connect(this.padBus);
    this.padBus.connect(this.gain(0.7, this.reverb));

    this.bellBus = this.gain(0.9, this.music);
    this.bellBus.connect(this.gain(0.55, this.delayIn));
    this.bellBus.connect(this.gain(0.6, this.reverb));

    // Noise: shared by the wind bed and the whoosh.
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const wind = ctx.createBufferSource();
    wind.buffer = this.noise;
    wind.loop = true;
    wind.playbackRate.value = 0.5;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 0.9;
    this.lfo(0.031, 520, bp.frequency);
    this.wind = this.gain(0.03, this.reverb);
    wind.connect(bp);
    bp.connect(this.wind);
    bp.connect(this.gain(0.012, this.music));
    wind.start();
  }

  private gain(v: number, to?: AudioNode) {
    const g = this.ctx!.createGain();
    g.gain.value = v;
    if (to) g.connect(to);
    return g;
  }

  private lfo(rate: number, depth: number, param: AudioParam) {
    const o = this.ctx!.createOscillator();
    o.frequency.value = rate;
    const g = this.gain(depth);
    g.connect(param);
    o.connect(g);
    o.start();
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  // ---- music ----
  private setChord(idx: number, t: number) {
    const ctx = this.ctx!;
    this.chord = idx;
    this.voices.forEach((v) => v.stop(t));
    const { bass, pad } = CHORDS[idx];
    const next: Voice[] = [];

    for (const n of pad) {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = midi(n);
        o.detune.value = det + (Math.random() * 4 - 2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.032, t + 3.2);
        o.connect(g);
        g.connect(this.padFilter);
        o.start(t);
        next.push(this.voice(o, g, 3.5));
      }
    }
    const sub: [OscillatorType, number, number][] = [
      ["sine", bass, 0.16],
      ["triangle", bass + 12, 0.035],
    ];
    for (const [type, n, level] of sub) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = midi(n);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + 2.5);
      o.connect(g);
      g.connect(this.music);
      o.start(t);
      next.push(this.voice(o, g, 3));
    }
    this.voices = next;
  }

  private voice(o: OscillatorNode, g: GainNode, release: number): Voice {
    return {
      stop: (t) => {
        g.gain.cancelScheduledValues(t);
        g.gain.setTargetAtTime(0, t, release / 4);
        o.stop(t + release + 0.5);
      },
    };
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.on) return;
    // Scroll energy decays back to calm.
    this.intensity *= 0.94;
    const now = ctx.currentTime;
    this.padFilter.frequency.setTargetAtTime(620 + this.intensity * 1700, now, 0.5);
    this.wind.gain.setTargetAtTime(0.03 + this.intensity * 0.05, now, 0.5);

    while (this.nextNote < now + 0.3) {
      this.schedule(this.nextNote);
      this.nextNote += EIGHTH;
    }
  };

  private schedule(t: number) {
    const s = this.step++;
    if (s > 0 && s % (BARS_PER_CHORD * 8) === 0) {
      this.prog = (this.prog + 1) % PROGRESSION.length;
      this.setChord(PROGRESSION[this.prog], t);
    }
    const downbeat = s % 8 === 0;
    const p = downbeat ? 0.6 : 0.14 + this.intensity * 0.45;
    if (Math.random() > p) return;

    // Melody wanders by small steps; downbeats snap to a chord tone.
    this.melody = Math.max(0, Math.min(SCALE.length - 1, this.melody + Math.round((Math.random() - 0.5) * 4)));
    let note = SCALE[this.melody];
    if (downbeat) {
      const tones = CHORDS[this.chord].pad.flatMap((n) => [n + 12, n + 24]);
      note = tones.reduce((a, b) => (Math.abs(b - note) < Math.abs(a - note) ? b : a));
    }
    const swing = s % 2 ? EIGHTH * 0.08 : 0;
    this.bell(note, t + swing, downbeat ? 0.085 : 0.05 + Math.random() * 0.03);
  }

  private bell(note: number, t: number, vel: number) {
    const ctx = this.ctx!;
    const f = midi(note);
    const car = ctx.createOscillator();
    car.frequency.value = f;
    const mod = ctx.createOscillator();
    mod.frequency.value = f * 2.001;
    const idx = ctx.createGain();
    idx.gain.setValueAtTime(f * 1.4, t);
    idx.gain.exponentialRampToValueAtTime(f * 0.02, t + 1.2);
    mod.connect(idx);
    idx.connect(car.frequency);

    const shimmer = ctx.createOscillator();
    shimmer.frequency.value = f * 4.01;
    const sg = this.gain(0.12);
    shimmer.connect(sg);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    car.connect(env);
    sg.connect(env);

    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.2 - 0.6;
    env.connect(pan);
    pan.connect(this.bellBus);

    for (const o of [car, mod, shimmer]) {
      o.start(t);
      o.stop(t + 3.6);
    }
  }

  // ---- effects ----
  private whoosh(t: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.exponentialRampToValueAtTime(2800, t + 0.55);
    bp.frequency.exponentialRampToValueAtTime(500, t + 1.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfx);
    g.connect(this.reverb);
    src.start(t);
    src.stop(t + 1.7);

    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 1.1);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.14, t + 0.08);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(og);
    og.connect(this.sfx);
    o.start(t);
    o.stop(t + 1.3);
  }

  private blip(freq: number, at = 0, level = 0.025) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g);
    g.connect(this.sfx);
    g.connect(this.gain(0.4, this.reverb));
    o.start(t);
    o.stop(t + 0.12);
  }

  // ---- listeners ----
  private onHover = (e: PointerEvent) => {
    if (!this.on || e.pointerType !== "mouse") return;
    const el = (e.target as Element).closest?.("a, button");
    if (!el || el === this.hovered) return;
    this.hovered = el;
    const now = performance.now();
    if (now - this.lastBlip < 70) return;
    this.lastBlip = now;
    this.blip(1900, 0, 0.012);
  };

  private onClick = (e: MouseEvent) => {
    if (!this.on || !(e.target as Element).closest?.("a, button")) return;
    this.blip(880, 0, 0.03);
    this.blip(1320, 0.06, 0.025);
  };

  private onScroll = () => {
    const y = window.scrollY;
    const dy = Math.abs(y - this.lastY);
    this.lastY = y;
    if (this.on) this.intensity = Math.min(1, this.intensity + dy / 900);
  };

  private onVisibility = () => {
    if (!this.ctx) return;
    if (document.hidden) void this.ctx.suspend();
    else if (this.on) void this.ctx.resume();
  };

  private emit() {
    this.listeners.forEach((fn) => fn());
  }
}

export const audio = new SpaceAudio();
