/* ==========================================================================
   《东海理工学院异常档案 · 急诊夜班2009》纯WebAudio临床拟真声效引擎 (v12)
   零外部依赖 · 耳机安全（严格限幅防刺耳）· iOS Safari interrupted 自动恢复 ·
   支持总控静音瞬切 / 防连拨叠音 / 8秒水声专线 / 无爆音淡出听诊器与结局配乐
   ========================================================================== */
(function () {
  let muted = false;
  let ctx = null;
  let sfxMaster = null;
  let humOsc = null;
  let humGain = null;
  let stethNodes = null;
  let stethNotchOn = false;
  let endMusicState = null;
  let activePhoneNodes = [];

  const DTMF_MAP = {
    "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
    "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
    "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
    "*": [941, 1209], "0": [941, 1336], "#": [941, 1477], "-": [697, 1209]
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        sfxMaster = ctx.createGain();
        sfxMaster.gain.value = muted ? 0.0001 : 1.0;
        sfxMaster.connect(ctx.destination);
      }
    }
    if (ctx && ctx.state !== "running") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // iOS Safari lock/app-switch recovery ("interrupted" / "suspended")
  function tryResumeCtx() {
    if (ctx && ctx.state !== "running") {
      ctx.resume().catch(() => {});
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") tryResumeCtx();
  });
  window.addEventListener("pointerdown", tryResumeCtx, { passive: true });
  window.addEventListener("keydown", tryResumeCtx, { passive: true });

  function getOut(c) {
    return sfxMaster || c.destination;
  }

  function stopPhoneSfx() {
    const list = activePhoneNodes.slice();
    activePhoneNodes = [];
    list.forEach((entry) => {
      try {
        if (entry.gain && ctx) {
          entry.gain.gain.cancelScheduledValues(ctx.currentTime);
          entry.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
        }
      } catch (_) {}
      setTimeout(() => {
        try { if (entry.node) entry.node.stop(); } catch (_) {}
        try { if (entry.gain) entry.gain.disconnect(); } catch (_) {}
      }, 80);
    });
  }

  function tone(freq, dur, type = "sine", vol = 0.08, delay = 0, trackPhone = false) {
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
    g.connect(getOut(c));
    o.start(t0);
    o.stop(t0 + dur + 0.03);
    if (trackPhone) {
      const entry = { node: o, gain: g };
      activePhoneNodes.push(entry);
      o.onended = () => {
        const idx = activePhoneNodes.indexOf(entry);
        if (idx >= 0) activePhoneNodes.splice(idx, 1);
      };
    }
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
    tone(1180, 0.07, "triangle", 0.06, 0);
    tone(1480, 0.09, "triangle", 0.065, 0.08);
  }

  function playError() {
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
    stopPhoneSfx();
    if (muted) return;
    for (let i = 0; i < count; i++) {
      const dl = i * 1.15;
      tone(450, 0.42, "sine", 0.045, dl, true);
    }
  }

  function playFaxTone() {
    stopPhoneSfx();
    if (muted) return;
    tone(1100, 0.45, "sine", 0.05, 0.0, true);
    tone(2100, 0.90, "sawtooth", 0.032, 0.52, true);
    tone(1650, 0.70, "square", 0.024, 1.45, true);
  }

  function playCardBeep(doubleBeep = false) {
    tone(2640, 0.09, "sine", 0.065, 0);
    if (doubleBeep) tone(2640, 0.09, "sine", 0.065, 0.18);
  }

  function playWaterPhoneLine(durSec = 5.4) {
    stopPhoneSfx();
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const dur = Math.max(3.5, Math.min(10.5, Number(durSec) || 5.4));
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / c.sampleRate;
      const env = Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.35);
      const lap = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.72 * t);
      const hum = Math.sin(2 * Math.PI * 50 * t) * 0.28 + Math.sin(2 * Math.PI * 100 * t) * 0.13;
      const water = (Math.random() * 2 - 1) * 0.24 * lap;
      // Subtle damp inhale at second 6.0 for 8s Lu Min line (headphone-safe!)
      let breath = 0;
      if (dur >= 7.5 && t > 5.8 && t < 6.75) {
        const bt = (t - 5.8) / 0.95;
        breath = (Math.random() * 2 - 1) * 0.20 * Math.sin(Math.PI * bt);
      }
      d[i] = (hum + water + breath) * env * 0.35;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 340;
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0.40;
    src.connect(bp);
    bp.connect(g);
    g.connect(getOut(c));
    src.start(c.currentTime);
    const entry = { node: src, gain: g };
    activePhoneNodes.push(entry);
    src.onended = () => {
      const idx = activePhoneNodes.indexOf(entry);
      if (idx >= 0) activePhoneNodes.splice(idx, 1);
      try { g.disconnect(); } catch (_) {}
    };
  }

  // Gentle 2-second 50Hz chill pulse (e.g., first time opening 1999 sealed dossier)
  function playBriefHumPulse(durSec = 2.0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const lp = c.createBiquadFilter();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(50, t0);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(110, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.032, t0 + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
    o.connect(lp);
    lp.connect(g);
    g.connect(getOut(c));
    o.start(t0);
    o.stop(t0 + durSec + 0.05);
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
      g.gain.linearRampToValueAtTime(0.15, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      o.connect(g);
      g.connect(getOut(c));
      o.start(t0);
      o.stop(t0 + 0.16);
    });
  }

  function playValveClunk() {
    stopPhoneSfx();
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
      if (humGain && ctx) humGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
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
      humGain.connect(getOut(c));
      humOsc.start();
    }
    humGain.gain.setTargetAtTime(Math.min(0.042, level), c.currentTime, 0.6);
  }

  // Live Interactive 304 Stethoscope Audio Player with click-free fade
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
    masterG.gain.setValueAtTime(0.0001, c.currentTime);
    masterG.gain.linearRampToValueAtTime(0.45, c.currentTime + 0.06);

    noiseSrc.connect(noiseBp);
    noiseBp.connect(masterG);
    hum50.connect(humG);
    hum100.connect(humG);
    humG.connect(masterG);
    masterG.connect(getOut(c));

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
    const old = stethNodes;
    stethNodes = null;
    try {
      if (ctx && old.masterG) {
        old.masterG.gain.cancelScheduledValues(ctx.currentTime);
        old.masterG.gain.setValueAtTime(Math.max(0.0001, old.masterG.gain.value), ctx.currentTime);
        old.masterG.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.055);
      }
    } catch (_) {}
    setTimeout(() => {
      try { old.noiseSrc.stop(); } catch (_) {}
      try { old.hum50.stop(); } catch (_) {}
      try { old.hum100.stop(); } catch (_) {}
      try { old.masterG.disconnect(); } catch (_) {}
    }, 80);
  }

  // =========================================================================
  // Ending Ambient Scores (Headphone-safe pure WebAudio synthesis, leak-free)
  // =========================================================================
  function stopEndingMusic() {
    if (!endMusicState) return;
    const st = endMusicState;
    endMusicState = null;
    if (st.timer) clearInterval(st.timer);
    if (st.timers) st.timers.forEach((id) => clearTimeout(id));
    if (ctx && st.master) {
      try {
        const now = ctx.currentTime;
        st.master.gain.cancelScheduledValues(now);
        st.master.gain.setValueAtTime(Math.max(0.0001, st.master.gain.value), now);
        st.master.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      } catch (_) {}
    }
    setTimeout(() => {
      (st.nodes || []).forEach((n) => { try { n.stop(); } catch (_) {} });
      try { if (st.master) st.master.disconnect(); } catch (_) {}
    }, 520);
  }

  function playEndingMusic(mood) {
    stopEndingMusic();
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, c.currentTime);
    master.gain.linearRampToValueAtTime(0.85, c.currentTime + 1.4);
    master.connect(getOut(c));

    const state = { master, nodes: [], timers: [], timer: null };
    endMusicState = state;

    const trackNode = (n) => {
      state.nodes.push(n);
      n.onended = () => {
        const idx = state.nodes.indexOf(n);
        if (idx >= 0) state.nodes.splice(idx, 1);
      };
    };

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
      trackNode(o1);
      trackNode(o2);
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
        trackNode(o);
      });
    };

    if (mood === "good") {
      const runCycle = (isInit) => {
        if (muted || endMusicState !== state) return;
        if (!isInit && (document.visibilityState !== "visible" || c.state !== "running")) return;
        playPadChord([130.81, 196.00, 246.94, 293.66], 4.8, 0.036, 0.0, 900);
        playPadChord([174.61, 220.00, 261.63, 329.63], 4.8, 0.036, 4.4, 900);
        playPadChord([110.00, 164.81, 246.94, 261.63], 4.8, 0.034, 8.8, 860);
        playPadChord([196.00, 246.94, 293.66, 329.63], 4.8, 0.036, 13.2, 920);

        const melody = [
          [523.25, 2.4, 0.068, 0.3],
          [587.33, 2.0, 0.056, 1.4],
          [659.25, 2.8, 0.072, 2.4],
          [493.88, 2.2, 0.052, 3.6],
          [523.25, 2.6, 0.064, 4.7],
          [659.25, 2.4, 0.060, 5.9],
          [783.99, 3.2, 0.068, 7.0],
          [659.25, 2.6, 0.058, 9.1],
          [587.33, 2.4, 0.054, 10.4],
          [523.25, 2.8, 0.062, 11.6],
          [493.88, 2.6, 0.054, 13.6],
          [587.33, 2.6, 0.056, 14.9],
          [523.25, 3.8, 0.066, 16.0]
        ];
        melody.forEach(([f, d, v, dl]) => playFeltNote(f, d, v, dl, 1650));
      };
      runCycle(true);
      state.timer = setInterval(() => runCycle(false), 17600);
    } else if (mood === "bad") {
      const o50 = c.createOscillator();
      const o55 = c.createOscillator();
      const o77 = c.createOscillator();
      o50.type = "sine"; o50.frequency.value = 50.0;
      o55.type = "sine"; o55.frequency.value = 55.0;
      o77.type = "triangle"; o77.frequency.value = 77.78;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 210;
      const dg = c.createGain();
      dg.gain.value = 0.062;
      o50.connect(lp); o55.connect(lp); o77.connect(lp);
      lp.connect(dg); dg.connect(master);
      o50.start(); o55.start(); o77.start();
      state.nodes.push(o50, o55, o77);

      const runBadCycle = (isInit) => {
        if (muted || endMusicState !== state) return;
        if (!isInit && (document.visibilityState !== "visible" || c.state !== "running")) return;
        playPadChord([220.00, 233.08, 311.13], 6.4, 0.026, 0.4, 520);
        playPadChord([146.83, 155.56, 207.65], 6.8, 0.028, 6.8, 460);
        playFeltNote(73.42, 4.5, 0.082, 0.8, 420);
        playFeltNote(155.56, 3.6, 0.048, 3.8, 720);
        playFeltNote(103.83, 4.4, 0.062, 7.6, 520);
        playFeltNote(73.42, 5.2, 0.075, 11.2, 380);
        playPadChord([698.46], 2.6, 0.011, 9.2, 900);
      };
      runBadCycle(true);
      state.timer = setInterval(() => runBadCycle(false), 14000);
    } else {
      const runNeutralCycle = (isInit) => {
        if (muted || endMusicState !== state) return;
        if (!isInit && (document.visibilityState !== "visible" || c.state !== "running")) return;
        playPadChord([146.83, 220.00, 293.66], 6.5, 0.024, 0.0, 620);
        playPadChord([130.81, 196.00, 261.63], 6.5, 0.022, 6.5, 580);
        const notes = [
          [293.66, 3.2, 0.058, 0.4],
          [329.63, 2.8, 0.048, 2.4],
          [349.23, 3.4, 0.052, 4.2],
          [293.66, 3.2, 0.052, 6.8],
          [261.63, 3.4, 0.048, 9.0],
          [220.00, 4.2, 0.056, 11.0]
        ];
        notes.forEach(([f, d, v, dl]) => playFeltNote(f, d, v, dl, 1050));
      };
      runNeutralCycle(true);
      state.timer = setInterval(() => runNeutralCycle(false), 14500);
    }
  }

  function applyMuteState(val) {
    muted = !!val;
    if (sfxMaster && ctx) {
      sfxMaster.gain.setTargetAtTime(muted ? 0.0001 : 1.0, ctx.currentTime, 0.02);
    }
    if (muted) {
      stopPhoneSfx();
      setAmbientHum(0);
      stopStethAudio();
      stopEndingMusic();
    }
    return muted;
  }

  window.ER_AUDIO = {
    init: ensureCtx,
    isMuted: () => muted,
    setMuted: applyMuteState,
    toggleMute() { return applyMuteState(!muted); },
    stopPhoneSfx,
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
    playBriefHumPulse,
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
