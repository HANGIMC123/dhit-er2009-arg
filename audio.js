/* ==========================================================================
   《东海理工学院异常档案 · 急诊夜班2009》纯WebAudio临床拟真声效引擎
   零外部依赖 · 耳机安全（严格限幅防刺耳）· 含WinXP经典音效 / DTMF双音多频拨号 /
   传真载波 / 听诊器50Hz实时陷波滤除对比 / 门禁读卡嘀声 / 礼貌三声敲门 / 破晓三音铃
   ========================================================================== */
(function () {
  let muted = false;
  let ctx = null;
  let humOsc = null;
  let humGain = null;
  let stethNodes = null;
  let stethNotchOn = false;
  let endMusicState = null;

  const DTMF_MAP = {
    "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
    "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
    "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
    "*": [941, 1209], "0": [941, 1336], "#": [941, 1477], "-": [697, 1209]
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = "sine", vol = 0.08, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.min(0.16, vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  // Classic WinXP startup warm harmonic chime
  function playXpStartup() {
    if (muted) return;
    [
      [311.13, 0.55, 0.00, 0.07],
      [466.16, 0.55, 0.14, 0.07],
      [392.00, 0.70, 0.28, 0.08],
      [622.25, 0.95, 0.42, 0.08],
      [466.16, 1.15, 0.62, 0.09]
    ].forEach(([f, d, dl, v]) => tone(f, d, "triangle", v, dl));
  }

  function playClick() {
    tone(1420, 0.025, "square", 0.028, 0);
  }

  function playNotify() {
    tone(784, 0.14, "sine", 0.065, 0);
    tone(1046.5, 0.22, "sine", 0.07, 0.10);
  }

  function playRtxMsg() {
    // Classic 2008 enterprise messenger crisp double-blip
    tone(1180, 0.07, "triangle", 0.06, 0);
    tone(1480, 0.09, "triangle", 0.065, 0.08);
  }

  function playError() {
    // WinXP chord error
    tone(220, 0.26, "sawtooth", 0.055, 0);
    tone(277.18, 0.26, "triangle", 0.055, 0);
    tone(185, 0.30, "sine", 0.065, 0.03);
  }

  function playDtmf(key) {
    if (muted) return;
    const pair = DTMF_MAP[String(key)];
    if (!pair) return;
    tone(pair[0], 0.11, "sine", 0.06, 0);
    tone(pair[1], 0.11, "sine", 0.06, 0);
  }

  function playRingback(count = 2) {
    if (muted) return;
    for (let i = 0; i < count; i++) {
      const dl = i * 1.15;
      tone(450, 0.42, "sine", 0.045, dl);
    }
  }

  function playFaxTone() {
    if (muted) return;
    tone(1100, 0.45, "sine", 0.05, 0.0);
    tone(2100, 0.90, "sawtooth", 0.032, 0.52);
    tone(1650, 0.70, "square", 0.024, 1.45);
  }

  function playCardBeep(doubleBeep = false) {
    tone(2640, 0.09, "sine", 0.065, 0);
    if (doubleBeep) tone(2640, 0.09, "sine", 0.065, 0.18);
  }

  function playWaterPhoneLine() {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const dur = 5.4;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / c.sampleRate;
      const env = Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.4);
      const lap = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.72 * t);
      const hum = Math.sin(2 * Math.PI * 50 * t) * 0.30 + Math.sin(2 * Math.PI * 100 * t) * 0.14;
      const water = (Math.random() * 2 - 1) * 0.26 * lap;
      d[i] = (hum + water) * env * 0.36;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 340;
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0.42;
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(c.currentTime);
  }

  // Three polite, crisp wooden door knocks (zero jumpscare loudness!)
  function playPoliteKnocks() {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    [0.0, 0.42, 0.84].forEach((dl) => {
      const t0 = c.currentTime + dl;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(165, t0);
      o.frequency.exponentialRampToValueAtTime(68, t0 + 0.09);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + 0.16);
    });
  }

  function playValveClunk() {
    if (muted) return;
    tone(140, 0.22, "triangle", 0.11, 0.0);
    tone(95, 0.28, "sine", 0.12, 0.18);
    tone(520, 0.14, "sine", 0.045, 0.36);
  }

  function playDawnChime() {
    if (muted) return;
    [[523.25, 0.8, 0.0], [659.25, 0.8, 0.42], [783.99, 1.15, 0.84]].forEach(([f, d, dl]) => {
      tone(f, d, "triangle", 0.085, dl);
    });
  }

  function setAmbientHum(level) {
    if (muted || level <= 0) {
      if (humGain && ctx) humGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
      return;
    }
    const c = ensureCtx();
    if (!c) return;
    if (!humOsc) {
      humOsc = c.createOscillator();
      humGain = c.createGain();
      const lp = c.createBiquadFilter();
      humOsc.type = "sine";
      humOsc.frequency.value = 50;
      lp.type = "lowpass";
      lp.frequency.value = 115;
      humGain.gain.value = 0.0001;
      humOsc.connect(lp);
      lp.connect(humGain);
      humGain.connect(c.destination);
      humOsc.start();
    }
    humGain.gain.setTargetAtTime(Math.min(0.045, level), c.currentTime, 0.6);
  }

  // Live Interactive 304 Stethoscope Audio Player with real 50Hz Notch Filter toggle!
  function startStethAudio(notchEnabled) {
    stopStethAudio();
    stethNotchOn = !!notchEnabled;
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    const dur = 6.0;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / c.sampleRate;
      const breath = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(Math.PI * t / 2.0)), 1.6);
      const rales = (Math.random() * 2 - 1) * 0.14 * breath;
      const waterLap = (Math.random() * 2 - 1) * 0.12 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 1.1 * t));
      const voiceEcho = Math.sin(2 * Math.PI * (240 + 35 * Math.sin(t * 2.2)) * t) * 0.04 * (t > 2.0 && t < 4.8 ? 1 : 0);
      d[i] = rales + waterLap + voiceEcho;
    }
    const noiseSrc = c.createBufferSource();
    noiseSrc.buffer = buf;
    noiseSrc.loop = true;

    const noiseBp = c.createBiquadFilter();
    noiseBp.type = "bandpass";
    noiseBp.frequency.value = 820;
    noiseBp.Q.value = 0.9;

    const hum50 = c.createOscillator();
    hum50.type = "sine";
    hum50.frequency.value = 50;
    const hum100 = c.createOscillator();
    hum100.type = "sine";
    hum100.frequency.value = 100;

    const humG = c.createGain();
    humG.gain.value = stethNotchOn ? 0.002 : 0.075;
    const masterG = c.createGain();
    masterG.gain.value = 0.45;

    noiseSrc.connect(noiseBp);
    noiseBp.connect(masterG);
    hum50.connect(humG);
    hum100.connect(humG);
    humG.connect(masterG);
    masterG.connect(c.destination);

    noiseSrc.start();
    hum50.start();
    hum100.start();
    stethNodes = { noiseSrc, hum50, hum100, humG, masterG };
  }

  function updateStethNotch(notchEnabled) {
    stethNotchOn = !!notchEnabled;
    if (stethNodes && ctx) {
      stethNodes.humG.gain.setTargetAtTime(stethNotchOn ? 0.002 : 0.075, ctx.currentTime, 0.08);
    }
  }

  function stopStethAudio() {
    if (!stethNodes) return;
    try {
      stethNodes.noiseSrc.stop();
      stethNodes.hum50.stop();
      stethNodes.hum100.stop();
    } catch (_) {}
    stethNodes = null;
  }

  // =========================================================================
  // Ending Ambient Scores (Headphone-safe pure WebAudio synthesis)
  // "good" (TE/GE/EX): Warm, soothing dawn-relief felt piano & lush major-9th pad
  // "bad"  (BE1-BE3):  Oppressive subterranean tritone drone, minor-2nd tension & flatline pulse
  // "neutral" (NE):    Lonely hollow minor piano over cold quiet room air
  // =========================================================================
  function stopEndingMusic() {
    if (!endMusicState) return;
    const st = endMusicState;
    endMusicState = null;
    if (st.timer) clearInterval(st.timer);
    if (st.timers) st.timers.forEach((id) => clearTimeout(id));
    if (ctx && st.master) {
      try {
        st.master.gain.cancelScheduledValues(ctx.currentTime);
        st.master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.22);
      } catch (_) {}
    }
    setTimeout(() => {
      (st.nodes || []).forEach((n) => { try { n.stop(); } catch (_) {} });
    }, 850);
  }

  function playEndingMusic(mood) {
    stopEndingMusic();
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, c.currentTime);
    master.gain.linearRampToValueAtTime(0.85, c.currentTime + 1.4);
    master.connect(c.destination);

    const state = { master, nodes: [], timers: [], timer: null };
    endMusicState = state;

    const playFeltNote = (freq, dur, vol, delaySec, lpCut = 1500) => {
      if (muted || endMusicState !== state) return;
      const t0 = c.currentTime + delaySec;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();
      o1.type = "sine";
      o2.type = "triangle";
      o1.frequency.setValueAtTime(freq, t0);
      o2.frequency.setValueAtTime(freq * 2.0, t0);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(lpCut, t0);

      const g2 = c.createGain();
      g2.gain.value = 0.16;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      o1.connect(lp);
      o2.connect(g2);
      g2.connect(lp);
      lp.connect(g);
      g.connect(master);
      o1.start(t0);
      o2.start(t0);
      o1.stop(t0 + dur + 0.06);
      o2.stop(t0 + dur + 0.06);
    };

    const playPadChord = (freqs, dur, vol, delaySec, lpCut = 820) => {
      if (muted || endMusicState !== state) return;
      const t0 = c.currentTime + delaySec;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(lpCut, t0);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(2.2, dur * 0.32));
      g.gain.setValueAtTime(vol, t0 + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      lp.connect(g);
      g.connect(master);
      freqs.forEach((f) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t0);
        o.connect(lp);
        o.start(t0);
        o.stop(t0 + dur + 0.08);
      });
    };

    if (mood === "good") {
      // Warm soothing dawn relief: Cmaj9 -> Fmaj9 -> Am9 -> G6add9
      const runCycle = () => {
        if (muted || endMusicState !== state) return;
        playPadChord([130.81, 196.00, 246.94, 293.66], 4.8, 0.036, 0.0, 900);
        playPadChord([174.61, 220.00, 261.63, 329.63], 4.8, 0.036, 4.4, 900);
        playPadChord([110.00, 164.81, 246.94, 261.63], 4.8, 0.034, 8.8, 860);
        playPadChord([196.00, 246.94, 293.66, 329.63], 4.8, 0.036, 13.2, 920);

        const melody = [
          [523.25, 2.4, 0.068, 0.3],  // C5
          [587.33, 2.0, 0.056, 1.4],  // D5
          [659.25, 2.8, 0.072, 2.4],  // E5
          [493.88, 2.2, 0.052, 3.6],  // B4
          [523.25, 2.6, 0.064, 4.7],  // C5
          [659.25, 2.4, 0.060, 5.9],  // E5
          [783.99, 3.2, 0.068, 7.0],  // G5
          [659.25, 2.6, 0.058, 9.1],  // E5
          [587.33, 2.4, 0.054, 10.4], // D5
          [523.25, 2.8, 0.062, 11.6], // C5
          [493.88, 2.6, 0.054, 13.6], // B4
          [587.33, 2.6, 0.056, 14.9], // D5
          [523.25, 3.8, 0.066, 16.0]  // C5 resolve
        ];
        melody.forEach(([f, d, v, dl]) => playFeltNote(f, d, v, dl, 1650));
      };
      runCycle();
      state.timer = setInterval(runCycle, 17600);
    } else if (mood === "bad") {
      // Oppressive cold underwater tritone dread + slow dissonant pulses (zero loud spikes)
      const o50 = c.createOscillator();
      const o55 = c.createOscillator();
      const o77 = c.createOscillator();
      o50.type = "sine"; o50.frequency.value = 50.0;
      o55.type = "sine"; o55.frequency.value = 55.0;
      o77.type = "triangle"; o77.frequency.value = 77.78; // Eb2 tritone!
      const lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 210;
      const dg = c.createGain();
      dg.gain.value = 0.062;
      o50.connect(lp); o55.connect(lp); o77.connect(lp);
      lp.connect(dg); dg.connect(master);
      o50.start(); o55.start(); o77.start();
      state.nodes.push(o50, o55, o77);

      const runBadCycle = () => {
        if (muted || endMusicState !== state) return;
        // Eerie minor-2nd bowed glass rub (A3 + Bb3)
        playPadChord([220.00, 233.08, 311.13], 6.4, 0.026, 0.4, 520);
        playPadChord([146.83, 155.56, 207.65], 6.8, 0.028, 6.8, 460);
        // Sparse heavy low piano doom notes + distant dying cardiac tone
        playFeltNote(73.42, 4.5, 0.082, 0.8, 420);  // D2
        playFeltNote(155.56, 3.6, 0.048, 3.8, 720); // Eb3
        playFeltNote(103.83, 4.4, 0.062, 7.6, 520); // Ab2 tritone
        playFeltNote(73.42, 5.2, 0.075, 11.2, 380); // D2
        // Faint distant monitor flatline shimmer (very soft, headphone-safe)
        playPadChord([698.46], 2.6, 0.011, 9.2, 900);
      };
      runBadCycle();
      state.timer = setInterval(runBadCycle, 14000);
    } else {
      // Neutral ending (NE): lonely, hollow bittersweet D-minor solo
      const runNeutralCycle = () => {
        if (muted || endMusicState !== state) return;
        playPadChord([146.83, 220.00, 293.66], 6.5, 0.024, 0.0, 620);
        playPadChord([130.81, 196.00, 261.63], 6.5, 0.022, 6.5, 580);
        const notes = [
          [293.66, 3.2, 0.058, 0.4], // D4
          [329.63, 2.8, 0.048, 2.4], // E4
          [349.23, 3.4, 0.052, 4.2], // F4
          [293.66, 3.2, 0.052, 6.8], // D4
          [261.63, 3.4, 0.048, 9.0], // C4
          [220.00, 4.2, 0.056, 11.0] // A3
        ];
        notes.forEach(([f, d, v, dl]) => playFeltNote(f, d, v, dl, 1050));
      };
      runNeutralCycle();
      state.timer = setInterval(runNeutralCycle, 14500);
    }
  }

  window.ER_AUDIO = {
    init: ensureCtx,
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      if (muted) {
        setAmbientHum(0);
        stopStethAudio();
        stopEndingMusic();
      }
      return muted;
    },
    playXpStartup,
    playClick,
    playNotify,
    playRtxMsg,
    playError,
    playDtmf,
    playRingback,
    playFaxTone,
    playCardBeep,
    playWaterPhoneLine,
    playPoliteKnocks,
    playValveClunk,
    playDawnChime,
    playEndingMusic,
    stopEndingMusic,
    setAmbientHum,
    startStethAudio,
    updateStethNotch,
    stopStethAudio
  };
})();
