import type { PassengerProfile, WeatherMode } from './types';

/**
 * Rich procedural Web Audio synthesizer + Uzbek Voice TTS player.
 * Features master DynamicsCompressor limiter, stereo impulse-response reverb,
 * multi-layered engine RPM synthesis with 5-speed automatic gear shifts,
 * turbo whistle, road/wind rush, rain & winter wind ambience, and voice ducking.
 */
export class TaxiAudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private duckGain: GainNode | null = null;

  // Multi-layered engine synthesis nodes
  private engineOsc: OscillatorNode | null = null;
  private engineHarmOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  // Turbo spool whistle & tire/wind rush
  private turboOsc: OscillatorNode | null = null;
  private turboGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private driftFilter: BiquadFilterNode | null = null;
  private driftGain: GainNode | null = null;

  // Weather ambience loops (rain + snow wind)
  private rainGain: GainNode | null = null;
  private snowGain: GainNode | null = null;
  private snowFilter: BiquadFilterNode | null = null;
  private snowLfo: OscillatorNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  // YPX Police Siren loop (active during Mafia suitcase chase)
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;

  private muted = false;
  private unlocked = false;
  private speaking = false;
  private cabinMode = true;
  private lastGearShiftTime = 0;

  // Cached Uzbek audio blob URLs keyed by "voice|text"
  private ttsCache = new Map<string, string>();
  private currentAudio: HTMLAudioElement | null = null;
  private ttsDisabledOnFail = false;
  private failCount = 0;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Master bus with soft DynamicsCompressor limiter so effects never clip
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.008;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Voice ducking bus for continuous beds (engine, rain, wind)
      this.duckGain = this.ctx.createGain();
      this.duckGain.gain.value = 1.0;
      this.duckGain.connect(this.compressor);

      // Warm stereo impulse-response reverb for chimes, horns & UI polish
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createReverbImpulse(1.35, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.28;
      const reverbFilter = this.ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 3200;
      this.reverbSend.connect(reverbFilter);
      reverbFilter.connect(this.reverbNode);
      this.reverbNode.connect(this.compressor);

      // Shared white noise buffer for tires, rain, wind, camera shutter & crash crunch
      const bufSize = this.ctx.sampleRate * 2.0;
      this.noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // === Multi-layered warm engine synthesis ===
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 260;
      this.engineFilter.Q.value = 2.2;

      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 54;

      this.engineHarmOsc = this.ctx.createOscillator();
      this.engineHarmOsc.type = 'triangle';
      this.engineHarmOsc.frequency.value = 108;

      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'sine';
      this.engineSubOsc.frequency.value = 27;

      const oscMainGain = this.ctx.createGain();
      oscMainGain.gain.value = 0.52;
      const oscHarmGain = this.ctx.createGain();
      oscHarmGain.gain.value = 0.24;
      const oscSubGain = this.ctx.createGain();
      oscSubGain.gain.value = 0.65;

      this.engineOsc.connect(oscMainGain);
      this.engineHarmOsc.connect(oscHarmGain);
      this.engineSubOsc.connect(oscSubGain);
      oscMainGain.connect(this.engineFilter);
      oscHarmGain.connect(this.engineFilter);
      oscSubGain.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.duckGain);

      this.engineOsc.start();
      this.engineHarmOsc.start();
      this.engineSubOsc.start();

      // === Subtle Turbo Spool Whistle ===
      this.turboOsc = this.ctx.createOscillator();
      this.turboOsc.type = 'sine';
      this.turboOsc.frequency.value = 1100;
      this.turboGain = this.ctx.createGain();
      this.turboGain.gain.value = 0;
      this.turboOsc.connect(this.turboGain);
      this.turboGain.connect(this.duckGain);
      this.turboOsc.start();

      // === High-Speed Road & Wind Rush ===
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.noiseBuf;
      windSrc.loop = true;
      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 520;
      this.windFilter.Q.value = 0.85;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;
      windSrc.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.duckGain);
      windSrc.start();

      // === Tire Screech Noise Loop for Drifting ===
      const driftSrc = this.ctx.createBufferSource();
      driftSrc.buffer = this.noiseBuf;
      driftSrc.loop = true;
      this.driftFilter = this.ctx.createBiquadFilter();
      this.driftFilter.type = 'bandpass';
      this.driftFilter.frequency.value = 1480;
      this.driftFilter.Q.value = 6.2;
      this.driftGain = this.ctx.createGain();
      this.driftGain.gain.value = 0;
      driftSrc.connect(this.driftFilter);
      this.driftFilter.connect(this.driftGain);
      this.driftGain.connect(this.duckGain);
      driftSrc.start();

      // === Enriched Rain Ambience (warm body + crisp droplets shimmer) ===
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuf;
      rainSrc.loop = true;
      const rainBody = this.ctx.createBiquadFilter();
      rainBody.type = 'lowpass';
      rainBody.frequency.value = 1650;
      const rainHigh = this.ctx.createBiquadFilter();
      rainHigh.type = 'highpass';
      rainHigh.frequency.value = 260;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;
      rainSrc.connect(rainBody);
      rainBody.connect(rainHigh);
      rainHigh.connect(this.rainGain);
      this.rainGain.connect(this.duckGain);
      rainSrc.start();

      // === Soft Winter Wind Ambience for Snow Mode ===
      const snowSrc = this.ctx.createBufferSource();
      snowSrc.buffer = this.noiseBuf;
      snowSrc.loop = true;
      this.snowFilter = this.ctx.createBiquadFilter();
      this.snowFilter.type = 'bandpass';
      this.snowFilter.frequency.value = 460;
      this.snowFilter.Q.value = 3.2;
      this.snowLfo = this.ctx.createOscillator();
      this.snowLfo.type = 'sine';
      this.snowLfo.frequency.value = 0.22;
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.value = 160;
      this.snowLfo.connect(lfoDepth);
      lfoDepth.connect(this.snowFilter.frequency);
      this.snowGain = this.ctx.createGain();
      this.snowGain.gain.value = 0;
      snowSrc.connect(this.snowFilter);
      this.snowFilter.connect(this.snowGain);
      this.snowGain.connect(this.duckGain);
      snowSrc.start();
      this.snowLfo.start();

      // === YPX Police Siren Loop (alternating 640Hz <-> 920Hz) ===
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'sawtooth';
      this.sirenOsc.frequency.value = 780;
      const sirenFilter = this.ctx.createBiquadFilter();
      sirenFilter.type = 'bandpass';
      sirenFilter.frequency.value = 950;
      sirenFilter.Q.value = 1.8;
      this.sirenLfo = this.ctx.createOscillator();
      this.sirenLfo.type = 'sine';
      this.sirenLfo.frequency.value = 1.85;
      const sirenLfoGain = this.ctx.createGain();
      sirenLfoGain.gain.value = 190;
      this.sirenLfo.connect(sirenLfoGain);
      sirenLfoGain.connect(this.sirenOsc.frequency);
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenOsc.connect(sirenFilter);
      sirenFilter.connect(this.sirenGain);
      this.sirenGain.connect(this.duckGain);
      this.sirenOsc.start();
      this.sirenLfo.start();

      this.unlocked = true;
    } catch {
      // Ignore Web Audio unsupported errors
    }
  }

  private createReverbImpulse(durationSec: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // One-pole lowpass for warm silk reverb tail instead of harsh white hiss
        prev = prev * 0.42 + white * 0.58;
        channel[i] = prev * env;
      }
    }
    return impulse;
  }

  private connectSfx(node: AudioNode, sendReverb = true): void {
    if (!this.compressor) return;
    node.connect(this.compressor);
    if (sendReverb && this.reverbSend) {
      node.connect(this.reverbSend);
    }
  }

  private setVoiceDucking(active: boolean): void {
    this.speaking = active;
    if (this.duckGain && this.ctx) {
      this.duckGain.gain.setTargetAtTime(active ? 0.42 : 1.0, this.ctx.currentTime, active ? 0.08 : 0.28);
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.78, this.ctx.currentTime, 0.04);
    }
    if (mute) {
      this.stopVoice();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateEngine(
    speedRatio: number,
    isDrifting: boolean,
    active: boolean,
    pitchFactor = 1.0,
    turboLevel = 0,
  ): void {
    if (
      !this.ctx ||
      !this.engineOsc ||
      !this.engineHarmOsc ||
      !this.engineSubOsc ||
      !this.engineFilter ||
      !this.engineGain ||
      !this.driftGain ||
      !this.turboOsc ||
      !this.turboGain ||
      !this.windGain ||
      !this.windFilter
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      this.driftGain.gain.setTargetAtTime(0, now, 0.05);
      this.turboGain.gain.setTargetAtTime(0, now, 0.06);
      this.windGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const clamped = Math.max(0, Math.min(1.25, speedRatio));
    // Simulate natural 5-speed automatic RPM band per gear
    const gearFloat = Math.min(4.99, clamped * 5);
    const gearFrac = gearFloat - Math.floor(gearFloat);
    const rpmShape = clamped < 0.04 ? 0 : 0.22 + gearFrac * 0.62 + clamped * 0.32;

    const shiftDip = now - this.lastGearShiftTime < 0.14 ? 0.78 : 1.0;
    const baseFreq = (46 + rpmShape * 112) * pitchFactor * shiftDip;

    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.045);
    this.engineHarmOsc.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.045);
    this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);
    const cabinScale = this.cabinMode ? 0.68 : 1.08;
    this.engineFilter.frequency.setTargetAtTime((240 + rpmShape * 1180) * cabinScale, now, 0.06);
    this.engineGain.gain.setTargetAtTime((0.03 + clamped * 0.058) * (this.cabinMode ? 0.85 : 1.05), now, 0.07);

    // Subtle turbo spool whistle on higher speeds or upgraded cars
    const turboBoost = 1 + Math.min(5, turboLevel) * 0.26;
    const turboAudible = clamped > 0.32 ? Math.min(1, (clamped - 0.32) / 0.65) : 0;
    this.turboOsc.frequency.setTargetAtTime(980 + clamped * 1650, now, 0.07);
    this.turboGain.gain.setTargetAtTime(turboAudible * 0.0085 * turboBoost, now, 0.09);

    // Road/wind rush scaling smoothly with vehicle speed
    const windAudible = clamped > 0.15 ? Math.min(1, (clamped - 0.15) / 0.9) : 0;
    this.windFilter.frequency.setTargetAtTime(380 + clamped * 920, now, 0.08);
    this.windGain.gain.setTargetAtTime(windAudible * 0.028, now, 0.1);

    // Crisp tire screech on drift
    const driftVol = isDrifting && clamped > 0.18 ? 0.052 * Math.min(1, clamped) : 0;
    this.driftGain.gain.setTargetAtTime(driftVol, now, 0.04);
  }

  public playGearShift(): void {
    if (this.muted || !this.ctx || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    this.lastGearShiftTime = now;

    // Soft pneumatic shift puff + crisp mechanical click
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.08);
    filter.Q.value = 2.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(filter);
    filter.connect(gain);
    this.connectSfx(gain, false);
    src.start(now);
    src.stop(now + 0.1);
  }

  public playUiClick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.032);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    this.connectSfx(gain, true);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playUpgradeWhoosh(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Exciting turbo spool-up sweep
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.34);
      filter.Q.value = 3.2;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      src.connect(filter);
      filter.connect(gain);
      this.connectSfx(gain, true);
      src.start(now);
      src.stop(now + 0.44);
    }

    // 2. Sparkling power-up chord
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + 0.08 + idx * 0.055;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      osc.connect(gain);
      this.connectSfx(gain, true);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  private nextBirdTime = 0;

  public updateWeatherAudio(weather: WeatherMode, active: boolean): void {
    if (!this.ctx || !this.rainGain || !this.snowGain) return;
    const now = this.ctx.currentTime;
    const rainTarget = active && !this.muted && weather === 'rain' ? 0.044 : 0;
    const snowTarget = active && !this.muted && weather === 'snow' ? 0.032 : 0;
    this.rainGain.gain.setTargetAtTime(rainTarget, now, 0.25);
    this.snowGain.gain.setTargetAtTime(snowTarget, now, 0.3);

    // Subtle procedural Uzbek birdsong during clear outdoor weather
    if (active && !this.muted && weather === 'clear' && now >= this.nextBirdTime) {
      this.nextBirdTime = now + 4.5 + Math.random() * 6.5;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const base = 2400 + Math.random() * 900;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.16);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        osc.connect(gain);
        gain.connect(this.duckGain ?? this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      } catch {
        // Ignore transient oscillator errors
      }
    }
  }

  public setSirenActive(active: boolean): void {
    if (!this.ctx || !this.sirenGain) return;
    const target = active && !this.muted ? 0.055 : 0;
    this.sirenGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.14);
  }

  public playFineAlert(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Speed-camera shutter click
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      this.connectSfx(g, false);
      src.start(now);
      src.stop(now + 0.05);
    }

    // Crisp dual descending radar chime
    const tones = [880, 659.25, 493.88];
    tones.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + 0.04 + idx * 0.09;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      this.connectSfx(gain, true);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playHorn(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Rich automotive dual-tone horn with body resonance + light reverb tail
    for (const freq of [392, 493.88, 196]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = freq < 250 ? 'triangle' : 'sawtooth';
      osc.frequency.value = freq;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1150;
      filter.Q.value = 1.6;
      const amp = freq < 250 ? 0.045 : 0.075;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.018);
      gain.gain.setValueAtTime(amp, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(filter);
      filter.connect(gain);
      this.connectSfx(gain, true);
      osc.start(now);
      osc.stop(now + 0.38);
    }
  }

  public playAngryHorn(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Impatient double-honk blast from blocked rival taxi!
    const bursts = [0, 0.21];
    for (const offset of bursts) {
      for (const freq of [349.23, 440, 174.61]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = freq < 200 ? 'triangle' : 'sawtooth';
        osc.frequency.value = freq;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1420;
        filter.Q.value = 2.0;
        const amp = freq < 200 ? 0.05 : 0.092;
        const t = now + offset;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(amp, t + 0.012);
        gain.gain.setValueAtTime(amp, t + 0.13);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(filter);
        filter.connect(gain);
        this.connectSfx(gain, true);
        osc.start(t);
        osc.stop(t + 0.21);
      }
    }
  }

  public playPickupChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Warm sparkling bell triad (C5-E5-G5-B5) with lush reverb tail
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.06;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.115, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      this.connectSfx(gain, true);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playCoins(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Sparkling metallic coin clink cascade + high shimmer overtone
    const notes = [880, 1174.66, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const harm = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.value = freq;
      harm.frequency.value = freq * 2.01;
      const harmGain = this.ctx!.createGain();
      harmGain.gain.value = 0.28;
      const t = now + idx * 0.052;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      this.connectSfx(gain, true);
      osc.start(t);
      harm.start(t);
      osc.stop(t + 0.4);
      harm.stop(t + 0.4);
    });
  }

  public playPurchase(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Triumphant warm major-9th arpeggio (C5-E5-G5-B5-D6) with lush reverb tail
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.068;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.125, t + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
      osc.connect(gain);
      this.connectSfx(gain, true);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  }

  public playCrash(intensity = 0.6): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const strength = Math.max(0.25, Math.min(1.0, intensity));

    // 1. Deep sub-bass body thud
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.19);
    subGain.gain.setValueAtTime(0.12 + strength * 0.18, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    sub.connect(subGain);
    this.connectSfx(subGain, true);
    sub.start(now);
    sub.stop(now + 0.24);

    // 2. Layered metallic crunch noise burst
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.frequency.exponentialRampToValueAtTime(320, now + 0.18);
      bp.Q.value = 1.4;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.08 + strength * 0.16, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      src.connect(bp);
      bp.connect(nGain);
      this.connectSfx(nGain, true);
      src.start(now);
      src.stop(now + 0.23);
    }
  }

  public playDoorSwing(opening = true): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 190 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 95 : 55, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playFuelChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [idx, freq] of [587.33, 783.99, 1046.5].entries()) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.09;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  /** Inside-cabin muffled low-pass vs crisp exterior engine audio filter. */
  public setCabinAudio(inside: boolean): void {
    this.cabinMode = inside;
  }

  /** Realistic starter crank + engine catch rev when starting the car. */
  public playEngineStart(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Brief starter crank pulse
    const crank = this.ctx.createOscillator();
    const crankGain = this.ctx.createGain();
    crank.type = 'sawtooth';
    crank.frequency.setValueAtTime(62, now);
    crank.frequency.linearRampToValueAtTime(92, now + 0.14);
    crank.frequency.linearRampToValueAtTime(68, now + 0.24);
    crank.frequency.linearRampToValueAtTime(124, now + 0.36);
    crank.frequency.exponentialRampToValueAtTime(185, now + 0.52);
    crank.frequency.exponentialRampToValueAtTime(68, now + 0.92);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    lp.frequency.exponentialRampToValueAtTime(920, now + 0.48);
    lp.frequency.exponentialRampToValueAtTime(280, now + 0.92);
    crankGain.gain.setValueAtTime(0.001, now);
    crankGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    crankGain.gain.setValueAtTime(0.095, now + 0.38);
    crankGain.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
    crank.connect(lp);
    lp.connect(crankGain);
    this.connectSfx(crankGain, false);
    crank.start(now);
    crank.stop(now + 0.98);
  }

  /** Pitch-dropping sputtering engine stall sound when fuel hits zero. */
  public playEngineStall(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(76, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.34);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.95);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.05);
    g.gain.setValueAtTime(0.09, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + 0.95);
    osc.connect(lp);
    lp.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 1.02);
  }

  /** Soft rhythmic "glug-glug" liquid pouring sound while refueling. */
  public playFuelGlug(pitchJitter = 0): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const base = 175 + pitchJitter * 40;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.95, now + 0.075);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.155);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playSwitchClick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.03);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playFootstep(): void {
    if (this.muted || !this.ctx || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340 + Math.random() * 140;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    src.connect(lp);
    lp.connect(g);
    this.connectSfx(g, false);
    src.start(now);
    src.stop(now + 0.06);
  }

  public playDoorCreak(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(210, now + 0.09);
    osc.frequency.linearRampToValueAtTime(165, now + 0.21);
    osc.frequency.linearRampToValueAtTime(245, now + 0.34);
    bp.type = 'bandpass';
    bp.frequency.value = 720;
    bp.Q.value = 5.5;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(bp);
    bp.connect(g);
    this.connectSfx(g, true);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playThunderRumble(): void {
    if (this.muted || !this.ctx || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, now);
    lp.frequency.exponentialRampToValueAtTime(52, now + 1.85);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
    src.connect(lp);
    lp.connect(g);
    this.connectSfx(g, true);
    src.start(now);
    src.stop(now + 2.15);
  }

  public playPuddleSplash(): void {
    if (this.muted || !this.ctx || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1350 + Math.random() * 650, now);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    src.connect(bp);
    bp.connect(g);
    this.connectSfx(g, false);
    src.start(now);
    src.stop(now + 0.36);
  }

  public playRainMetalTick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1750 + Math.random() * 1450, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.035);
    g.gain.setValueAtTime(0.016, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  public playCardChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + idx * 0.075;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playWarningBeep(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = i === 0 ? 520 : 410;
      const t = now + i * 0.14;
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      this.connectSfx(g, false);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  }

  public playHealChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.07;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playConfettiPop(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66, 1396.91].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.055;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  public playCarWashSpray(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(2800, now + 0.4);
    bp.Q.value = 0.85;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    src.connect(bp);
    bp.connect(g);
    this.connectSfx(g, true);
    src.start(now);
    src.stop(now + 0.45);
  }

  public playFootballKick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playGoalCheer(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + idx * 0.06;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playAmbulanceChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [660, 494].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + i * 0.24;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      this.connectSfx(g, false);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playAirplanePass(volume = 0.04): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.9);
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(Math.min(0.06, Math.max(0.005, volume)), now + 0.28);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(lp);
    lp.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.92);
  }

  public playHandcuffClick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Crisp metallic double-click ("shiq-shiq")
    [0, 0.14].forEach((offset) => {
      const t = now + offset;
      const osc = this.ctx!.createOscillator();
      const bp = this.ctx!.createBiquadFilter();
      const g = this.ctx!.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2400, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.045);
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 4.2;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(bp);
      bp.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }

  public playCellDoorClang(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Heavy steel bar slam with metallic ring
    const freqs = [142, 286, 448, 720];
    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.55);
      const peak = idx === 0 ? 0.13 : 0.055;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(now);
      osc.stop(now + 0.65);
    });
  }

  public playReleaseChime(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(g);
      this.connectSfx(g, true);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  public playFarmWork(kind: 'plow' | 'plant' | 'water' | 'harvest'): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (kind === 'harvest') {
      this.playReleaseChime();
      return;
    }
    const base = kind === 'plow' ? 115 : kind === 'plant' ? 280 : 620;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = kind === 'water' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(kind === 'water' ? 980 : base * 0.65, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playRepairHammer(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 460, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.08);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      this.connectSfx(g, false);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playRepairWeld(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.08);
    osc.frequency.linearRampToValueAtTime(95, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playRepairSpray(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    this.connectSfx(g, false);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public stopVoice(): void {
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
    if (this.speaking) {
      this.setVoiceDucking(false);
    }
  }

  public async speakUzbek(
    text: string,
    profile: Pick<PassengerProfile, 'voice' | 'voiceStyle' | 'gender'>,
  ): Promise<void> {
    if (this.muted || !text) return;
    this.stopVoice();

    const cacheKey = `${profile.voice}|${text}`;
    const existingUrl = this.ttsCache.get(cacheKey);
    if (existingUrl) {
      this.playAudioUrl(existingUrl);
      return;
    }

    // Try server-side Gemini TTS (gemini-3.8-flash-lite-tts) for authentic Uzbek voice
    if (!this.ttsDisabledOnFail) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voice: profile.voice,
            style: profile.voiceStyle,
          }),
        });
        if (!res.ok) {
          this.failCount++;
          if (this.failCount >= 3) this.ttsDisabledOnFail = true;
          throw new Error(`TTS HTTP ${res.status}`);
        }
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const byteChars = atob(data.audioBase64);
          const bytes = new Uint8Array(byteChars.length);
          for (let i = 0; i < byteChars.length; i++) {
            bytes[i] = byteChars.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
          const url = URL.createObjectURL(blob);
          this.ttsCache.set(cacheKey, url);
          this.failCount = 0;
          if (!this.muted) {
            this.playAudioUrl(url);
          }
          return;
        }
      } catch {
        // Fallback to browser SpeechSynthesis below
      }
    }

    // Fallback: browser Web Speech API (prefers uz-UZ / tr-TR)
    this.speakFallback(text, profile.gender);
  }

  private playAudioUrl(url: string): void {
    try {
      const audio = new Audio(url);
      audio.volume = 0.96;
      this.currentAudio = audio;
      this.setVoiceDucking(true);
      audio.onended = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        this.setVoiceDucking(false);
      };
      audio.onerror = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        this.setVoiceDucking(false);
      };
      void audio.play().catch(() => {
        this.setVoiceDucking(false);
      });
    } catch {
      this.setVoiceDucking(false);
    }
  }

  private speakFallback(text: string, gender: 'male' | 'female'): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'uz-UZ';
      utter.rate = 0.98;
      utter.pitch = gender === 'female' ? 1.15 : 0.9;
      utter.onstart = () => this.setVoiceDucking(true);
      utter.onend = () => this.setVoiceDucking(false);
      utter.onerror = () => this.setVoiceDucking(false);
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase().startsWith('uz')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('tr')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
      if (matched) utter.voice = matched;
      window.speechSynthesis.speak(utter);
    } catch {
      this.setVoiceDucking(false);
    }
  }

  public playPlaneEngine(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = 3.2;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, now);
    lp.frequency.exponentialRampToValueAtTime(520, now + 1.8);
    lp.frequency.exponentialRampToValueAtTime(240, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp);
    lp.connect(g);
    this.connectSfx(g, false);
    src.start(now);
    src.stop(now + dur);
  }

  public dispose(): void {
    this.stopVoice();
    for (const url of this.ttsCache.values()) {
      URL.revokeObjectURL(url);
    }
    this.ttsCache.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
