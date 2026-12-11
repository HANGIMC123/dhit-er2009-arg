/* ==========================================================================
   《东海理工学院异常档案 · 急诊夜班2009》主交互逻辑引擎 (app.js)
   Windows XP Professional 临床终端 · 11大交互应用 · 5幕演进 · 7大结局 · 零外链纯原生
   ========================================================================== */
(function () {
  const EMR = window.ER_DATA_EMR;
  const HOSP = window.ER_DATA_HOSP;
  const EXTRAS = window.ER_DATA_EXTRAS || { CHM_SECTIONS: [], BBS_BOARDS: [], BBS_THREADS: [] };
  const AUD = window.ER_AUDIO;
  const STORE_KEY = "dh_er2009_hardcore_v1";

  const APPS = [
    { id: "his",      name: "HIS急诊工作站", icon: "🏥", status: "HIS v3.4 已连接 10.7.12.10 · 急诊队列实时同步", w: 860, h: 560, x: 112, y: 18 },
    { id: "pacs",     name: "PACS数字阅片",  icon: "🩻", status: "DICOM/DR 影像归档节点已就绪 · 12-bit 灰阶映射", w: 780, h: 530, x: 148, y: 28 },
    { id: "monitor",  name: "304声谱与三测单",icon: "📈", status: "床旁遥测端口 COM3 · 采样率 44.1kHz", w: 760, h: 550, x: 168, y: 22 },
    { id: "oa",       name: "院内OA办公网",  icon: "🏛️", status: "内网区域 · http://oa.dh1y.local", w: 800, h: 520, x: 132, y: 24 },
    { id: "rtx",      name: "东海医通 RTX",  icon: "💬", status: "东海医通 RTX 2008 · 在线 (10.7.12.40)", w: 780, h: 530, x: 182, y: 30 },
    { id: "phone",    name: "科室短号座机",  icon: "☎️", status: "程控交换机分机 8102 · 待机中", w: 660, h: 460, x: 210, y: 48 },
    { id: "access",   name: "门禁审计.exe",  icon: "🪪", status: "老急诊楼东翼 IC 门禁主机 · 只读审计模式", w: 680, h: 410, x: 196, y: 62 },
    { id: "notebook", name: "急诊夜班交接本",icon: "📒", status: "纸质交接本扫描归档 · 2009年11—12月", w: 660, h: 470, x: 164, y: 44 },
    { id: "usb",      name: "可移动磁盘(E:)",icon: "💾", status: "KINGSTON (E:) · FAT32 · 可用 1.86 GB", w: 720, h: 460, x: 204, y: 54 },
    { id: "guide",    name: "2009临床指南",  icon: "📚", status: "HTML Help (CHM) · 东一医务科 2009 离线版", w: 820, h: 540, x: 146, y: 26 },
    { id: "bbs",      name: "白衣心声论坛",  icon: "🌐", status: "完成 · 本地 Intranet (Internet Explorer 6)", w: 840, h: 550, x: 162, y: 22 }
  ];

  // 经典 Windows XP Luna 风格高识别度桌面矢量图标（零外部图片依赖，秒开）
  const XP_DESK_SVGS = {
    his: `<svg viewBox="0 0 48 48"><defs><linearGradient id="gHis" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fbff"/><stop offset="100%" stop-color="#c9dcf5"/></linearGradient></defs><rect x="5" y="6" width="38" height="29" rx="3" fill="#4b6ea8" stroke="#16305e" stroke-width="2"/><rect x="8" y="9" width="32" height="23" rx="1.5" fill="url(#gHis)"/><rect x="21" y="13" width="6" height="15" rx="1" fill="#dc2626"/><rect x="16.5" y="17.5" width="15" height="6" rx="1" fill="#dc2626"/><rect x="19" y="35" width="10" height="5" fill="#7c8da6" stroke="#334155" stroke-width="1.4"/><rect x="12" y="39" width="24" height="4" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/></svg>`,
    pacs: `<svg viewBox="0 0 48 48"><rect x="6" y="5" width="36" height="38" rx="3" fill="#1e293b" stroke="#93c5fd" stroke-width="2"/><rect x="10" y="9" width="28" height="30" rx="1" fill="#09131f"/><ellipse cx="18.5" cy="24" rx="6.2" ry="10.5" fill="rgba(186,230,253,0.45)" stroke="#7dd3fc" stroke-width="1.3"/><ellipse cx="29.5" cy="24" rx="6.2" ry="10.5" fill="rgba(186,230,253,0.45)" stroke="#7dd3fc" stroke-width="1.3"/><line x1="24" y1="11" x2="24" y2="36" stroke="#e0f2fe" stroke-width="2.2"/><path d="M13 18h22M13 23h22M14 28h20" stroke="#bae6fd" stroke-width="1.1" opacity="0.7"/></svg>`,
    monitor: `<svg viewBox="0 0 48 48"><rect x="4" y="8" width="40" height="30" rx="3.5" fill="#d6d2c4" stroke="#475569" stroke-width="2"/><rect x="8" y="12" width="32" height="20" rx="1.5" fill="#071e17" stroke="#1e293b" stroke-width="1.2"/><polyline points="9,24 16,24 19,16 23,30 27,20 30,24 39,24" fill="none" stroke="#34d399" stroke-width="2.3" stroke-linejoin="round"/><circle cx="36" cy="35" r="1.7" fill="#ef4444"/><rect x="12" y="38" width="24" height="4" rx="1.5" fill="#94a3b8"/></svg>`,
    oa: `<svg viewBox="0 0 48 48"><path d="M4 13c0-2 1.5-3 3.5-3H19l4 4h18.5c2 0 3.5 1.2 3.5 3v21c0 2-1.5 3.5-3.5 3.5h-34C5.5 41.5 4 40 4 38Z" fill="#f5c542" stroke="#9a6700" stroke-width="1.8"/><rect x="8" y="18" width="32" height="20" rx="1.5" fill="#fffdf5" stroke="#b45309" stroke-width="1.2"/><line x1="12" y1="23" x2="36" y2="23" stroke="#dc2626" stroke-width="2.2"/><line x1="12" y1="28" x2="34" y2="28" stroke="#64748b" stroke-width="1.8"/><line x1="12" y1="33" x2="28" y2="33" stroke="#64748b" stroke-width="1.8"/></svg>`,
    rtx: `<svg viewBox="0 0 48 48"><defs><linearGradient id="gRtx" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><path d="M6 10c0-3 2.5-5 5.5-5h25c3 0 5.5 2 5.5 5v18c0 3-2.5 5-5.5 5H21l-9 8v-8h-.5C8.5 33 6 31 6 28Z" fill="url(#gRtx)" stroke="#0f294a" stroke-width="1.8"/><circle cx="17" cy="19" r="2.7" fill="#fff"/><circle cx="24" cy="19" r="2.7" fill="#fff"/><circle cx="31" cy="19" r="2.7" fill="#fff"/></svg>`,
    phone: `<svg viewBox="0 0 48 48"><rect x="8" y="12" width="32" height="30" rx="4" fill="#e5e0cf" stroke="#52525b" stroke-width="2"/><rect x="13" y="16" width="22" height="8" rx="1.5" fill="#1e3a2f" stroke="#475569" stroke-width="1.2"/><rect x="14" y="27" width="4.5" height="3.5" rx="0.8" fill="#64748b"/><rect x="21.8" y="27" width="4.5" height="3.5" rx="0.8" fill="#64748b"/><rect x="29.5" y="27" width="4.5" height="3.5" rx="0.8" fill="#64748b"/><rect x="14" y="33" width="4.5" height="3.5" rx="0.8" fill="#64748b"/><rect x="21.8" y="33" width="4.5" height="3.5" rx="0.8" fill="#64748b"/><rect x="29.5" y="33" width="4.5" height="3.5" rx="0.8" fill="#16a34a"/><path d="M6 12c0-4 6-6 18-6s18 2 18 6v4h-7v-3c0-1.5-4.5-2.5-11-2.5S13 11.5 13 13v3H6Z" fill="#d4cfc0" stroke="#3f3f46" stroke-width="1.8"/></svg>`,
    access: `<svg viewBox="0 0 48 48"><rect x="6" y="9" width="36" height="30" rx="3.5" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/><rect x="6" y="9" width="36" height="8" rx="2" fill="#2563eb"/><rect x="10" y="21" width="10" height="12" rx="1.5" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.2"/><line x1="24" y1="23" x2="37" y2="23" stroke="#334155" stroke-width="2.2"/><line x1="24" y1="28" x2="35" y2="28" stroke="#64748b" stroke-width="1.8"/><circle cx="36" cy="34" r="2.8" fill="#22c55e" stroke="#14532d" stroke-width="1"/></svg>`,
    notebook: `<svg viewBox="0 0 48 48"><rect x="10" y="5" width="30" height="38" rx="2.5" fill="#fef3c7" stroke="#92400e" stroke-width="2"/><rect x="10" y="5" width="6" height="38" fill="#b45309"/><line x1="20" y1="14" x2="35" y2="14" stroke="#92400e" stroke-width="1.8"/><line x1="20" y1="21" x2="35" y2="21" stroke="#b45309" stroke-width="1.5"/><line x1="20" y1="28" x2="35" y2="28" stroke="#b45309" stroke-width="1.5"/><line x1="20" y1="35" x2="31" y2="35" stroke="#b45309" stroke-width="1.5"/><circle cx="10" cy="12" r="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/><circle cx="10" cy="24" r="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/><circle cx="10" cy="36" r="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/></svg>`,
    usb: `<svg viewBox="0 0 48 48"><rect x="14" y="6" width="20" height="12" rx="1.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.8"/><rect x="18" y="9.5" width="4" height="4.5" fill="#475569"/><rect x="26" y="9.5" width="4" height="4.5" fill="#475569"/><rect x="11" y="18" width="26" height="24" rx="4" fill="#2563eb" stroke="#0f294a" stroke-width="2"/><rect x="15" y="23" width="18" height="13" rx="2" fill="#dbeafe"/><text x="24" y="33" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a8a" font-family="Tahoma,sans-serif">E:</text></svg>`,
    guide: `<svg viewBox="0 0 48 48"><path d="M9 9c0-2.5 2-4 5-4h24v35H14c-3 0-5 1-5 3Z" fill="#facc15" stroke="#854d0e" stroke-width="2"/><path d="M9 39c0-2 2-3 5-3h24v7H14c-3 0-5-1.2-5-4Z" fill="#fef9c3" stroke="#854d0e" stroke-width="1.8"/><circle cx="25" cy="20" r="9.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.6"/><text x="25" y="25" text-anchor="middle" font-size="14" font-weight="bold" fill="#ffffff" font-family="Tahoma,sans-serif">?</text></svg>`,
    bbs: `<svg viewBox="0 0 48 48"><defs><linearGradient id="gIe" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><circle cx="24" cy="24" r="17" fill="url(#gIe)" stroke="#0f294a" stroke-width="1.8"/><ellipse cx="24" cy="24" rx="22" ry="8" transform="rotate(-24 24 24)" fill="none" stroke="#facc15" stroke-width="3.2"/><text x="24" y="31" text-anchor="middle" font-size="25" font-weight="bold" fill="#ffffff" font-family="Georgia,serif">e</text></svg>`
  };

  const ACT_TIMES = { 1: "02:14", 2: "02:35", 3: "02:55", 4: "03:20", 5: "04:15" };
  const ACT_NAMES = { 1: "第一幕", 2: "第二幕", 3: "第三幕", 4: "第四幕·危机", 5: "第五幕·鉴证" };

  function defaultState() {
    return {
      loggedIn: false,
      act: 1,
      selectedPatient: "#09-412",
      hisTab: "queue",
      hisQuery: "",
      showRev990417: false,
      rev990417Rejected: false,
      ghostRejected: false,
      orderChoice: "",           // wet_o2 | hf_diuretic | dry_o2 | routine_sign
      orderSubmitted: false,
      pacsStudy: "DX-20091203-0412",
      pacsWW: 400,
      pacsWL: 50,
      pacsInvert: false,
      pacsCodeFound: false,
      pacsOverlayOn: false,
      pacsOverlayDone: false,
      stethPlaying: false,
      stethNotch: false,
      stethAnalyzed: false,
      monitorTab: "chart",
      selectedOa: "OA-11",
      oaFilter: "ALL",
      selectedRtx: "group_er",
      unreadRtx: { dm_zhou: 3, dm_li: 2, dm_wu: 1 },
      phoneInput: "",
      phoneLog: "请使用左侧数字键盘输入院内短号或外线号码并点击【拨号】。\n公开常用短号列于下方；其余科室分机及外线号码请手动输入。",
      valveClosed: false,
      verifiedFakeZhou: false,
      doorHeld: false,
      crisisEvidences: [],
      crisisRemainingSec: 180,
      usbLayer1Unlocked: false,
      usbLayer2Unlocked: false,
      usbSelected: "public",
      crossDbUnlocked: false,
      crossDbFails: 0,
      qinConnected: false,
      qinAnswers: {},
      rtxSent: {},
      rtxExtraMsgs: {},
      selectedChm: "chm_pe",
      chmQuery: "",
      bbsBoard: "ALL",
      bbsThreadId: "",
      bbsQuery: "",
      bbsCrisisRead: false,
      endings: [],
      snapshot0315: null
    };
  }

  let S = loadState();
  let openWins = {};   // appId -> { el, z, max, x, y, w, h }
  let zTop = 30;
  let activeWin = null;
  let stethAnimId = null;
  let phoneJustDialed = false;
  const pacsImgCache = {};
  const uiScroll = { hisList: 0, hisDetail: 0, hisPid: "", oaList: 0, chmToc: 0, rtxList: 0, quizBox: 0, bbsList: 0 };
  let endingRevealTimers = [];
  let doorHoldTimer = null;
  let knockTimer = null;
  let crisisTimerInterval = null;
  let stateEpoch = 0;
  let hisOrderDraft = "";
  const CRISIS_TOTAL_SEC = 180;
  const CRISIS_MIN_EVIDENCE = 2;

  const IMG_VER = "?v=10";
  function imgUrl(src) {
    if (!src) return "";
    return src.includes("?") ? src : (src + IMG_VER);
  }
  function normHalfWidth(str) {
    return String(str || "").replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  }
  function stopCrisisCountdown() {
    if (crisisTimerInterval) { clearInterval(crisisTimerInterval); crisisTimerInterval = null; }
  }
  function clearTransientTimers() {
    if (doorHoldTimer) { clearTimeout(doorHoldTimer); doorHoldTimer = null; }
    if (knockTimer) { clearTimeout(knockTimer); knockTimer = null; }
    stopCrisisCountdown();
  }
  function formatCountdown(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }
  function updateCrisisHud() {
    const tEl = $("dcb-timer");
    const evEl = $("dcb-ev");
    const rem = typeof S.crisisRemainingSec === "number" ? S.crisisRemainingSec : CRISIS_TOTAL_SEC;
    const cnt = Array.isArray(S.crisisEvidences) ? S.crisisEvidences.length : 0;
    if (tEl) {
      tEl.textContent = `⏱ ${formatCountdown(rem)}`;
      tEl.classList.toggle("urgent", rem <= 45);
    }
    if (evEl) {
      evEl.textContent = cnt >= CRISIS_MIN_EVIDENCE ? `✓ 证据 ${cnt}/${CRISIS_MIN_EVIDENCE}` : `证据 ${cnt}/${CRISIS_MIN_EVIDENCE}`;
      evEl.classList.toggle("ready", cnt >= CRISIS_MIN_EVIDENCE);
    }
  }
  function recordCrisisEvidence(key, label) {
    if (S.act !== 4 || S.doorHeld) return;
    if (!Array.isArray(S.crisisEvidences)) S.crisisEvidences = [];
    if (S.crisisEvidences.includes(key)) return;
    S.crisisEvidences.push(key);
    saveState();
    updateCrisisHud();
    const cnt = S.crisisEvidences.length;
    if (cnt < CRISIS_MIN_EVIDENCE) {
      toast(`已核实非人异常证据（${cnt}/${CRISIS_MIN_EVIDENCE}）`, `已确认「${label}」。请至少再查找 ${CRISIS_MIN_EVIDENCE - cnt} 处门外绝非人类的异常证据，方可拒绝开门。`);
    } else if (cnt === CRISIS_MIN_EVIDENCE) {
      toast(`非人异常证据已集齐（${cnt}/${CRISIS_MIN_EVIDENCE}）`, `已核实「${label}」等两项铁证！现在可立即点击顶部【维持反锁 · 拒绝开门】死守值班室！`);
    }
  }
  function startCrisisCountdown() {
    stopCrisisCountdown();
    if (typeof S.crisisRemainingSec !== "number" || S.crisisRemainingSec <= 0) {
      S.crisisRemainingSec = CRISIS_TOTAL_SEC;
    }
    updateCrisisHud();
    const ep = stateEpoch;
    crisisTimerInterval = setInterval(() => {
      if (ep !== stateEpoch || S.act !== 4 || S.doorHeld) {
        stopCrisisCountdown();
        return;
      }
      // Pause cleanly if lock screen, ending overlay, or archive modal is covering desktop
      if (!$("ending-overlay").classList.contains("hidden") ||
          !$("lock-screen").classList.contains("hidden") ||
          !$("archive-modal").classList.contains("hidden") ||
          $("door-crisis-bar").classList.contains("hidden")) {
        return;
      }
      S.crisisRemainingSec = Math.max(0, (typeof S.crisisRemainingSec === "number" ? S.crisisRemainingSec : CRISIS_TOTAL_SEC) - 1);
      if (S.crisisRemainingSec % 5 === 0 || S.crisisRemainingSec <= 10) saveState();
      updateCrisisHud();

      if (S.crisisRemainingSec === 90) {
        AUD.playPoliteKnocks();
        toast("门锁承压告警（剩余 01:30）", "门外敲门力道明显加重，门缝渗出4.1℃刺骨白雾！请抓紧核实两处门外绝非人类的证据！");
      } else if (S.crisisRemainingSec === 30) {
        AUD.playCardBeep(true);
        AUD.playPoliteKnocks();
        toast("防盗门锁舌即将崩断（剩余 00:30）", "球形门把手被持续强力扭动，锁舌出现松动异响！请立刻完成核验并点击拒绝开门！");
      } else if (S.crisisRemainingSec <= 0) {
        stopCrisisCountdown();
        hideCrisisBar();
        AUD.playCardBeep(true);
        AUD.playPoliteKnocks();
        triggerEnding("BE3", "防盗门承压倒计时耗尽（03:00）· 异常破门而入", { breached: true });
      }
    }, 1000);
  }
  function stopMonitorAudio() {
    AUD.stopStethAudio();
    S.stethPlaying = false;
    if (stethAnimId) { cancelAnimationFrame(stethAnimId); stethAnimId = null; }
    const btn = $("btn-steth-play");
    if (btn) btn.textContent = "▶ 播放肺底听诊切片";
  }

  function getPacsImage(src) {
    if (!pacsImgCache[src]) {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { if ($("pacs-canvas")) drawPacsCanvas(); };
      im.src = imgUrl(src);
      pacsImgCache[src] = im;
    }
    return pacsImgCache[src];
  }

  const lbState = { scale: 1, x: 0, y: 0, dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 };

  function applyLbTransform(noAnim) {
    const img = $("lb-img");
    const view = $("lb-view");
    if (!img || !view) return;
    lbState.scale = Math.max(1, Math.min(4, Math.round(lbState.scale * 100) / 100));
    if (lbState.scale <= 1.01) {
      lbState.scale = 1;
      lbState.x = 0;
      lbState.y = 0;
    } else {
      const iw = img.offsetWidth || view.clientWidth;
      const ih = img.offsetHeight || view.clientHeight;
      const maxX = Math.max(80, (iw * lbState.scale - view.clientWidth) * 0.5 + 80);
      const maxY = Math.max(80, (ih * lbState.scale - view.clientHeight) * 0.5 + 80);
      lbState.x = Math.max(-maxX, Math.min(maxX, lbState.x));
      lbState.y = Math.max(-maxY, Math.min(maxY, lbState.y));
    }
    img.classList.toggle("can-pan", lbState.scale > 1);
    img.classList.toggle("dragging", !!noAnim);
    img.style.transform = `translate(${lbState.x}px, ${lbState.y}px) scale(${lbState.scale})`;
    const pct = $("lb-zoom-pct");
    if (pct) pct.textContent = Math.round(lbState.scale * 100) + "%";
  }

  function openLightbox(src, title, caption) {
    AUD.playClick();
    const img = $("lb-img");
    lbState.scale = 1;
    lbState.x = 0;
    lbState.y = 0;
    lbState.dragging = false;
    const url = imgUrl(src);
    if (img.getAttribute("data-loaded-src") !== url) {
      img.removeAttribute("data-loaded-src");
      img.style.opacity = "0.25";
      img.onload = () => { img.setAttribute("data-loaded-src", url); img.style.opacity = "1"; };
      img.onerror = () => { img.removeAttribute("data-loaded-src"); img.style.opacity = "1"; };
      img.src = url;
      if (img.complete && img.naturalWidth > 0) {
        img.setAttribute("data-loaded-src", url);
        img.style.opacity = "1";
      }
    } else {
      img.style.opacity = "1";
    }
    applyLbTransform(false);
    $("lb-title").textContent = title || "病历影像与报告原件";
    $("lb-caption").textContent = caption || "";
    $("img-lightbox").classList.remove("hidden");
  }

  function closeLightbox() {
    lbState.dragging = false;
    $("img-lightbox").classList.add("hidden");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(defaultState(), JSON.parse(raw));
    } catch (_) {}
    return defaultState();
  }

  function saveState() {
    try {
      const copy = Object.assign({}, S, { stethPlaying: false });
      localStorage.setItem(STORE_KEY, JSON.stringify(copy));
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function $(id) { return document.getElementById(id); }

  function toast(title, body, onClick) {
    AUD.playNotify();
    const stack = $("toast-stack");
    const div = document.createElement("div");
    div.className = "toast-card";
    div.innerHTML = `
      <div class="toast-head">
        <span class="toast-info-ico">i</span>
        <span class="toast-title">${esc(title)}</span>
        <span class="toast-x" title="关闭">×</span>
      </div>
      <div class="toast-body">${esc(body)}</div>`;
    div.addEventListener("click", (e) => {
      div.remove();
      if (!e.target.closest(".toast-x") && onClick) onClick();
    });
    stack.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 7500);
  }

  // =========================================================================
  // 1. BOOT DISCLAIMER & WINXP LOGIN
  // =========================================================================
  function initDisclaimer() {
    const bar = $("disclaimer-bar");
    const btn = $("disclaimer-enter-btn");
    const ov = $("disclaimer-overlay");
    let p = 0;
    const tmr = setInterval(() => {
      p += 4;
      bar.style.width = Math.min(100, p) + "%";
      if (p >= 100) {
        clearInterval(tmr);
        btn.classList.remove("hidden");
      }
    }, 125);
    btn.addEventListener("click", () => {
      AUD.init();
      AUD.playClick();
      ov.classList.add("fade-out");
      setTimeout(() => ov.classList.add("hidden"), 560);
      if (S.loggedIn) enterDesktop(true);
      else $("lock-pwd-input").focus();
    });
  }

  function initLogin() {
    $("lock-form").addEventListener("submit", (e) => {
      e.preventDefault();
      AUD.init();
      const v = $("lock-pwd-input").value.trim();
      if (v === "090312") {
        $("lock-msg").textContent = "";
        const wasLoggedIn = !!S.loggedIn;
        S.loggedIn = true;
        saveState();
        AUD.playXpStartup();
        enterDesktop(wasLoggedIn);
      } else {
        AUD.playError();
        $("lock-msg").textContent = "工号密码错误，请核对显示器右下边框便利贴。";
      }
    });
    const hintBtn = $("lock-hint-btn");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        AUD.playClick();
        $("lock-msg").textContent = "密码提示：请查看右下角黄色值班便利贴（陈明工号 090312）。";
      });
    }
    const pwrBtn = $("lock-shutdown-btn");
    if (pwrBtn) {
      pwrBtn.addEventListener("click", () => {
        AUD.playError();
        $("lock-msg").textContent = "夜间急诊临床终端处于值守锁定策略，禁止在未交班前关闭计算机。";
      });
    }
  }

  function enterDesktop(silent) {
    $("lock-screen").classList.add("hidden");
    $("os-desktop").classList.remove("hidden");
    renderDesktopIcons();
    renderStartMenuApps();
    syncActVisuals();
    if (!silent) {
      setTimeout(() => {
        toast("东海医通 RTX · 新消息", "周丽萍、李明远、吴建国在值班期间发来临床通知，请查阅。", () => openApp("rtx"));
      }, 900);
    }
    if (S.act === 4) {
      if (S.doorHeld) {
        S.doorHeld = false;
      }
      if (typeof S.crisisRemainingSec !== "number" || S.crisisRemainingSec <= 0) {
        S.crisisRemainingSec = CRISIS_TOTAL_SEC;
      }
      saveState();
      showCrisisBar();
    }
  }

  // =========================================================================
  // 2. DESKTOP, START MENU, TASKBAR & ACT PROGRESSION
  // =========================================================================
  function renderDesktopIcons() {
    const box = $("desktop-icons");
    const rtxBadge = Object.values(S.unreadRtx || {}).reduce((a, b) => a + b, 0);
    box.innerHTML = APPS.map((a) => {
      let badge = "";
      if (a.id === "rtx" && rtxBadge > 0) badge = `<span class="desk-icon-badge">${rtxBadge}</span>`;
      if (a.id === "access" && S.act >= 4) badge = `<span class="desk-icon-badge">!</span>`;
      if (a.id === "bbs" && S.act >= 4 && !S.bbsCrisisRead) badge = `<span class="desk-icon-badge">!</span>`;
      const svg = XP_DESK_SVGS[a.id] || a.icon;
      return `<div class="desk-icon" data-app="${a.id}" tabindex="0">
        <div class="desk-icon-pic">${svg}${badge}</div>
        <div class="desk-icon-lbl">${esc(a.name)}</div>
      </div>`;
    }).join("");
    box.querySelectorAll(".desk-icon").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        box.querySelectorAll(".desk-icon.selected").forEach((x) => x.classList.remove("selected"));
        el.classList.add("selected");
        AUD.playClick();
        openApp(el.dataset.app);
      });
    });
  }

  function renderStartMenuApps() {
    const col = $("start-app-list");
    col.innerHTML = APPS.map((a) =>
      `<button class="start-app-item" data-app="${a.id}" type="button"><span class="start-app-ico">${XP_DESK_SVGS[a.id] || a.icon}</span><span>${esc(a.name)}</span></button>`
    ).join("");
    col.querySelectorAll(".start-app-item").forEach((b) => {
      b.addEventListener("click", () => {
        AUD.playClick();
        $("start-menu").classList.add("hidden");
        $("btn-start").classList.remove("open");
        openApp(b.dataset.app);
      });
    });
  }

  function syncActVisuals() {
    const crisisActive = !$("door-crisis-bar").classList.contains("hidden");
    document.body.className = `act-${S.act}` + (S.valveClosed ? " valve-closed" : "") + (crisisActive ? " crisis-active" : "");
    $("tray-time").textContent = ACT_TIMES[S.act] || "02:14";
    $("start-act-badge").textContent = ACT_NAMES[S.act] || "第一幕";
    $("start-ending-badge").textContent = `${S.endings.length}/7`;
    const snapBtn = $("start-btn-snap");
    const snapBadge = $("start-snap-badge");
    if (S.snapshot0315) {
      snapBtn.disabled = false;
      snapBadge.textContent = "可回溯";
      snapBadge.className = "start-badge";
    } else {
      snapBtn.disabled = true;
      snapBadge.textContent = "未生成";
      snapBadge.className = "start-badge muted";
    }
    const tempEl = $("tray-temp");
    if (S.act >= 4 && !S.valveClosed) {
      tempEl.textContent = "🌡 4.1℃";
      tempEl.className = "tray-item cold";
      AUD.setAmbientHum(0.036);
    } else if (S.act >= 4 && S.valveClosed) {
      tempEl.textContent = "🌡 11.8℃(阀闭)";
      tempEl.className = "tray-item";
      AUD.setAmbientHum(0.012);
    } else if (S.act === 3) {
      tempEl.textContent = "🌡 9.2℃";
      tempEl.className = "tray-item";
      AUD.setAmbientHum(0.015);
    } else {
      tempEl.textContent = "🌡 16.4℃";
      tempEl.className = "tray-item";
      AUD.setAmbientHum(0);
    }
    $("tray-advance").textContent = S.act < 4 ? "⏭ 推进时段" : (S.act === 4 ? "⏳ 03:20危机中" : "04:15 终极鉴证");
    renderDesktopIcons();
  }

  function makeSnapshot0315() {
    if (S.snapshot0315) return;
    const snap = JSON.parse(JSON.stringify(S));
    snap.snapshot0315 = null;
    snap.endings = [];
    S.snapshot0315 = snap;
  }

  function advanceAct(targetAct) {
    if (targetAct <= S.act) return;
    if (targetAct === 5) {
      if (S.orderChoice === "wet_o2") {
        hideCrisisBar();
        triggerEnding("BE1");
        return;
      }
      if (S.orderChoice === "routine_sign") {
        hideCrisisBar();
        triggerEnding("NE");
        return;
      }
    }
    if (targetAct === 4 && !S.snapshot0315) {
      makeSnapshot0315();
    }
    S.act = targetAct;
    saveState();
    syncActVisuals();

    if (S.act === 2) {
      toast("时钟推进至 02:35", "放射科DR片、检验科危急值及U盘档案均已就绪，请继续交叉查证。");
    } else if (S.act === 3) {
      toast("时钟推进至 02:55", "留观5床、6床与304室1床急需当班医师在HIS下达明确急诊抢救医嘱。", () => openApp("his"));
    } else if (S.act === 4) {
      // Trigger Act IV Fake Zhou Liping knocking crisis (3-minute countdown + >=2 non-human evidences required)!
      S.unreadRtx.dm_zhou = (S.unreadRtx.dm_zhou || 0) + 3;
      S.crisisEvidences = [];
      S.crisisRemainingSec = CRISIS_TOTAL_SEC;
      saveState();
      syncActVisuals();
      AUD.playRtxMsg();
      AUD.playCardBeep(true);
      if (knockTimer) clearTimeout(knockTimer);
      const ep4 = stateEpoch;
      knockTimer = setTimeout(() => {
        knockTimer = null;
        if (ep4 === stateEpoch && S.act === 4) AUD.playPoliteKnocks();
      }, 1100);
      showCrisisBar();
      toast("东海医通 RTX · 周丽萍发来急讯（03:20）", "“陈医生，我人就在你值班室门外端着血气标本呢，你帮我拧开下门把拿一下呗？”（请于 3 分钟内查证至少 2 处非人异常证据！）", () => {
        S.selectedRtx = "dm_zhou";
        openApp("rtx");
      });
      if (openWins.rtx) renderApp("rtx");
      if (openWins.access) renderApp("access");
      if (openWins.bbs) renderApp("bbs");
    } else if (S.act === 5) {
      hideCrisisBar();
      S.qinConnected = true;
      S.unreadRtx.dm_qin = 1;
      saveState();
      syncActVisuals();
      AUD.playNotify();
      toast("OA草稿箱刷新（03:55）& RTX绝密专线接入（04:15）", "秦婉清（对外衔接：市疾控特殊环境医学科 / 0717-MED-01）已接入东海医通加密频道！", () => {
        S.selectedRtx = "dm_qin";
        openApp("rtx");
      });
      if (openWins.oa) renderApp("oa");
      if (openWins.rtx) renderApp("rtx");
      if (openWins.his) renderApp("his");
    }
  }

  function showCrisisBar() {
    $("dcb-title").textContent = "【物理警报 · 03:20】值班室门外读卡器滴响 · 门把手正在被拧动！";
    $("dcb-sub").textContent = "有人顶在门外冒充周丽萍催你开门——请于 3 分钟倒计时归零前，至少查找并核实 2 处证明门外绝非人类的异常证据再拒绝开门！";
    $("btn-open-door").disabled = false;
    $("btn-hold-door").disabled = false;
    $("door-crisis-bar").classList.remove("hidden");
    document.body.classList.add("crisis-active");
    updateCrisisHud();
    startCrisisCountdown();
  }
  function hideCrisisBar() {
    stopCrisisCountdown();
    $("door-crisis-bar").classList.add("hidden");
    document.body.classList.remove("crisis-active");
  }

  function handleManualAdvance() {
    AUD.playClick();
    if (S.act === 1) { advanceAct(2); return; }
    if (S.act === 2) { advanceAct(3); return; }
    if (S.act === 3) {
      if (!S.orderSubmitted) {
        openDialog("尚未下达急诊医嘱", "304室周建国（#09-412）及留观5、6床仍等待您下达急救医嘱。确定不先开医嘱直接推进至 03:20 吗？（将自动生成03:15回溯快照）", [
          { label: "先去HIS开医嘱", cls: "primary", fn: () => openApp("his") },
          { label: "直接推进至03:20", cls: "", fn: () => advanceAct(4) }
        ]);
      } else {
        advanceAct(4);
      }
      return;
    }
    if (S.act === 4) {
      toast("03:20 门外危局尚未处置", "请于 3 分钟倒计时归零前，在工作站中查找并核实至少 2 处证明门外不是人类的异常证据，再决定开门或维持反锁。");
      return;
    }
    if (S.act === 5) {
      if (!S.crossDbUnlocked) {
        openDialog("04:15 终局选项", "您尚未解锁1999跨库历史档案。您可以继续留在终端补齐全部证据链后再在RTX回复秦婉清，或直接熬至06:30交班。", [
          { label: "继续查证 / 打开RTX", cls: "primary", fn: () => { S.selectedRtx = "dm_qin"; openApp("rtx"); } },
          { label: "不予深究，等待06:30天亮", cls: "danger", fn: () => triggerEnding("NE") }
        ]);
      } else {
        S.selectedRtx = "dm_qin";
        openApp("rtx");
      }
    }
  }

  // =========================================================================
  // 3. WINDOW MANAGER
  // =========================================================================
  function openApp(appId) {
    if (openWins[appId]) {
      if (openWins[appId].minimized) {
        openWins[appId].minimized = false;
        openWins[appId].el.classList.remove("minimized");
      }
      focusWindow(appId);
      renderApp(appId);
      if (appId === "pacs") setTimeout(drawPacsCanvas, 30);
      if (appId === "monitor") setTimeout(drawMonitorVisuals, 30);
      return;
    }
    const spec = APPS.find((a) => a.id === appId);
    if (!spec) return;
    const win = document.createElement("div");
    win.className = "xp-window";
    win.dataset.app = appId;
    const vw = window.innerWidth;
    const isCompactViewport = vw <= 940 || window.innerHeight <= 540;
    const topOff = document.body.classList.contains("crisis-active") ? (vw <= 760 && window.innerHeight > 540 ? 132 : 48) : 0;
    const vh = window.innerHeight - 36 - topOff;
    const w = Math.min(spec.w, vw - 16);
    const h = Math.min(spec.h, vh - 16);
    const x = Math.max(6, Math.min(spec.x + Object.keys(openWins).length * 14, vw - w - 8));
    const y = Math.max(6, Math.min(spec.y + Object.keys(openWins).length * 10, Math.max(6, vh - h - 8)));
    win.style.left = x + "px";
    win.style.top = y + "px";
    win.style.width = w + "px";
    win.style.height = h + "px";
    win.style.zIndex = ++zTop;
    if (isCompactViewport) win.classList.add("maximized");

    win.innerHTML = `
      <div class="xp-titlebar">
        <div class="xp-tb-title"><span class="xp-tb-ico">${XP_DESK_SVGS[appId] || spec.icon}</span><span>${esc(spec.name)}</span></div>
        <div class="xp-tb-controls">
          <button class="xp-tb-btn btn-min" type="button" title="最小化">_</button>
          <button class="xp-tb-btn btn-max" type="button" title="最大化/还原">□</button>
          <button class="xp-close-x btn-close" type="button" title="关闭">×</button>
        </div>
      </div>
      <div class="xp-menubar" aria-hidden="true">
        <span>文件(<u>F</u>)</span><span>编辑(<u>E</u>)</span><span>查看(<u>V</u>)</span><span>工具(<u>T</u>)</span><span>帮助(<u>H</u>)</span>
      </div>
      <div class="xp-win-body" id="win-body-${appId}"></div>
      <div class="xp-statusbar" aria-hidden="true">
        <span>${esc(spec.status || "就绪")}</span>
        <span class="xp-sb-right">东海一院内网 · 10.7.12.40</span>
      </div>
    `;
    $("window-layer").appendChild(win);

    openWins[appId] = { el: win, spec, max: isCompactViewport, minimized: false };
    win.addEventListener("mousedown", () => focusWindow(appId));
    win.querySelector(".btn-min").addEventListener("click", (e) => {
      e.stopPropagation();
      AUD.playClick();
      minimizeApp(appId);
    });
    win.querySelector(".btn-close").addEventListener("click", (e) => {
      e.stopPropagation();
      AUD.playClick();
      closeApp(appId);
    });
    const toggleMax = () => {
      AUD.playClick();
      win.classList.toggle("maximized");
      if (openWins[appId]) openWins[appId].max = win.classList.contains("maximized");
      if (appId === "pacs") setTimeout(drawPacsCanvas, 30);
      if (appId === "monitor") setTimeout(drawMonitorVisuals, 30);
    };
    win.querySelector(".btn-max").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMax();
    });
    win.querySelector(".xp-titlebar").addEventListener("dblclick", (e) => {
      if (e.target.closest("button")) return;
      toggleMax();
    });
    const unbindDrag = makeDraggable(win, win.querySelector(".xp-titlebar"));
    openWins[appId].unbindDrag = unbindDrag;
    focusWindow(appId);
    renderApp(appId);
    renderTaskbarWindows();
  }

  function minimizeApp(appId) {
    const w = openWins[appId];
    if (!w || w.minimized) return;
    if (appId === "monitor") stopMonitorAudio();
    w.minimized = true;
    w.el.classList.add("minimized");
    if (activeWin === appId) {
      let bestId = null;
      let bestZ = -1;
      Object.keys(openWins).forEach((k) => {
        if (!openWins[k].minimized) {
          const z = parseInt(openWins[k].el.style.zIndex || "0", 10);
          if (z > bestZ) { bestZ = z; bestId = k; }
        }
      });
      activeWin = bestId;
      Object.keys(openWins).forEach((k) => {
        openWins[k].el.classList.toggle("inactive", k !== activeWin);
      });
    }
    renderTaskbarWindows();
  }

  function restoreApp(appId) {
    const w = openWins[appId];
    if (!w) return;
    w.minimized = false;
    w.el.classList.remove("minimized");
    focusWindow(appId);
    if (appId === "pacs") setTimeout(drawPacsCanvas, 30);
    if (appId === "monitor") setTimeout(drawMonitorVisuals, 30);
    if (appId === "rtx") renderApp("rtx");
    if (appId === "bbs") renderApp("bbs");
  }

  function closeApp(appId) {
    if (!openWins[appId]) return;
    if (appId === "monitor") stopMonitorAudio();
    if (openWins[appId].unbindDrag) openWins[appId].unbindDrag();
    openWins[appId].el.remove();
    delete openWins[appId];
    if (activeWin === appId) {
      let bestId = null;
      let bestZ = -1;
      Object.keys(openWins).forEach((k) => {
        if (!openWins[k].minimized) {
          const z = parseInt(openWins[k].el.style.zIndex || "0", 10);
          if (z > bestZ) { bestZ = z; bestId = k; }
        }
      });
      activeWin = bestId;
      Object.keys(openWins).forEach((k) => {
        openWins[k].el.classList.toggle("inactive", k !== activeWin);
      });
    }
    renderTaskbarWindows();
  }

  function focusWindow(appId) {
    const wasActive = (activeWin === appId);
    if (openWins[appId] && openWins[appId].minimized) {
      openWins[appId].minimized = false;
      openWins[appId].el.classList.remove("minimized");
    }
    Object.keys(openWins).forEach((k) => {
      openWins[k].el.classList.toggle("inactive", k !== appId);
    });
    if (openWins[appId]) {
      openWins[appId].el.style.zIndex = ++zTop;
      activeWin = appId;
    }
    if (!wasActive && appId === "rtx" && S.unreadRtx && S.unreadRtx[S.selectedRtx]) {
      delete S.unreadRtx[S.selectedRtx];
      saveState();
      renderDesktopIcons();
    }
    if (appId === "rtx" && S.act === 4 && S.selectedRtx === "dm_zhou") {
      recordCrisisEvidence("rtx_ip", "东海医通 RTX 异常来源（物理断线端口 PORT-E304 / 10.7.17.99）");
    }
    if (appId === "access" && S.act === 4) {
      recordCrisisEvidence("access_log", "门禁审计异常冲突（NUR-018 在抢救室未出却连续两次刷入304）");
    }
    if (!wasActive && appId === "bbs" && S.act >= 4 && !S.bbsCrisisRead) {
      S.bbsCrisisRead = true;
      saveState();
      renderDesktopIcons();
    }
    renderTaskbarWindows();
  }

  function renderTaskbarWindows() {
    const tb = $("tb-windows");
    tb.innerHTML = Object.keys(openWins).map((id) => {
      const w = openWins[id];
      const sp = w.spec;
      const cls = w.minimized ? "minimized" : (activeWin === id ? "active" : "");
      return `<button class="tb-win-btn ${cls}" data-app="${id}" type="button" title="${w.minimized ? "点击还原窗口" : (activeWin === id ? "点击最小化" : "点击切换窗口")}">${sp.icon} ${esc(sp.name)}</button>`;
    }).join("");
    tb.querySelectorAll(".tb-win-btn").forEach((b) => {
      b.addEventListener("click", () => {
        AUD.playClick();
        const id = b.dataset.app;
        const w = openWins[id];
        if (!w) return;
        if (w.minimized) restoreApp(id);
        else if (activeWin === id) minimizeApp(id);
        else focusWindow(id);
      });
    });
  }

  function makeDraggable(win, handle) {
    let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
    handle.addEventListener("mousedown", (e) => {
      if (e.target.closest("button") || win.classList.contains("maximized")) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = win.offsetLeft; oy = win.offsetTop;
      focusWindow(win.dataset.app);
    });
    const onMove = (e) => {
      if (!dragging) return;
      const layer = $("window-layer");
      const maxX = Math.max(0, (layer ? layer.clientWidth : window.innerWidth) - 120);
      const maxY = Math.max(0, (layer ? layer.clientHeight : (window.innerHeight - 36)) - 34);
      win.style.left = Math.max(0, Math.min(maxX, ox + (e.clientX - sx))) + "px";
      win.style.top = Math.max(0, Math.min(maxY, oy + (e.clientY - sy))) + "px";
    };
    const onUp = () => { dragging = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }

  function openDialog(title, msg, buttons) {
    const card = $("os-dialog-card");
    card.innerHTML = `
      <div class="xp-titlebar">
        <span>${esc(title)}</span>
        <button class="xp-close-x" id="dlg-x" type="button">×</button>
      </div>
      <div class="xp-modal-body">
        <div style="white-space:pre-wrap;line-height:1.7;margin-bottom:14px;">${esc(msg)}</div>
        <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;" id="dlg-btns"></div>
      </div>
    `;
    const btnBox = card.querySelector("#dlg-btns");
    buttons.forEach((b) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "xp-btn " + (b.cls || "");
      el.textContent = b.label;
      el.addEventListener("click", () => {
        AUD.playClick();
        $("os-dialog").classList.add("hidden");
        if (b.fn) b.fn();
      });
      btnBox.appendChild(el);
    });
    card.querySelector("#dlg-x").addEventListener("click", () => $("os-dialog").classList.add("hidden"));
    $("os-dialog").classList.remove("hidden");
  }

  function renderApp(appId) {
    const body = $("win-body-" + appId);
    if (!body) return;
    if (appId === "his") renderHis(body);
    else if (appId === "pacs") renderPacs(body);
    else if (appId === "monitor") renderMonitor(body);
    else if (appId === "oa") renderOa(body);
    else if (appId === "rtx") renderRtx(body);
    else if (appId === "phone") renderPhone(body);
    else if (appId === "access") renderAccess(body);
    else if (appId === "notebook") renderNotebook(body);
    else if (appId === "usb") renderUsb(body);
    else if (appId === "guide") renderGuide(body);
    else if (appId === "bbs") renderBbs(body);
  }

  // =========================================================================
  // 4. APP 1: HIS 急诊工作站（16例队列 + 医嘱 + 历史库条件检索 + 1999四重跨库）
  // =========================================================================
  function renderHis(body) {
    body.innerHTML = `
      <div class="xp-tabs">
        <button class="xp-tab ${S.hisTab === "queue" ? "active" : ""}" data-tab="queue" type="button">今夜急诊队列（16）</button>
        <button class="xp-tab ${S.hisTab === "archive" ? "active" : ""}" data-tab="archive" type="button">HIS历史病历库（条件检索）</button>
        <button class="xp-tab ${S.hisTab === "legacy" ? "active" : ""}" data-tab="legacy" type="button">市域历史迁移库 Legacy_HL7_RO</button>
      </div>
      <div id="his-content" style="flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden;"></div>
    `;
    body.querySelectorAll(".xp-tab").forEach((t) => {
      t.addEventListener("click", () => { AUD.playClick(); S.hisTab = t.dataset.tab; renderHis(body); });
    });
    const content = body.querySelector("#his-content");
    if (S.hisTab === "queue") renderHisQueue(content);
    else if (S.hisTab === "archive") renderHisArchive(content);
    else renderHisLegacy(content);
  }

  function renderHisQueue(container) {
    const cur = EMR.PATIENTS.find((p) => p.id === S.selectedPatient) || EMR.PATIENTS[0];
    const listHtml = EMR.PATIENTS.map((p) => {
      const lvCls = p.isGhost ? "ghost" : (p.level.includes("Ⅰ级") ? "lv1" : "");
      return `<div class="his-row ${p.id === cur.id ? "active" : ""}" data-pid="${p.id}">
        <div class="his-row-top">
          <span class="his-row-id">${esc(p.id)} ${esc(p.name)}</span>
          <span class="his-row-lv ${lvCls}">${esc(p.isGhost ? "异常挂号" : p.level.split("（")[0])}</span>
        </div>
        <div class="his-row-sub">${esc(p.bed)} · ${esc(p.diagShort)}</div>
      </div>`;
    }).join("");

    const v = cur.vitals;
    const coldTemp = v.temp.includes("34.");
    const labsHtml = cur.labs.map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`).join("");
    const attachHtml = (cur.attachments && cur.attachments.length)
      ? `<div class="emr-sec"><div class="emr-sec-h">【影像胶片与纸质报告扫描原件】（点击放大查验）</div>
           <div class="emr-attach-grid">
             ${cur.attachments.map((att, idx) => `
               <div class="emr-attach-card" data-att-idx="${idx}" title="点击全屏高清查看原件">
                 <img class="emr-attach-thumb" src="${esc(imgUrl(att.src))}" alt="${esc(att.title)}" loading="lazy" decoding="async" />
                 <div class="emr-attach-info">
                   <div class="emr-attach-title">📎 ${esc(att.title)}</div>
                   <div class="emr-attach-cap">${esc(att.caption)}</div>
                   <div class="emr-attach-hint">🔍 点击全屏查看高清原件</div>
                 </div>
               </div>`).join("")}
           </div>
         </div>`
      : "";

    let extraHtml = "";
    if (cur.hasPacs) {
      extraHtml += `<div style="margin:10px 0;">
        <button class="xp-btn primary" id="btn-jump-pacs" type="button">🩻 在PACS数字工作站调阅 ${esc(cur.hasPacs)}</button>
        ${cur.id === "#09-412" ? `<button class="xp-btn" id="btn-jump-mon" type="button" style="margin-left:6px;">📈 查看304三测单与50Hz听诊声谱</button>` : ""}
      </div>`;
    }
    if (cur.hasRevision990417) {
      extraHtml += `
        <div style="margin:10px 0;padding:8px 10px;background:#f1f5f9;border:1px solid #cbd5e1;">
          <label style="cursor:pointer;font-size:12.5px;">
            <input type="checkbox" id="chk-rev990417" ${S.showRev990417 ? "checked" : ""} />
            显示电子病历「三级检诊底层修订痕迹」
          </label>
          ${S.showRev990417 ? `
            <div class="rev-box">
              <div style="font-family:var(--font-mono);font-size:11.5px;color:#991b1b;">
                修订时间：${esc(cur.revision990417.timestamp)} ｜ 操作工号：${esc(cur.revision990417.operator)}
              </div>
              <div class="rev-struck">${esc(cur.revision990417.struck)}</div>
              <div class="rev-insert">【强制覆写医嘱建议】：${esc(cur.revision990417.inserted)}</div>
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
                ${S.rev990417Rejected
                  ? `<span style="color:#15803d;font-weight:bold;">✓ 已驳回该异常外部覆写并锁定病历只读校验</span>`
                  : `<button class="xp-btn danger" id="btn-accept-990417" type="button">确认并执行覆写医嘱</button>
                     <button class="xp-btn success" id="btn-reject-990417" type="button">驳回异常工号覆写并锁定</button>`}
              </div>
            </div>` : ""}
        </div>`;
    }
    if (cur.isGhost) {
      extraHtml += `
        <div class="rev-box">
          <div style="font-weight:bold;color:#991b1b;margin-bottom:6px;">系统分诊流水处置操作（实收金额：-0.00元）</div>
          ${S.ghostRejected
            ? `<span style="color:#15803d;font-weight:bold;">✓ 已标记为负零幽灵异常流水并拒绝接诊</span>`
            : `<button class="xp-btn danger" id="btn-accept-ghost" type="button">接诊并打开空白病程</button>
               <button class="xp-btn success" id="btn-reject-ghost" type="button" style="margin-left:8px;">标记异常流水 · 拒绝接诊</button>`}
        </div>`;
    }
    if (cur.requiresOrders) {
      const pickedOrder = hisOrderDraft || S.orderChoice;
      const lockedOrder = S.act >= 5;
      const optsHtml = EMR.CLINICAL_ORDERS.map((o) => `
        <label class="order-opt" style="${lockedOrder ? "opacity:0.72;cursor:default;" : ""}">
          <div><input type="radio" name="er_order" value="${o.id}" ${pickedOrder === o.id ? "checked" : ""} ${lockedOrder ? "disabled" : ""} />
            <span class="order-opt-title">${esc(o.title)}</span>
          </div>
          <div class="order-opt-det">${esc(o.detail)}</div>
        </label>
      `).join("");
      extraHtml += `
        <div class="order-panel">
          <div style="font-weight:bold;color:#0f294a;margin-bottom:4px;">急诊抢救医嘱签发台（统一适用于 #09-411、#09-412、#09-413 三例同源重症）</div>
          <div style="font-size:11.5px;color:#475569;margin-bottom:6px;">
            当前签发状态：${S.orderSubmitted
              ? `<b style="color:#0f626e;">已签发（${esc((EMR.CLINICAL_ORDERS.find(x => x.id === S.orderChoice) || {}).title || "")}）</b>`
              : `<b style="color:#b91c1c;">尚未下达正式抢救医嘱</b>`}
          </div>
          ${optsHtml}
          <div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${S.act >= 5
              ? `<span style="font-size:12px;color:#0f3d7a;font-weight:bold;">🔒 已过抢救执行窗口，本夜抢救医嘱已锁定归档（如需重选请通过开始菜单回溯03:15快照）。</span>`
              : `<button class="xp-btn primary" id="btn-submit-order" type="button">${S.orderSubmitted ? "修改并重新签发医嘱" : "签发急诊抢救医嘱"}</button>
                 <span style="font-size:11.5px;color:#64748b;">签发医嘱前建议结合检验指标、药事通告及历史档案仔细权衡禁忌。</span>`}
          </div>
        </div>`;
    }

    const prevHisList = container.querySelector(".his-list");
    if (prevHisList) uiScroll.hisList = prevHisList.scrollTop;
    const prevHisDetail = container.querySelector(".his-detail");
    if (prevHisDetail && uiScroll.hisPid === cur.id) uiScroll.hisDetail = prevHisDetail.scrollTop;
    else uiScroll.hisDetail = 0;
    uiScroll.hisPid = cur.id;

    container.innerHTML = `
      <div class="his-split">
        <div class="his-list">${listHtml}</div>
        <div class="his-detail selectable">
          <div class="emr-header">
            <div class="emr-title">${esc(cur.id)} ${esc(cur.name)}（${esc(cur.sex)}，${esc(cur.age)}岁）</div>
            <div class="emr-meta">${esc(cur.bed)} ｜ 就诊：${esc(cur.time)} ｜ 医师：${esc(cur.doctor)}</div>
          </div>
          <div class="vitals-bar">
            <div class="vital-cell ${coldTemp ? "cold" : ""}">体温(T)<b>${esc(v.temp)}</b></div>
            <div class="vital-cell">脉搏(P)<b>${esc(v.hr)}</b></div>
            <div class="vital-cell">呼吸(R)<b>${esc(v.rr)}</b></div>
            <div class="vital-cell">血压(BP)<b>${esc(v.bp)}</b></div>
            <div class="vital-cell">血氧(SpO2)<b>${esc(v.spo2)}</b></div>
          </div>
          <div class="emr-sec"><div class="emr-sec-h">【主诉】</div><div>${esc(cur.chief)}</div></div>
          <div class="emr-sec"><div class="emr-sec-h">【现病史】</div><div>${esc(cur.hpi)}</div></div>
          <div class="emr-sec"><div class="emr-sec-h">【既往史】</div><div>${esc(cur.pmh)}</div></div>
          <div class="emr-sec"><div class="emr-sec-h">【体格检查】</div><div>${esc(cur.exam)}</div></div>
          <div class="emr-sec"><div class="emr-sec-h">【辅助与实验室检查】</div>
            <table class="lab-table"><tbody>${labsHtml}</tbody></table>
          </div>
          ${attachHtml}
          <div class="emr-sec"><div class="emr-sec-h">【病程与护理记录】</div><div>${esc(cur.course)}</div></div>
          ${extraHtml}
        </div>
      </div>
    `;
    const newHisList = container.querySelector(".his-list");
    if (newHisList) newHisList.scrollTop = uiScroll.hisList;
    const newHisDetail = container.querySelector(".his-detail");
    if (newHisDetail) newHisDetail.scrollTop = uiScroll.hisDetail;

    container.querySelectorAll(".his-row").forEach((r) => {
      r.addEventListener("click", () => {
        AUD.playClick();
        S.selectedPatient = r.dataset.pid;
        if (S.act === 1) advanceAct(2);
        renderHisQueue(container);
      });
    });
    const jp = container.querySelector("#btn-jump-pacs");
    if (jp) jp.addEventListener("click", () => { AUD.playClick(); S.pacsStudy = cur.hasPacs; openApp("pacs"); });
    const jm = container.querySelector("#btn-jump-mon");
    if (jm) jm.addEventListener("click", () => { AUD.playClick(); openApp("monitor"); });
    container.querySelectorAll(".emr-attach-card").forEach((card) => {
      card.addEventListener("click", () => {
        const att = cur.attachments && cur.attachments[Number(card.dataset.attIdx)];
        if (att) openLightbox(att.src, `${cur.id} ${cur.name} · ${att.title}`, att.caption);
      });
    });

    const chk = container.querySelector("#chk-rev990417");
    if (chk) chk.addEventListener("change", () => {
      AUD.playClick();
      S.showRev990417 = chk.checked;
      saveState();
      renderHisQueue(container);
    });
    const bAcc = container.querySelector("#btn-accept-990417");
    if (bAcc) bAcc.addEventListener("click", () => {
      AUD.playError();
      triggerEnding("BE2");
    });
    const bRej = container.querySelector("#btn-reject-990417");
    if (bRej) bRej.addEventListener("click", () => {
      AUD.playNotify();
      S.rev990417Rejected = true;
      saveState();
      toast("EMR审计锁死", "已驳回非法外部工号 990417 之覆写指令，保留原始电子日志。");
      renderHisQueue(container);
    });
    const gAcc = container.querySelector("#btn-accept-ghost");
    if (gAcc) gAcc.addEventListener("click", () => {
      AUD.playError();
      triggerEnding("BE2");
    });
    const gRej = container.querySelector("#btn-reject-ghost");
    if (gRej) gRej.addEventListener("click", () => {
      AUD.playNotify();
      S.ghostRejected = true;
      saveState();
      toast("分诊异常拦截", "已将 -0.00元 幽灵流水 #09-414* 隔离标注，拒绝纳入304床位。");
      renderHisQueue(container);
    });
    container.querySelectorAll('input[name="er_order"]').forEach((r) => {
      r.addEventListener("change", () => { hisOrderDraft = r.value; });
    });
    const bOrd = container.querySelector("#btn-submit-order");
    if (bOrd) bOrd.addEventListener("click", () => {
      const sel = container.querySelector('input[name="er_order"]:checked');
      if (!sel) { AUD.playError(); toast("未选择方案", "请先在上方勾选一套抢救医嘱方案。"); return; }
      AUD.playNotify();
      S.orderChoice = sel.value;
      hisOrderDraft = sel.value;
      S.orderSubmitted = true;
      saveState();
      if (openWins.rtx) renderApp("rtx");
      if (S.act < 3) advanceAct(3);
      if (sel.value === "hf_diuretic") {
        toast("医嘱已下达 · 临床预警", "静推呋塞米及硝普钠后，304室周建国血压骤降至74/46mmHg！护士紧急停泵扩容抢救勉强稳住，请复查BNP与低血压禁忌！");
      } else if (sel.value === "wet_o2") {
        toast("医嘱已下达", "已按常规湿化给氧及雾化方案送达护士站执行。随着时间推移请密切监测304室动态。");
      } else if (sel.value === "dry_o2") {
        toast("特异医嘱已签发", "护士站已拔除湿化瓶切换纯干燥储氧面罩纯氧+干式保温！304室SpO2企稳回升至87%。");
      } else {
        toast("已按总值班口径签报", "常规肺水肿诊断已上传院总值班室。");
      }
      renderHisQueue(container);
      if (S.act === 3) {
        setTimeout(() => {
          if (S.act === 3) {
            toast("值班时间推进", "医嘱已落单。您可继续查证剩余档案，或点击右下角【⏭ 推进时段】进入 03:20 后半夜。", () => advanceAct(4));
          }
        }, 1200);
      }
    });
  }

  function renderHisArchive(container) {
    const q = (S.hisQuery || "").trim();
    let matches = [];
    let hiddenHit = false;
    const qNorm = normHalfWidth(q).toUpperCase();
    if (qNorm === "DHIT-19991203-103" || qNorm === "DHIT-HOSP-01-19991203-103") {
      hiddenHit = true;
    } else if (q.length > 0) {
      const ql = q.toLowerCase();
      matches = EMR.HIS_ARCHIVE.filter((r) =>
        `${r.id} ${r.date} ${r.name} ${r.dept} ${r.diag} ${r.tags} ${r.body}`.toLowerCase().includes(ql)
      );
    }

    container.innerHTML = `
      <div class="search-bar">
        <input id="his-q-inp" class="xp-input" style="flex:1;min-width:220px;" type="text"
          value="${esc(S.hisQuery)}" />
        <button id="his-q-btn" class="xp-btn primary" type="button">条件检索</button>
        <button id="his-q-clr" class="xp-btn" type="button">清空</button>
      </div>
      <div style="flex:1;overflow-y:auto;background:#f8fafc;padding-bottom:14px;" class="selectable">
        ${hiddenHit ? `
          <div class="archive-card" style="border:2px solid #b45309;background:#fffbeb;">
            <div class="archive-card-h"><span>【1999绝密封存暗码命中】DHIT-19991203-103</span><span>隐藏档案</span></div>
            <div class="archive-card-b">${
              (S.usbLayer2Unlocked && S.crossDbUnlocked)
                ? "系统核验通过：您已集齐1999年103室全部证据与陈明U盘双层密档。是否立刻调阅十年前那夜留存于织物深处的隐藏回响？"
                : "检索命中1999年封存索引号，但本地鉴权残缺：须先完成【1999市域跨库解锁】并解开【陈明U盘第二层加密笔记】后方可展开隐藏影像。"
            }</div>
            ${(S.usbLayer2Unlocked && S.crossDbUnlocked)
              ? `<div style="margin-top:10px;"><button class="xp-btn primary" id="btn-trigger-ex" type="button">展开隐藏结局《白大褂内衬的字》</button></div>`
              : ""}
          </div>` : (
          !q
            ? `<div style="padding:28px;text-align:center;color:#64748b;line-height:1.8;">
                 <b>东海市第一人民医院 HIS 历史病历库（2005—2009）</b><br/>
                 基于院内病案保密规定，本库关闭全量列表浏览，请在上方输入检索条件执行条件查询。
               </div>`
            : (matches.length === 0
                ? `<div style="padding:24px;text-align:center;color:#991b1b;">未检索到包含「${esc(q)}」的历史病历记录。</div>`
                : `<div style="padding:8px 14px;font-size:12px;color:#475569;">共检索到 <b>${matches.length}</b> 条匹配病历（按时间顺序排列）：</div>` +
                  matches.map((r, mIdx) => `
                    <div class="archive-card">
                      <div class="archive-card-h">
                        <span>${esc(r.id)} ｜ ${esc(r.name)}（${esc(r.sex)}，${esc(r.age)}岁）｜ ${esc(r.diag)}</span>
                        <span style="font-family:var(--font-mono);font-size:11.5px;color:#475569;">${esc(r.date)} · ${esc(r.dept)}</span>
                      </div>
                      <div class="archive-card-b">${esc(r.body)}</div>
                      ${(r.attachments && r.attachments.length) ? `
                        <div class="emr-attach-grid" style="margin-top:10px;">
                          ${r.attachments.map((att, aIdx) => `
                            <div class="emr-attach-card arch-att-card" data-midx="${mIdx}" data-aidx="${aIdx}" title="点击全屏查看归档扫描原件">
                              <img class="emr-attach-thumb" src="${esc(imgUrl(att.src))}" alt="${esc(att.title)}" loading="lazy" decoding="async" />
                              <div class="emr-attach-info">
                                <div class="emr-attach-title">📎 ${esc(att.title)}</div>
                                <div class="emr-attach-cap">${esc(att.caption)}</div>
                                <div class="emr-attach-hint">🔍 点击全屏查看归档扫描原件</div>
                              </div>
                            </div>`).join("")}
                        </div>` : ""}
                    </div>`).join("")
              )
        )}
      </div>
    `;

    const doSearch = () => {
      AUD.playClick();
      S.hisQuery = container.querySelector("#his-q-inp").value.trim();
      renderHisArchive(container);
    };
    container.querySelector("#his-q-btn").addEventListener("click", doSearch);
    container.querySelector("#his-q-inp").addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
    container.querySelector("#his-q-clr").addEventListener("click", () => { S.hisQuery = ""; renderHisArchive(container); });
    const bEx = container.querySelector("#btn-trigger-ex");
    if (bEx) bEx.addEventListener("click", () => triggerEnding("EX"));
    container.querySelectorAll(".arch-att-card").forEach((card) => {
      card.addEventListener("click", () => {
        const rec = matches[Number(card.dataset.midx)];
        const att = rec && rec.attachments && rec.attachments[Number(card.dataset.aidx)];
        if (att) openLightbox(att.src, `${rec.id} ${rec.name} · ${att.title}`, att.caption);
      });
    });
  }

  function renderHisLegacy(container) {
    if (!S.crossDbUnlocked) {
      container.innerHTML = `
        <div style="flex:1;overflow-y:auto;background:#f1f5f9;padding:12px;">
          <div class="legacy-form-box">
            <div style="font-weight:bold;font-size:14.5px;color:#0f294a;border-bottom:2px solid #1e3a5f;padding-bottom:6px;">
              东海市区域卫生信息共享试点 · 历史病历迁移只读库（Legacy_HL7_RO）
            </div>
            <div style="font-size:12px;color:#475569;margin-top:8px;line-height:1.65;">
              本只读接口挂载1998—2002年市属高校校医院历史归档卷宗。请严格对照信息中心《操作规范（内测v0.9）》填写全部四项复合索引字段进行精确鉴权（当前失败次数：<span id="lg-fail-cnt">${S.crossDbFails}</span>）：
            </div>
            <div class="legacy-grid">
              <div class="legacy-field"><label>1. ORG_CODE（源机构行政编码）</label><input id="lg-org" class="xp-input" /></div>
              <div class="legacy-field"><label>2. EVENT_DATE（原案发8位自然日）</label><input id="lg-date" class="xp-input" /></div>
              <div class="legacy-field"><label>3. WARD_ROOM（原收治观察室房号）</label><input id="lg-room" class="xp-input" /></div>
              <div class="legacy-field"><label>4. VITAL_LOCK（异常核心死锁体温）</label><input id="lg-vital" class="xp-input" /></div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <button id="lg-submit" class="xp-btn primary" type="button">执行四字段HL7鉴权检索</button>
              <span id="lg-msg" style="font-size:12px;color:#b91c1c;"></span>
            </div>
          </div>
        </div>`;
      const doLegacySubmit = () => {
        const org = normHalfWidth(container.querySelector("#lg-org").value).trim().toUpperCase();
        const dt = normHalfWidth(container.querySelector("#lg-date").value).trim().replace(/[-/.\s年月日]/g, "");
        const rm = normHalfWidth(container.querySelector("#lg-room").value).trim().replace(/[^\d]/g, "");
        const vit = normHalfWidth(container.querySelector("#lg-vital").value).trim().replace(/[℃°c度\s]/gi, "");
        if (org === "DHIT-HOSP-01" && dt === "19991203" && rm === "103" && (vit === "34.2" || vit === "34.20")) {
          AUD.playNotify();
          S.crossDbUnlocked = true;
          saveState();
          if (S.act < 3) advanceAct(3);
          toast("1999跨库鉴权成功", "已调出东海理工校医院103室三例绝密旧档！PACS 1999影像档案比对功能已开放。");
          renderHisLegacy(container);
        } else {
          AUD.playError();
          S.crossDbFails++;
          saveState();
          const fc = container.querySelector("#lg-fail-cnt");
          if (fc) fc.textContent = S.crossDbFails;
          const bad = [];
          if (org !== "DHIT-HOSP-01") bad.push("ORG_CODE");
          if (dt !== "19991203") bad.push("EVENT_DATE");
          if (rm !== "103") bad.push("WARD_ROOM");
          if (vit !== "34.2" && vit !== "34.20") bad.push("VITAL_LOCK");
          container.querySelector("#lg-msg").textContent = `鉴权拒绝：校验未通过字段 [${bad.join(" / ")}]（审计日志已记）。`;
        }
      };
      container.querySelector("#lg-submit").addEventListener("click", doLegacySubmit);
      container.querySelectorAll(".legacy-field input").forEach((inp) => {
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") doLegacySubmit(); });
      });
    } else {
      container.innerHTML = `
        <div style="padding:8px 14px;background:#ecfdf5;border-bottom:1px solid #6ee7b7;font-size:12.5px;color:#065f46;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span><b>✓ HL7四重鉴权已通过</b>：东海理工学院校医院（DHIT-HOSP-01）1999-12-03 封存卷宗（共3份）</span>
          <button id="lg-go-pacs" class="xp-btn success" type="button">🩻 前往PACS对照1999 #112与今夜#09-412胸片档案</button>
        </div>
        <div style="flex:1;overflow-y:auto;background:#f8fafc;padding-bottom:14px;" class="selectable">
          ${EMR.LEGACY_1999.map((r, rIdx) => `
            <div class="archive-card" style="border-left:4px solid #1e3a5f;">
              <div class="archive-card-h">
                <span>${esc(r.id)} ｜ ${esc(r.patient)}</span>
                <span style="font-family:var(--font-mono);font-size:11.5px;">${esc(r.date)} · ${esc(r.room)}</span>
              </div>
              <div class="archive-card-b">${esc(r.body)}</div>
              ${(r.attachments && r.attachments.length) ? `
                <div class="emr-attach-grid" style="margin-top:10px;">
                  ${r.attachments.map((att, aIdx) => `
                    <div class="emr-attach-card legacy-att-card" data-ridx="${rIdx}" data-aidx="${aIdx}" title="点击全屏查看1999原片">
                      <img class="emr-attach-thumb" src="${esc(imgUrl(att.src))}" alt="${esc(att.title)}" loading="lazy" decoding="async" />
                      <div class="emr-attach-info">
                        <div class="emr-attach-title">📎 ${esc(att.title)}</div>
                        <div class="emr-attach-cap">${esc(att.caption)}</div>
                        <div class="emr-attach-hint">🔍 点击全屏查看1999封存档案原件</div>
                      </div>
                    </div>`).join("")}
                </div>` : ""}
            </div>`).join("")}
        </div>`;
      container.querySelectorAll(".legacy-att-card").forEach((card) => {
        card.addEventListener("click", () => {
          const rec = EMR.LEGACY_1999[Number(card.dataset.ridx)];
          const att = rec && rec.attachments && rec.attachments[Number(card.dataset.aidx)];
          if (att) openLightbox(att.src, `${rec.id} · ${att.title}`, att.caption);
        });
      });
      container.querySelector("#lg-go-pacs").addEventListener("click", () => {
        AUD.playClick();
        S.pacsStudy = "DX-20091203-0412";
        S.pacsOverlayOn = true;
        S.pacsOverlayDone = true;
        saveState();
        if (openWins.rtx) renderApp("rtx");
        openApp("pacs");
      });
    }
  }

  // =========================================================================
  // 5. APP 2: PACS 数字阅片工作站（100%真实胶片渲染 + 动态WW/WL肺窗反色 + 1999真片双屏对照！）
  // =========================================================================
  const PACS_STUDIES = [
    {
      id: "DX-20091203-0412", label: "#09-412 周建国（304主案胸片）",
      ptHud: "PT: ZHOU JIANGUO M/42Y [304-1]", modHud: "DR CHEST AP SUPINE 2009-12-03",
      imgSrc: "assets/img/emr/emr_09_412.jpg", crop: [0.055, 0.04, 0.885, 0.92]
    },
    {
      id: "DX-20091203-0417", label: "#09-417 郭德明（心梗肺水肿对照）",
      ptHud: "PT: GUO DEMING M/59Y [ER-3]", modHud: "DR CHEST AP SUPINE 2009-12-03",
      imgSrc: "assets/img/emr/emr_09_417_xr.jpg", crop: [0.055, 0.03, 0.89, 0.94]
    },
    {
      id: "DX-20091203-0408", label: "#09-408 张伟（右下肺误吸胸片）",
      ptHud: "PT: ZHANG WEI M/31Y [ER-OBS2]", modHud: "DR CHEST AP SUPINE 2009-12-03",
      imgSrc: "assets/img/emr/emr_09_408.jpg", crop: [0.06, 0.035, 0.89, 0.93]
    },
    {
      id: "CT-20091203-0406", label: "#09-406 马志强（头颅CT脑/骨窗）",
      ptHud: "PT: MA ZHIQIANG M/35Y [SURG]", modHud: "CT BRAIN/BONE 2009-12-03",
      imgSrc: "assets/img/emr/emr_09_406.jpg", crop: [0.12, 0.025, 0.80, 0.94]
    },
    {
      id: "DX-19991203-0112", label: "#1999-112 林某（1999校医院封存片）",
      ptHud: "PT: LIN ** M/21Y [DHIT-103]", modHud: "FILM CHEST AP 1999-12-03",
      imgSrc: "assets/img/emr/emr_1999_112.jpg", crop: [0.045, 0.03, 0.91, 0.94],
      requiresCrossDb: true
    }
  ];

  function renderPacs(body) {
    const visibleStudies = PACS_STUDIES.filter((st) => !st.requiresCrossDb || S.crossDbUnlocked);
    const is412 = S.pacsStudy === "DX-20091203-0412";
    const curStudy = visibleStudies.find((x) => x.id === S.pacsStudy) || visibleStudies[0];
    if (curStudy.imgSrc) getPacsImage(curStudy.imgSrc);
    if (S.crossDbUnlocked) getPacsImage("assets/img/emr/emr_1999_112.jpg");

    body.innerHTML = `
      <div class="pacs-wrap">
        <div class="pacs-canvas-box">
          <canvas id="pacs-canvas" width="540" height="500"></canvas>
        </div>
        <div class="pacs-ctrl">
          <div style="font-weight:bold;color:#93c5fd;font-size:13px;border-bottom:1px solid #334155;padding-bottom:5px;">
            东海一院 PACS 数字影像阅片台
          </div>
          <div>
            <div style="color:#94a3b8;margin-bottom:4px;">选择急诊与归档影像底片：</div>
            ${visibleStudies.map((st) => `
              <button class="xp-btn ${S.pacsStudy === st.id ? "primary" : ""} pacs-sel-btn" data-sid="${st.id}" style="width:100%;margin-bottom:4px;text-align:left;font-size:11.6px;" type="button">${esc(st.label)}</button>
            `).join("")}
          </div>
          <div class="pacs-slider-row">
            <label><span>窗宽 WW (HU)</span><span id="pacs-ww-val">${S.pacsWW}</span></label>
            <input id="pacs-ww" type="range" min="100" max="2400" step="10" value="${S.pacsWW}" />
          </div>
          <div class="pacs-slider-row">
            <label><span>窗位 WL (HU)</span><span id="pacs-wl-val">${S.pacsWL}</span></label>
            <input id="pacs-wl" type="range" min="-900" max="400" step="10" value="${S.pacsWL}" />
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="xp-btn ${S.pacsInvert ? "primary" : ""}" id="pacs-inv" type="button" style="flex:1;">${S.pacsInvert ? "✓ 灰阶反色 (Invert)" : "开启灰阶反色"}</button>
            <button class="xp-btn" id="pacs-reset" type="button">默认纵隔窗</button>
          </div>
          ${curStudy.imgSrc ? `<button class="xp-btn" id="pacs-raw-view" type="button" style="width:100%;">🔍 全屏查看原始胶片扫描件</button>` : ""}
          ${S.crossDbUnlocked && (is412 || S.pacsStudy === "DX-19991203-0112") ? `
            <button class="xp-btn ${S.pacsOverlayOn && is412 ? "success" : "primary"}" id="pacs-ov1999" type="button" style="width:100%;">
              ${S.pacsOverlayOn && is412 ? "✓ 双片同屏对照中（2009 vs 1999）" : "双片同屏对照：2009 #412 vs 1999 #112"}
            </button>` : ""}
          <div class="pacs-readout" id="pacs-readout"></div>
          <div id="pacs-found-wrap"></div>
        </div>
      </div>`;

    body.querySelectorAll(".pacs-sel-btn").forEach((b) => {
      b.addEventListener("click", () => {
        AUD.playClick();
        S.pacsStudy = b.dataset.sid;
        if (S.pacsStudy !== "DX-20091203-0412") S.pacsOverlayOn = false;
        renderPacs(body);
      });
    });
    const rawBtn = body.querySelector("#pacs-raw-view");
    if (rawBtn && curStudy.imgSrc) {
      rawBtn.addEventListener("click", () => openLightbox(curStudy.imgSrc, curStudy.label, "放射科观片灯原始扫描底片"));
    }
    const wwInp = body.querySelector("#pacs-ww");
    const wlInp = body.querySelector("#pacs-wl");
    const onSlide = () => {
      S.pacsWW = Number(wwInp.value);
      S.pacsWL = Number(wlInp.value);
      body.querySelector("#pacs-ww-val").textContent = S.pacsWW;
      body.querySelector("#pacs-wl-val").textContent = S.pacsWL;
      drawPacsCanvas();
    };
    wwInp.addEventListener("input", onSlide);
    wlInp.addEventListener("input", onSlide);
    body.querySelector("#pacs-inv").addEventListener("click", () => {
      AUD.playClick();
      S.pacsInvert = !S.pacsInvert;
      renderPacs(body);
    });
    body.querySelector("#pacs-reset").addEventListener("click", () => {
      AUD.playClick();
      S.pacsWW = 400; S.pacsWL = 50; S.pacsInvert = false;
      renderPacs(body);
    });
    const ovBtn = body.querySelector("#pacs-ov1999");
    if (ovBtn) ovBtn.addEventListener("click", () => {
      AUD.playNotify();
      if (S.pacsStudy !== "DX-20091203-0412") {
        S.pacsStudy = "DX-20091203-0412";
        S.pacsOverlayOn = true;
      } else {
        S.pacsOverlayOn = !S.pacsOverlayOn;
      }
      if (S.pacsOverlayOn) {
        S.pacsOverlayDone = true;
        if (openWins.rtx) renderApp("rtx");
      }
      saveState();
      renderPacs(body);
    });
    drawPacsCanvas();
  }

  function drawPacsCanvas() {
    const cv = $("pacs-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const curStudy = PACS_STUDIES.find((x) => x.id === S.pacsStudy) || PACS_STUDIES[0];
    const is412 = curStudy.id === "DX-20091203-0412";
    const is417 = curStudy.id === "DX-20091203-0417";
    const is1999 = curStudy.id === "DX-19991203-0112";
    const dualCompare = is412 && S.pacsOverlayOn && S.crossDbUnlocked;

    // Compute how close the user is to authentic standard Lung Window (WW 1500-1600, WL -600..-650)!
    const wwMatch = Math.max(0, 1 - Math.abs(S.pacsWW - 1550) / 260);
    const wlMatch = Math.max(0, 1 - Math.abs(S.pacsWL - (-625)) / 180);
    const lungClarity = wwMatch * wlMatch;
    const inTargetBand = (S.pacsWW >= 1450 && S.pacsWW <= 1650 && S.pacsWL >= -680 && S.pacsWL <= -570);
    const revealed = is412 && inTargetBand && S.pacsInvert;

    if (revealed && !S.pacsCodeFound) {
      S.pacsCodeFound = true;
      saveState();
      AUD.playNotify();
      if (S.act < 2) advanceAct(2);
      if (openWins.rtx) renderApp("rtx");
    }

    // Clear canvas
    ctx.fillStyle = S.pacsInvert ? "#e5e9f0" : "#070a0f";
    ctx.fillRect(0, 0, W, H);

    const contrastPct = Math.round(78 + (S.pacsWW / 2400) * 95 + (is412 ? lungClarity * 35 : 0));
    const brightPct = Math.round(118 - ((S.pacsWL + 900) / 1300) * 44);
    const dicomFilter = `grayscale(100%) contrast(${contrastPct}%) brightness(${brightPct}%)${S.pacsInvert ? " invert(100%)" : ""}`;

    const drawCroppedFilm = (im, crop, boxX, boxY, boxW, boxH, preserveSepia) => {
      if (!im || !im.complete || im.naturalWidth === 0) return false;
      const [cx, cy, cw, ch] = crop || [0, 0, 1, 1];
      const sx = im.naturalWidth * cx;
      const sy = im.naturalHeight * cy;
      const sw = im.naturalWidth * cw;
      const sh = im.naturalHeight * ch;
      const scale = Math.min(boxW / sw, boxH / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      const dx = boxX + (boxW - dw) / 2;
      const dy = boxY + (boxH - dh) / 2;
      ctx.save();
      ctx.filter = preserveSepia && !S.pacsInvert
        ? `sepia(18%) contrast(${contrastPct}%) brightness(${brightPct}%)`
        : dicomFilter;
      ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
      ctx.restore();
      return true;
    };

    if (dualCompare) {
      // Side-by-side REAL film comparison: Left = 2009 #09-412, Right = 1999 #1999-112!
      const im2009 = getPacsImage("assets/img/emr/emr_09_412.jpg");
      const im1999 = getPacsImage("assets/img/emr/emr_1999_112.jpg");
      const halfW = (W - 18) / 2;
      const topY = 48;
      const availH = H - topY - 52;
      drawCroppedFilm(im2009, [0.055, 0.04, 0.885, 0.92], 6, topY + 22, halfW, availH - 22, false);
      drawCroppedFilm(im1999, [0.045, 0.03, 0.91, 0.94], halfW + 12, topY + 22, halfW, availH - 22, true);

      // Clean monochrome center divider & panel labels (outside lung fields!)
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W / 2, topY); ctx.lineTo(W / 2, H - 48); ctx.stroke();
      ctx.fillStyle = S.pacsInvert ? "#0f172a" : "#93c5fd";
      ctx.font = "bold 11px Consolas, Microsoft YaHei, sans-serif";
      ctx.fillText("2009-12-03 ｜ #09-412 周建国（市一院304）", 10, topY + 14);
      ctx.fillText("1999-12-03 ｜ #1999-112 林某（校医院103）", W / 2 + 8, topY + 14);

      // Monochrome archive footer
      ctx.fillStyle = "rgba(8, 12, 18, 0.94)";
      ctx.fillRect(0, H - 46, W, 46);
      ctx.strokeStyle = "#334155";
      ctx.beginPath(); ctx.moveTo(0, H - 46); ctx.lineTo(W, H - 46); ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11.5px Consolas, Microsoft YaHei, sans-serif";
      ctx.fillText("ARCHIVE COMPARE: #1999-112 (1999-12-03) vs #09-412 (2009-12-03)", 12, H - 27);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px Microsoft YaHei, sans-serif";
      ctx.fillText("十年跨度实片并排对照：双下肺淡水淹溺样实变分布、心影大小正常及34.2℃体征完全同源。", 12, H - 10);
    } else if (curStudy.imgSrc) {
      const im = getPacsImage(curStudy.imgSrc);
      const ok = drawCroppedFilm(im, curStudy.crop, 8, 44, W - 16, H - 50, is1999);
      if (!ok) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px Microsoft YaHei, sans-serif";
        ctx.fillText("正在载入放射科数字胶片……", W / 2 - 80, H / 2);
      }
    }

    // Authentic DICOM top HUD bar
    ctx.fillStyle = S.pacsInvert ? "rgba(241, 245, 249, 0.88)" : "rgba(7, 10, 15, 0.86)";
    ctx.fillRect(0, 0, W, 42);
    ctx.fillStyle = S.pacsInvert ? "#0f172a" : "#93c5fd";
    ctx.font = "11.5px Consolas, monospace";
    ctx.fillText(`STUDY: ${curStudy.id}`, 10, 17);
    ctx.fillText(curStudy.ptHud, 10, 33);
    ctx.fillText(`WW:${S.pacsWW}  WL:${S.pacsWL}  ${S.pacsInvert ? "INVERT" : "NORM"}`, W - 204, 17);
    ctx.fillText(curStudy.modHud, W - 216, 33);

    const ro = $("pacs-readout");
    if (ro) {
      if (is412) {
        ro.innerHTML = `当前窗宽/窗位：<b>WW ${S.pacsWW} / WL ${S.pacsWL}</b><br/>显示模式：${S.pacsInvert ? "灰阶反色 (Invert)" : "标准正显"}<br/>阅片观察：${
          inTargetBand
            ? (S.pacsInvert
                ? "<span style='color:#6ee7b7;'>标准肺窗反色下可见双下肺广泛对称淹溺样实变，但心影不大、无肺门蝶翼影及Kerley B线——彻底排除急性心源性肺水肿。</span>"
                : "<span style='color:#fde68a;'>已切入标准肺实质窗，双下肺实质呈弥漫致密浸润而心影大小正常，可开启灰阶反色进一步核对细节。</span>")
            : "默认纵隔/非肺窗灰阶下肺实质细节偏暗，仅见双下肺模糊增高影。"
        }`;
      } else if (is417) {
        ro.innerHTML = `对照影像：<b>#09-417 郭德明</b><br/>表现：心影向左下显著增大，双肺门对称“蝶翼状”云絮样渗出影伴右肋膈角Kerley B线——典型急性左心衰心源性肺水肿。`;
      } else if (is1999) {
        ro.innerHTML = `1999封存旧片：<b>#1999-112 林某（东海理工校医院103室）</b><br/>拍摄时间：1999-12-03 02:56:12。双下肺对称淹溺样致密渗出而心影不大，与十年后今夜 #09-412 周建国如出一辙。`;
      } else if (curStudy.id === "DX-20091203-0408") {
        ro.innerHTML = `对照影像：<b>#09-408 张伟</b><br/>表现：右肺下叶单侧斑片状边缘模糊渗出影，左肺野尚清，心影不大——典型饮酒呕吐误吸所致吸入性肺炎早期改变。`;
      } else {
        ro.innerHTML = `对照影像：<b>#09-406 马志强</b><br/>表现：头颅CT脑实质窗(W:80 L:35)及骨窗(W:2000 L:500)均未见颅骨骨折线及急性颅内出血灶。`;
      }
    }
    const fw = $("pacs-found-wrap");
    if (fw) {
      fw.innerHTML = S.pacsCodeFound
        ? `<div class="pacs-found-box">✓ 已完成 #09-412 标准肺窗反色临床阅片复核（确认非心源性淹溺样实变）</div>`
        : "";
    }
  }

  // =========================================================================
  // 6. APP 3: 304室三测单 & AUD-MED50 50Hz听诊声谱仪
  // =========================================================================
  function renderMonitor(body) {
    body.innerHTML = `
      <div class="xp-tabs">
        <button class="xp-tab ${S.monitorTab === "chart" ? "active" : ""}" data-mt="chart" type="button">304室《住院体温与生命体征三测单》</button>
        <button class="xp-tab ${S.monitorTab === "audio" ? "active" : ""}" data-mt="audio" type="button">AUD-MED50 肺底听诊与50Hz声谱仪</button>
      </div>
      <div class="monitor-wrap" id="mon-body"></div>
    `;
    body.querySelectorAll(".xp-tab").forEach((b) => {
      b.addEventListener("click", () => {
        AUD.playClick();
        S.monitorTab = b.dataset.mt;
        if (S.monitorTab !== "audio") { AUD.stopStethAudio(); S.stethPlaying = false; }
        renderMonitor(body);
      });
    });
    drawMonitorVisuals();
  }

  function drawMonitorVisuals() {
    const mb = $("mon-body");
    if (!mb) return;
    if (stethAnimId) { cancelAnimationFrame(stethAnimId); stethAnimId = null; }

    if (S.monitorTab === "chart") {
      mb.innerHTML = `
        <div class="chart-canvas-wrap">
          <img id="real-304-chart" class="real-chart-img" src="${esc(imgUrl("assets/img/emr/chart_304_temp.jpg"))}" alt="304-1床周建国住院体温与生命体征三测单扫描原件" title="点击全屏放大查看三测单原件" loading="lazy" decoding="async" />
        </div>
        <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="font-size:12px;color:#475569;line-height:1.6;flex:1;">
            说明：东海市第一人民医院 304-1床（#09-412 周建国）纸质《住院体温与生命体征三测单》实拍扫描件。点击上方图片可全屏放大细查右下角泥渍与铅笔字。
          </div>
          <button id="btn-zoom-chart" class="xp-btn primary" type="button">🔍 全屏放大查验原件</button>
        </div>`;
      const openChart = () => openLightbox(
        "assets/img/emr/chart_304_temp.jpg",
        "304-1床 #09-412 周建国 · 《住院体温与生命体征三测单》原件",
        "02:02—02:35 体温跌穿35.0℃格底红笔标34.2℃↓；护理备注电热毯加温不升、床下渗4.1℃黑泥水；右下角黑泥痕旁留淡铅笔字「06:30前勿撤304监护」。"
      );
      mb.querySelector("#real-304-chart").addEventListener("click", openChart);
      mb.querySelector("#btn-zoom-chart").addEventListener("click", openChart);
    } else {
      mb.innerHTML = `
        <div class="steth-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div style="font-weight:bold;color:#7dd3fc;">AUD-MED50 · 304隔离室电子听诊与纯锂电池监护频谱切片</div>
              <div style="font-size:11.5px;color:#94a3b8;">采集模式：已拔除220V交流市电，纯直流锂电池供电（排除了市电接地串扰）</div>
            </div>
            <div style="display:flex;gap:8px;">
              <button id="btn-steth-play" class="xp-btn primary" type="button">${S.stethPlaying ? "⏹ 停止监听" : "▶ 播放肺底听诊切片"}</button>
              <button id="btn-steth-notch" class="xp-btn ${S.stethNotch ? "success" : ""}" type="button">${S.stethNotch ? "✓ 50Hz硬件陷波：已开启" : "开启 50Hz 硬件陷波滤除"}</button>
            </div>
          </div>
          <canvas id="steth-cv" width="680" height="150"></canvas>
          <div style="padding:9px 11px;background:#0f172a;border:1px solid #334155;font-family:var(--font-mono);font-size:12px;line-height:1.68;">
            ${S.stethNotch
              ? `<span style="color:#6ee7b7;"><b>[50.0Hz / 100.0Hz 陷波深度 -42dB 剥离完毕]</b></span><br/>
                 残留声学成分：800—1800Hz 双肺细湿啰音底层，清晰析出规律的<b>深水轻拍石阶声</b>，并在呼吸间歇检出极微弱回声人声：<span style="color:#fde68a;">“……五五八……四五六……水好冷……”</span>`
              : `<span style="color:#fca5a5;"><b>[原始频谱告警]</b></span> 50.0Hz 主峰（+18.4dB）与 100.0Hz 二次谐波严重淹没低频听诊细节！纯电池供电下仍持续存在，绝非220V电源漏电。请尝试开启 50Hz 陷波滤除。`}
          </div>
        </div>`;

      mb.querySelector("#btn-steth-play").addEventListener("click", () => {
        if (!S.stethPlaying && $("tray-audio") && $("tray-audio").textContent === "🔇") {
          const m = AUD.toggleMute();
          $("tray-audio").textContent = m ? "🔇" : "🔊";
          syncActVisuals();
        }
        S.stethPlaying = !S.stethPlaying;
        if (S.stethPlaying) AUD.startStethAudio(S.stethNotch);
        else AUD.stopStethAudio();
        drawMonitorVisuals();
      });
      mb.querySelector("#btn-steth-notch").addEventListener("click", () => {
        AUD.playClick();
        S.stethNotch = !S.stethNotch;
        if (S.stethNotch) S.stethAnalyzed = true;
        saveState();
        AUD.updateStethNotch(S.stethNotch);
        drawMonitorVisuals();
      });

      const scv = $("steth-cv");
      const sctx = scv.getContext("2d");
      let phase = 0;
      const loop = () => {
        if (!$("steth-cv")) return;
        phase += 0.09;
        const W = scv.width, H = scv.height;
        sctx.fillStyle = "#050a12";
        sctx.fillRect(0, 0, W, H);
        // Subtle frequency grid
        sctx.strokeStyle = "#162438";
        sctx.lineWidth = 1;
        for (let x = 0; x < W; x += 68) { sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, H); sctx.stroke(); }
        // Draw FFT bars
        const bars = 48;
        for (let i = 0; i < bars; i++) {
          let amp = 10 + Math.abs(Math.sin(phase * 0.8 + i * 0.45)) * 18;
          if (i === 4) amp = S.stethNotch ? 6 : 112 + Math.sin(phase * 3) * 8;        // 50Hz giant spike!
          else if (i === 9) amp = S.stethNotch ? 5 : 64 + Math.cos(phase * 2.5) * 6; // 100Hz harmonic!
          else if (i >= 16 && i <= 26 && S.stethNotch) amp = 32 + Math.abs(Math.sin(phase * 1.4 + i)) * 34; // Water & whisper band revealed!
          sctx.fillStyle = (i === 4 || i === 9) && !S.stethNotch ? "#ef4444" : (S.stethNotch ? "#34d399" : "#38bdf8");
          sctx.fillRect(i * (W / bars) + 2, H - amp - 18, (W / bars) - 4, amp);
        }
        sctx.fillStyle = "#94a3b8";
        sctx.font = "11px Consolas, monospace";
        sctx.fillText("50Hz", 52, H - 4);
        sctx.fillText("100Hz", 122, H - 4);
        sctx.fillText("300Hz (水声/回声带)", 240, H - 4);
        sctx.fillText("1200Hz (肺底湿啰音)", 480, H - 4);
        stethAnimId = requestAnimationFrame(loop);
      };
      stethAnimId = requestAnimationFrame(loop);
    }
  }

  // =========================================================================
  // 7. APP 4: 院内OA办公网（18篇公文与质控标准）
  // =========================================================================
  function renderOa(body) {
    const visibleDocs = HOSP.OA_DOCS.filter((d) => !d.unlockAtAct || S.act >= d.unlockAtAct);
    const filtered = S.oaFilter === "ALL" ? visibleDocs : visibleDocs.filter((d) =>
      `${d.cat} ${d.title} ${d.dept} ${d.docNo} ${d.body}`.toLowerCase().includes(S.oaFilter.toLowerCase())
    );
    const cur = filtered.find((d) => d.id === S.selectedOa) || filtered[0] || null;

    const prevOaList = body.querySelector(".oa-list");
    if (prevOaList) uiScroll.oaList = prevOaList.scrollTop;

    body.innerHTML = `
      <div class="search-bar">
        <span style="font-weight:bold;color:#0f3d7a;">东海一院内网 OA</span>
        <input id="oa-q" class="xp-input" style="flex:1;min-width:180px;" value="${S.oaFilter === "ALL" ? "" : esc(S.oaFilter)}" />
        <button id="oa-q-go" class="xp-btn primary" type="button">筛选</button>
        <button id="oa-q-all" class="xp-btn" type="button">全部(${visibleDocs.length})</button>
      </div>
      <div class="oa-split">
        <div class="oa-list">
          ${filtered.map((d) => `
            <div class="oa-item ${cur && d.id === cur.id ? "active" : ""}" data-oid="${d.id}">
              <div class="oa-item-cat">[${esc(d.cat)}] ${esc(d.docNo)}</div>
              <div class="oa-item-title">${esc(d.title)}</div>
              <div class="oa-item-date">${esc(d.date)} · ${esc(d.dept)}</div>
            </div>`).join("")}
        </div>
        <div class="oa-reader selectable">
          ${cur ? `
            <div class="oa-doc-title">${esc(cur.title)}</div>
            <div class="oa-doc-meta">文号：${esc(cur.docNo)} ｜ 发文部门：${esc(cur.dept)} ｜ 时间：${esc(cur.date)}</div>
            <div class="oa-doc-body">${esc(cur.body)}</div>` : `<div style="color:#64748b;">无匹配公告。</div>`}
        </div>
      </div>`;
    const newOaList = body.querySelector(".oa-list");
    if (newOaList) newOaList.scrollTop = uiScroll.oaList;

    body.querySelectorAll(".oa-item").forEach((el) => {
      el.addEventListener("click", () => { AUD.playClick(); S.selectedOa = el.dataset.oid; renderOa(body); });
    });
    const doF = () => {
      AUD.playClick();
      const v = body.querySelector("#oa-q").value.trim();
      S.oaFilter = v || "ALL";
      renderOa(body);
    };
    body.querySelector("#oa-q-go").addEventListener("click", doF);
    body.querySelector("#oa-q").addEventListener("keydown", (e) => { if (e.key === "Enter") doF(); });
    body.querySelector("#oa-q-all").addEventListener("click", () => { AUD.playClick(); S.oaFilter = "ALL"; renderOa(body); });
  }

  // =========================================================================
  // 8. APP 5: 东海医通 RTX 2008（群聊 + 私聊 + 可回复互动 + 假周丽萍 + 第五幕秦婉清蓝徽答辩！）
  // =========================================================================
  function checkRtxReplyCond(cond) {
    if (!cond) return true;
    if (cond === "valveClosed") return !!S.valveClosed;
    if (cond === "preCrisis") return S.act < 4;
    if (cond === "crisisExposed") return S.act === 4 && !!S.verifiedFakeZhou;
    if (cond === "pacsCodeFound") return !!S.pacsCodeFound;
    if (cond === "pacsOverlayDone") return !!S.pacsOverlayDone;
    if (cond === "dryO2OrUsb2") return !!S.usbLayer2Unlocked || (S.orderChoice === "dry_o2" && !!S.orderSubmitted);
    if (cond === "dryO2Submitted") return S.orderChoice === "dry_o2" && !!S.orderSubmitted;
    return false;
  }

  function getAvailableRtxReplies(chanId) {
    const all = (HOSP.RTX_REPLIES && HOSP.RTX_REPLIES[chanId]) || [];
    const sentMap = S.rtxSent || {};
    return all.filter((opt) => !sentMap[opt.id] && checkRtxReplyCond(opt.cond));
  }

  function computeRtxReplyTime(chanId) {
    let best = ACT_TIMES[S.act] || "02:14";
    const ch = HOSP.RTX_CHANNELS.find((c) => c.id === chanId);
    if (ch && ch.messages) {
      ch.messages.forEach((m) => { if (m.time > best) best = m.time; });
    }
    if (chanId === "dm_zhou" && S.act >= 4 && ch && ch.crisisMessages) {
      ch.crisisMessages.forEach((m) => { if (m.time > best) best = m.time; });
    }
    const extra = (S.rtxExtraMsgs && Array.isArray(S.rtxExtraMsgs[chanId])) ? S.rtxExtraMsgs[chanId] : [];
    extra.forEach((m) => { if (m.time > best) best = m.time; });
    return best;
  }

  function sendRtxReply(chanId, replyId) {
    const all = (HOSP.RTX_REPLIES && HOSP.RTX_REPLIES[chanId]) || [];
    const opt = all.find((o) => o.id === replyId);
    if (!opt) return;
    if (!S.rtxSent) S.rtxSent = {};
    if (!S.rtxExtraMsgs) S.rtxExtraMsgs = {};
    if (S.rtxSent[replyId]) return;

    S.rtxSent[replyId] = true;
    if (!Array.isArray(S.rtxExtraMsgs[chanId])) S.rtxExtraMsgs[chanId] = [];
    const curTime = computeRtxReplyTime(chanId);
    const isPost = S.act >= 4;
    S.rtxExtraMsgs[chanId].push({ time: curTime, sender: "陈明（我）", me: true, postCrisis: isPost, text: opt.text });
    saveState();
    AUD.playClick();
    if (openWins.rtx) renderApp("rtx");

    // Realistic delayed in-character responses (epoch-guarded against rollback)
    const sentEpoch = stateEpoch;
    (opt.replies || []).forEach((rep, idx) => {
      setTimeout(() => {
        if (sentEpoch !== stateEpoch) return;
        if (!S.rtxExtraMsgs) S.rtxExtraMsgs = {};
        if (!Array.isArray(S.rtxExtraMsgs[chanId])) S.rtxExtraMsgs[chanId] = [];
        const repTime = computeRtxReplyTime(chanId);
        S.rtxExtraMsgs[chanId].push({
          time: repTime,
          sender: rep.sender,
          abnormal: !!rep.abnormal,
          postCrisis: isPost,
          text: rep.text
        });
        saveState();
        AUD.playRtxMsg();
        const rtxVisible = !!(openWins.rtx && !openWins.rtx.minimized && activeWin === "rtx");
        if (rtxVisible && S.selectedRtx === chanId) {
          renderApp("rtx");
        } else {
          S.unreadRtx[chanId] = (S.unreadRtx[chanId] || 0) + 1;
          saveState();
          renderDesktopIcons();
          if (openWins.rtx && !openWins.rtx.minimized && S.selectedRtx !== "dm_qin") renderApp("rtx");
        }
      }, 480 + idx * 650);
    });
  }

  function renderRtx(body) {
    const chans = HOSP.RTX_CHANNELS.slice();
    if (S.qinConnected) {
      chans.unshift({
        id: "dm_qin", name: "秦婉清（0717-MED-01）", sub: "加密专线 · 临床鉴证答辩",
        ip: "0717-ENC-LINK", isQin: true
      });
    }
    const cur = chans.find((c) => c.id === S.selectedRtx) || chans[0];
    const rtxIsVisible = !!(openWins.rtx && !openWins.rtx.minimized && activeWin === "rtx");
    if (rtxIsVisible && S.unreadRtx[cur.id]) {
      delete S.unreadRtx[cur.id];
      saveState();
      renderDesktopIcons();
    }
    if (rtxIsVisible && S.act === 4 && cur.id === "dm_zhou") {
      recordCrisisEvidence("rtx_ip", "东海医通 RTX 异常来源（物理断线端口 PORT-E304 / 10.7.17.99）");
    }

    const listHtml = chans.map((c) => {
      const u = S.unreadRtx[c.id] || 0;
      const avail = !c.isQin ? getAvailableRtxReplies(c.id).length : 0;
      return `<div class="rtx-chan ${c.id === cur.id ? "active" : ""}" data-cid="${c.id}">
        <div class="rtx-chan-name">
          <span>${c.isQin ? "🔷 " : ""}${esc(c.name)}</span>
          ${u > 0 ? `<span class="rtx-unread">${u}</span>` : (avail > 0 ? `<span style="font-size:10px;color:#2563eb;">可回复</span>` : "")}
        </div>
        <div class="rtx-chan-sub">${esc(c.sub)}</div>
      </div>`;
    }).join("");

    let rightHtml = "";
    if (cur.isQin) {
      rightHtml = renderQinDefenseHtml();
    } else {
      const isFakeZhouNow = (cur.id === "dm_zhou" && S.act >= 4);
      const msgs = cur.messages.slice();
      const extra = (S.rtxExtraMsgs && Array.isArray(S.rtxExtraMsgs[cur.id])) ? S.rtxExtraMsgs[cur.id] : [];
      if (isFakeZhouNow && cur.crisisMessages) {
        // Keep pre-crisis sent replies before crisis, and crisis/post-crisis replies after crisis
        const preExtra = extra.filter((m) => !m.postCrisis && m.time < "03:20");
        const postExtra = extra.filter((m) => m.postCrisis || m.time >= "03:20");
        msgs.push(...preExtra);
        msgs.push(...cur.crisisMessages);
        msgs.push(...postExtra);
        if (S.doorHeld && S.valveClosed) {
          msgs.push({
            time: "03:22", sender: "周丽萍", abnormal: true,
            text: "……水阀被拧死了。十年前103室你也没开门。没关系，06:30之前，门外这步距离，总有办法走完的。"
          });
        }
      } else {
        msgs.push(...extra);
      }
      const shownIp = isFakeZhouNow ? cur.crisisIp : cur.ip;
      const availReplies = getAvailableRtxReplies(cur.id);
      const replyBarHtml = availReplies.length
        ? `<div class="rtx-reply-bar">
             <div class="rtx-reply-lbl">选择快捷回复发送给 ${esc(cur.name.split("（")[0])}：</div>
             <div class="rtx-reply-chips">
               ${availReplies.map((r) => `
                 <button class="rtx-reply-chip ${r.danger ? "cond-danger" : (r.cond ? "cond" : "")}" data-rid="${r.id}" type="button">
                   ${r.tag ? `<span style="font-size:10.5px;opacity:0.85;">[${esc(r.tag)}] </span>` : ""}${esc(r.text)}
                 </button>`).join("")}
             </div>
           </div>`
        : `<div class="rtx-reply-bar" style="padding:6px 12px;">
             <div style="font-size:11px;color:#64748b;">当前暂无可发送的临床汇报或回复项（推进查证或关键操作后可能出现新回复）。</div>
           </div>`;

      rightHtml = `
        <div class="rtx-head">
          <div>
            <div style="font-weight:bold;color:#0f294a;">${esc(cur.name)}</div>
            <div style="font-size:11px;color:#475569;">${esc(cur.sub)}</div>
          </div>
          <div class="rtx-ip-tag ${isFakeZhouNow ? "sus" : ""}" title="RTX终端来源IP与交换机端口审计">终端IP: ${esc(shownIp)}</div>
        </div>
        <div class="rtx-msgs selectable" id="rtx-msgs-box">
          ${msgs.map((m) => `
            <div class="rtx-msg ${m.me ? "me" : (m.abnormal ? "abnormal" : "")}">
              <div class="rtx-msg-meta"><span>${esc(m.sender)}</span><span>${esc(m.time)}</span></div>
              <div style="white-space:pre-wrap;">${esc(m.text)}</div>
            </div>`).join("")}
        </div>
        ${replyBarHtml}`;
    }

    const prevRtxList = body.querySelector(".rtx-list");
    if (prevRtxList) uiScroll.rtxList = prevRtxList.scrollTop;
    const prevQuizBox = body.querySelector(".quiz-box");
    if (prevQuizBox) uiScroll.quizBox = prevQuizBox.scrollTop;

    body.innerHTML = `<div class="rtx-wrap"><div class="rtx-list">${listHtml}</div><div class="rtx-main">${rightHtml}</div></div>`;
    const newRtxList = body.querySelector(".rtx-list");
    if (newRtxList) newRtxList.scrollTop = uiScroll.rtxList;
    const newQuizBox = body.querySelector(".quiz-box");
    if (newQuizBox) newQuizBox.scrollTop = uiScroll.quizBox;
    body.querySelectorAll(".rtx-chan").forEach((el) => {
      el.addEventListener("click", () => { AUD.playClick(); S.selectedRtx = el.dataset.cid; renderRtx(body); });
    });
    body.querySelectorAll(".rtx-reply-chip").forEach((btn) => {
      btn.addEventListener("click", () => sendRtxReply(cur.id, btn.dataset.rid));
    });
    const mbox = body.querySelector("#rtx-msgs-box");
    if (mbox) mbox.scrollTop = mbox.scrollHeight;

    if (cur.isQin) bindQinQuizHandlers(body);
  }

  function renderQinDefenseHtml() {
    const saved = S.qinAnswers || {};
    const qHtml = HOSP.QIN_QUIZ.map((q) => {
      let inputHtml = "";
      if (q.type === "multi") {
        const picked = Array.isArray(saved[q.id]) ? saved[q.id] : [];
        inputHtml = q.options.map(([k, txt]) =>
          `<label class="quiz-opt"><input type="checkbox" name="${q.id}" value="${k}" ${picked.includes(k) ? "checked" : ""} /><span><b>${k}.</b> ${esc(txt)}</span></label>`
        ).join("");
      } else if (q.type === "single") {
        const picked = saved[q.id] || "";
        inputHtml = q.options.map(([k, txt]) =>
          `<label class="quiz-opt"><input type="radio" name="${q.id}" value="${k}" ${picked === k ? "checked" : ""} /><span><b>${k}.</b> ${esc(txt)}</span></label>`
        ).join("");
      } else if (q.type === "fill4") {
        inputHtml = `<div class="quiz-fill-grid">` + q.fields.map((f) =>
          `<div><label>${esc(f.label)}</label><input class="xp-input" style="width:100%;" data-fill="${f.key}" value="${esc(saved["fill_" + f.key] || "")}" /></div>`
        ).join("") + `</div>`;
      }
      return `<div class="quiz-q">
        <div class="quiz-q-title">${esc(q.title)}</div>
        <div class="quiz-q-prompt">${esc(q.prompt)}</div>
        ${inputHtml}
      </div>`;
    }).join("");

    return `
      <div class="qin-banner">
        <img class="qin-emblem" src="${esc(imgUrl("assets/img/logo_zhenmosi_donghai_dark.png"))}" alt="镇魔司东海署常驻蓝徽" loading="lazy" decoding="async" />
        <div>
          <div style="font-weight:bold;font-size:13.5px;">镇魔司 · 东海署（0717绝密专班）｜ 医学收容组 · 秦婉清（0717-MED-01）</div>
          <div style="font-size:11.5px;color:#bae6fd;">对外衔接名义：市疾控特殊环境医学科。加密通道已接管304室卷宗，以下8题按临床实证作答（答对≥7题且全链零误治方可授编TE）。</div>
        </div>
      </div>
      <div class="quiz-box selectable">
        <div class="rtx-msg qin" style="margin-bottom:10px;max-width:100%;">
          <div class="rtx-msg-meta"><span>秦婉清（0717-MED-01）</span><span>04:15</span></div>
          <div>陈明医师，你好。十年前东海理工校医院103室封存卷宗由我接手归档。今夜事态已正式突破校园围墙波及普通市民，在决定是否将你纳入0717保密协作序列前，我需要核验你对今夜全链条的真实临床判断。</div>
        </div>
        ${qHtml}
        <div style="display:flex;gap:10px;align-items:center;padding:6px 0 18px;flex-wrap:wrap;">
          <button id="btn-submit-qin" class="xp-btn primary" type="button" style="padding:7px 18px;font-weight:bold;">提交0717终极临床鉴证报告</button>
          <span style="font-size:11.5px;color:#475569;">若仍有未解锁的1999旧档、PACS 1999双片同屏对照或8019关阀步骤，可先切回其他窗口补齐后再提交！</span>
        </div>
      </div>`;
  }

  function bindQinQuizHandlers(body) {
    if (!S.qinAnswers) S.qinAnswers = {};
    body.querySelectorAll('.quiz-box input[type="checkbox"]').forEach((inp) => {
      inp.addEventListener("change", () => {
        S.qinAnswers[inp.name] = Array.from(body.querySelectorAll(`input[name="${inp.name}"]:checked`)).map((x) => x.value);
        saveState();
      });
    });
    body.querySelectorAll('.quiz-box input[type="radio"]').forEach((inp) => {
      inp.addEventListener("change", () => {
        S.qinAnswers[inp.name] = inp.value;
        saveState();
      });
    });
    body.querySelectorAll('.quiz-box input[data-fill]').forEach((inp) => {
      inp.addEventListener("input", () => {
        S.qinAnswers["fill_" + inp.dataset.fill] = inp.value;
        saveState();
      });
    });
    const btn = body.querySelector("#btn-submit-qin");
    if (!btn) return;
    btn.addEventListener("click", () => {
      AUD.playClick();
      let score = 0;
      const missed = [];
      HOSP.QIN_QUIZ.forEach((q, idx) => {
        let ok = false;
        if (q.type === "multi") {
          const picked = Array.from(body.querySelectorAll(`input[name="${q.id}"]:checked`)).map((x) => x.value).sort();
          const ans = q.answer.slice().sort();
          ok = picked.length === ans.length && picked.every((v, i) => v === ans[i]);
        } else if (q.type === "single") {
          const picked = body.querySelector(`input[name="${q.id}"]:checked`);
          ok = !!(picked && picked.value === q.answer);
        } else if (q.type === "fill4") {
          ok = q.fields.every((f) => {
            const el = body.querySelector(`input[data-fill="${f.key}"]`);
            const v = normHalfWidth(el ? el.value : "").trim().replace(/[,，、\-·\s℃°c度赫兹Hz]/gi, "");
            return f.accept.some((a) => a.replace(/,/g, "") === v);
          });
        }
        if (ok) score++;
        else missed.push(`题${idx + 1}`);
      });

      const clinicalPerfect = (S.orderChoice === "dry_o2" && S.orderSubmitted);
      const evidenceComplete = (S.crossDbUnlocked && S.pacsCodeFound && S.pacsOverlayDone && S.stethAnalyzed && S.valveClosed && S.rev990417Rejected && S.ghostRejected);

      if (S.orderChoice !== "dry_o2" || !S.orderSubmitted || !S.crossDbUnlocked) {
        triggerEnding("NE", `答辩得分 ${score}/8（因存在临床误治、未签发安全医嘱或1999核心证据链未闭环，0717终止接纳）`);
      } else if (score >= 7 && clinicalPerfect && evidenceComplete) {
        triggerEnding("TE", `临床鉴证得分：${score}/8 ｜ 全链物证与处置零瑕疵`);
      } else {
        const gaps = [];
        if (score < 7) gaps.push(`答辩得分 ${score}/8（未达7题线，失分：${missed.join("、")}）`);
        if (!S.pacsCodeFound) gaps.push("未在PACS按标准肺窗反色复核#09-412胸片");
        if (!S.pacsOverlayDone) gaps.push("未在PACS执行双片同屏对照（2009 #412 vs 1999 #112）");
        if (!S.stethAnalyzed) gaps.push("未在304声谱仪开启50Hz硬件陷波滤除分析");
        if (!S.valveClosed) gaps.push("未通知8019关闭东翼供排水总阀");
        if (!S.rev990417Rejected) gaps.push("未驳回990417红字覆写");
        if (!S.ghostRejected) gaps.push("未拦截-0.00元幽灵挂号");
        triggerEnding("GE", gaps.length ? `核验反馈：${gaps.join("；")}` : `答辩得分 ${score}/8`);
      }
    });
  }

  // =========================================================================
  // 9. APP 6: 科室短号座机（25路真实按键拨号 + 8019关阀 + 8120第四幕验真 + 9路彩蛋！）
  // =========================================================================
  function renderPhone(body) {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
    body.innerHTML = `
      <div class="phone-wrap">
        <div class="phone-handset">
          <div class="phone-lcd">
            <div class="phone-lcd-num" id="ph-num">${esc(S.phoneInput || "----")}</div>
            <div class="phone-lcd-st">急诊内科值班座机 · 8102</div>
          </div>
          <div class="phone-keypad">
            ${keys.map((k) => `<button class="phone-key" data-k="${k}" type="button">${k}</button>`).join("")}
          </div>
          <div style="display:flex;gap:5px;">
            <button id="ph-dial" class="xp-btn success" style="flex:1;font-weight:bold;" type="button">📞 拨号</button>
            <button id="ph-clr" class="xp-btn" type="button" title="删除一位数字">⌫</button>
            <button id="ph-clear-all" class="xp-btn" type="button" title="清空号码">清空</button>
          </div>
        </div>
        <div class="phone-right">
          <div style="font-weight:bold;color:#0f294a;font-size:12.5px;">通话听筒记录</div>
          <div class="phone-transcript selectable" id="ph-log">${esc(S.phoneLog)}</div>
          <div style="font-weight:bold;color:#0f294a;font-size:12px;">院内公开常用短号表（特殊分机及外线请手动输入）</div>
          <div class="phone-dir">
            ${HOSP.PHONE_DIRECTORY_PUBLIC.map((d) =>
              `<div class="phone-dir-item" data-num="${d.num}"><b>${d.num}</b> ${esc(d.name)}</div>`
            ).join("")}
          </div>
        </div>
      </div>`;

    const updateNum = () => { body.querySelector("#ph-num").textContent = S.phoneInput || "----"; };
    body.querySelectorAll(".phone-key").forEach((k) => {
      k.addEventListener("click", () => {
        if (phoneJustDialed) { S.phoneInput = ""; phoneJustDialed = false; }
        if (S.phoneInput.length < 12) {
          AUD.playDtmf(k.dataset.k);
          S.phoneInput += k.dataset.k;
          updateNum();
        }
      });
    });
    body.querySelector("#ph-clr").addEventListener("click", () => {
      AUD.playClick();
      if (phoneJustDialed) { S.phoneInput = ""; phoneJustDialed = false; }
      else S.phoneInput = S.phoneInput.slice(0, -1);
      updateNum();
    });
    body.querySelector("#ph-clear-all").addEventListener("click", () => {
      AUD.playClick();
      S.phoneInput = "";
      phoneJustDialed = false;
      updateNum();
    });
    body.querySelectorAll(".phone-dir-item").forEach((d) => {
      d.addEventListener("click", () => {
        AUD.playDtmf(d.dataset.num[0]);
        S.phoneInput = d.dataset.num;
        phoneJustDialed = false;
        updateNum();
      });
    });
    body.querySelector("#ph-dial").addEventListener("click", () => {
      phoneJustDialed = true;
      const clean = S.phoneInput.replace(/[-\s]/g, "");
      const line = HOSP.PHONE_LINES[clean];
      if (!line) {
        AUD.playError();
        S.phoneLog = `拨打 [${S.phoneInput || "空号"}]：\n（嘟嘟嘟——忙音）您拨打的分机为空号，请核对院内OA、病历页眉或交接本后重新输入。`;
        const logEl = body.querySelector("#ph-log");
        logEl.textContent = S.phoneLog;
        logEl.scrollTop = 0;
        return;
      }
      if (line.sfx === "fax") AUD.playFaxTone();
      else if (line.sfx === "water") AUD.playWaterPhoneLine();
      else if (line.sfx === "valve") AUD.playValveClunk();
      else AUD.playRingback(1);

      let txt = line.text;
      if (clean === "8120") {
        if (S.act >= 5 && line.textAct5) {
          txt = line.textAct5;
        } else if (S.act === 4) {
          txt = line.textCrisis;
          S.verifiedFakeZhou = true;
          saveState();
          toast("抢救室核验完成", "真实周丽萍正在抢救室护送抢救3床（#09-417）心梗病人上电梯！门外敲门者绝非本人！");
          recordCrisisEvidence("phone_8120", "抢救室 8120 电话核验（真周丽萍正在抢救室未离开）");
          if (openWins.rtx) renderApp("rtx");
        } else {
          txt = line.textNormal;
        }
      } else if (clean === "8012" && S.orderSubmitted && S.orderChoice === "dry_o2" && line.textOrdered) {
        txt = line.textOrdered;
      } else if (line.textAct5 && S.act >= 5) {
        txt = line.textAct5;
      } else if (line.textCrisis && S.act === 4) {
        txt = line.textCrisis;
        if (clean === "8304" || clean === "8102") {
          recordCrisisEvidence("phone_crisis_wire", clean === "8304" ? "304室 8304 电话异常门把同步拧动声" : "本机 8102 自拨异常冷气耳语回声");
        }
      } else if (line.textNormal && !txt) {
        txt = line.textNormal;
      }
      if (line.action === "close_valve" && !S.valveClosed) {
        S.valveClosed = true;
        saveState();
        syncActVisuals();
        if (openWins.rtx) renderApp("rtx");
        toast("东翼供排水总阀已拧死", "水暖老马已彻底关闭负一层老急诊楼东翼总闸阀，304室地漏倒灌冷压阻断。");
      }
      S.phoneLog = `【已接通：${line.title}（${S.phoneInput}）】\n\n${txt}`;
      const logEl = body.querySelector("#ph-log");
      logEl.textContent = S.phoneLog;
      logEl.scrollTop = 0;
    });
  }

  // =========================================================================
  // 10. APP 7: 门禁审计.exe / APP 8: 交接本 / APP 9: 可移动磁盘(E:)
  // =========================================================================
  function renderAccess(body) {
    const logs = HOSP.ACCESS_LOGS_BASE.slice();
    if (S.act >= 4) logs.push(...HOSP.ACCESS_LOGS_CRISIS);
    const accVisible = !!(openWins.access && !openWins.access.minimized && activeWin === "access");
    if (accVisible && S.act === 4) {
      recordCrisisEvidence("access_log", "门禁审计异常冲突（NUR-018 在抢救室未出却连续两次刷入304）");
    }
    body.innerHTML = `
      <div class="access-wrap selectable">
        <div style="color:#7dd3fc;font-weight:bold;border-bottom:1px solid #334155;padding-bottom:6px;margin-bottom:8px;">
          [东海市第一人民医院 · 老急诊楼东翼 IC门禁主机审计终端 v2.1] ｜ 状态：${S.act >= 4 ? "<span style='color:#f87171;'>检测到异常刷卡冲突！</span>" : "在线监控中"}
        </div>
        <div class="access-row" style="color:#94a3b8;font-weight:bold;">
          <span>时间</span><span>门禁点位</span><span>持卡人员</span><span>事件详情</span>
        </div>
        ${logs.map((l) => `
          <div class="access-row ${l.level}">
            <span>${esc(l.time)}</span><span>${esc(l.door)}</span><span>${esc(l.card)}</span><span>${esc(l.action)}</span>
          </div>`).join("")}
      </div>`;
  }

  function renderNotebook(body) {
    body.innerHTML = `
      <div class="notebook-wrap selectable">
        <div style="font-size:16px;font-weight:bold;color:#5c3a1a;margin-bottom:10px;">
          📒 东海市第一人民医院急诊内科 · 纸质夜班交接本（2009年11—12月）
        </div>
        ${HOSP.HANDOVER_LOG.map((e, idx) => `
          <div class="nb-entry">
            <div class="nb-head">${esc(e.date)} ｜ 记录人：${esc(e.author)}</div>
            <div class="nb-text">${esc(e.text)}</div>
            ${e.attachment ? `
              <div class="emr-attach-grid" style="margin-top:10px;">
                <div class="emr-attach-card nb-att-card" data-nbidx="${idx}" title="点击全屏查看交接本原页实拍">
                  <img class="emr-attach-thumb" src="${esc(imgUrl(e.attachment.src))}" alt="${esc(e.attachment.title)}" loading="lazy" decoding="async" />
                  <div class="emr-attach-info">
                    <div class="emr-attach-title">📎 ${esc(e.attachment.title)}</div>
                    <div class="emr-attach-cap">${esc(e.attachment.caption)}</div>
                    <div class="emr-attach-hint">🔍 点击全屏放大查看手写原页</div>
                  </div>
                </div>
              </div>` : ""}
          </div>`).join("")}
      </div>`;
    body.querySelectorAll(".nb-att-card").forEach((card) => {
      card.addEventListener("click", () => {
        const entry = HOSP.HANDOVER_LOG[Number(card.dataset.nbidx)];
        if (entry && entry.attachment) {
          openLightbox(entry.attachment.src, entry.attachment.title, entry.attachment.caption);
        }
      });
    });
  }

  function renderUsb(body) {
    const U = HOSP.USB_FILES;
    let readerText = "";
    let readerAtt = null;
    if (S.usbSelected === "public") readerText = U.publicNote.content;
    else if (S.usbSelected === "l1_a" && S.usbLayer1Unlocked) {
      readerText = U.layer1.files[0].content;
      readerAtt = U.layer1.files[0].attachment || null;
    } else if (S.usbSelected === "l1_b" && S.usbLayer1Unlocked) {
      readerText = U.layer1.files[1].content;
      readerAtt = U.layer1.files[1].attachment || null;
    } else if (S.usbSelected === "l2" && S.usbLayer2Unlocked) readerText = U.layer2.content;

    body.innerHTML = `
      <div class="usb-explorer">
        <aside class="xp-taskpane" aria-hidden="true">
          <div class="xp-tp-card">
            <div class="xp-tp-head">文件和文件夹任务</div>
            <div class="xp-tp-body">
              <div>• 查看可移动存储内容</div>
              <div>• 核验加密卷宗属性</div>
              <div>• 安全删除硬件</div>
            </div>
          </div>
          <div class="xp-tp-card">
            <div class="xp-tp-head">详细信息</div>
            <div class="xp-tp-body">
              <b>可移动磁盘 (E:)</b><br/>
              卷标：KINGSTON<br/>
              文件系统：FAT32<br/>
              可用空间：1.86 GB<br/>
              总大小：1.91 GB
            </div>
          </div>
        </aside>
        <div class="usb-wrap">
          <div class="usb-addr-bar"><span>地址(<u>D</u>)</span><div class="usb-addr-box">E:\\</div></div>
          <div class="usb-grid">
            <div class="usb-item" id="usb-pub">
              <div style="font-size:20px;">📄</div>
              <div style="font-weight:bold;font-size:12px;">${esc(U.publicNote.name)}</div>
              <div style="font-size:11px;color:#64748b;">未加密记事本</div>
            </div>
            <div class="usb-item" id="usb-l1">
              <div style="font-size:20px;">${S.usbLayer1Unlocked ? "📂" : "🔐"}</div>
              <div style="font-weight:bold;font-size:12px;">${esc(U.layer1.name)}</div>
              <div style="font-size:11px;color:${S.usbLayer1Unlocked ? "#15803d" : "#b91c1c"};">${S.usbLayer1Unlocked ? "已解压（2份档案）" : "WinRAR 加密压缩包"}</div>
            </div>
            <div class="usb-item" id="usb-l2">
              <div style="font-size:20px;">${S.usbLayer2Unlocked ? "📑" : "🔒"}</div>
              <div style="font-weight:bold;font-size:12px;">${esc(U.layer2.name)}</div>
              <div style="font-size:11px;color:${S.usbLayer2Unlocked ? "#15803d" : "#b91c1c"};">${S.usbLayer2Unlocked ? "已解密私记" : "隐藏二级加密备忘"}</div>
            </div>
          </div>
          ${S.usbLayer1Unlocked ? `
            <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
              <button class="xp-btn ${S.usbSelected === "l1_a" ? "primary" : ""}" id="usb-f1a" type="button">📄 1999人事调动通知书.doc</button>
              <button class="xp-btn ${S.usbSelected === "l1_b" ? "primary" : ""}" id="usb-f1b" type="button">📄 白大褂内衬抄录备忘.txt</button>
              ${S.usbLayer2Unlocked ? `<button class="xp-btn ${S.usbSelected === "l2" ? "primary" : ""}" id="usb-f2" type="button">📑 103_Clinical_Protocol.enc</button>` : ""}
            </div>` : ""}
          <div class="usb-reader selectable">${esc(readerText || "点击上方文件查看内容，加密压缩包需输入正确口令解压。")}</div>
          ${readerAtt ? `
            <div class="emr-attach-grid" style="margin-top:10px;">
              <div class="emr-attach-card" id="usb-att-card" title="点击全屏查看高清原件">
                <img class="emr-attach-thumb" src="${esc(imgUrl(readerAtt.src))}" alt="${esc(readerAtt.title)}" loading="lazy" decoding="async" />
                <div class="emr-attach-info">
                  <div class="emr-attach-title">📎 ${esc(readerAtt.title)}</div>
                  <div class="emr-attach-cap">${esc(readerAtt.caption)}</div>
                  <div class="emr-attach-hint">🔍 点击全屏放大查看扫描/实拍原件</div>
                </div>
              </div>
            </div>` : ""}
        </div>
      </div>`;

    const usbAttEl = body.querySelector("#usb-att-card");
    if (usbAttEl && readerAtt) {
      usbAttEl.addEventListener("click", () => openLightbox(readerAtt.src, readerAtt.title, readerAtt.caption));
    }

    body.querySelector("#usb-pub").addEventListener("click", () => { AUD.playClick(); S.usbSelected = "public"; renderUsb(body); });
    body.querySelector("#usb-l1").addEventListener("click", () => {
      AUD.playClick();
      if (S.usbLayer1Unlocked) { S.usbSelected = "l1_a"; renderUsb(body); return; }
      openPasswordPrompt(U.layer1.name, U.layer1.hint, U.layer1.password, () => {
        S.usbLayer1Unlocked = true;
        S.usbSelected = "l1_a";
        saveState();
        toast("解压成功", "已解开 1999_Transfer_Backup.rar，检出1999年人事调动通知书及白大褂内衬备忘！");
        renderUsb(body);
      });
    });
    body.querySelector("#usb-l2").addEventListener("click", () => {
      AUD.playClick();
      if (S.usbLayer2Unlocked) { S.usbSelected = "l2"; renderUsb(body); return; }
      openPasswordPrompt(U.layer2.name, U.layer2.hint, U.layer2.password, () => {
        S.usbLayer2Unlocked = true;
        S.usbSelected = "l2";
        saveState();
        if (openWins.rtx) renderApp("rtx");
        toast("二级加密解密成功", "已解开 103_Clinical_Protocol.enc（陈明 1999-12-05 宿舍加密备忘）。");
        renderUsb(body);
      });
    });
    const f1a = body.querySelector("#usb-f1a");
    if (f1a) f1a.addEventListener("click", () => { AUD.playClick(); S.usbSelected = "l1_a"; renderUsb(body); });
    const f1b = body.querySelector("#usb-f1b");
    if (f1b) f1b.addEventListener("click", () => { AUD.playClick(); S.usbSelected = "l1_b"; renderUsb(body); });
    const f2 = body.querySelector("#usb-f2");
    if (f2) f2.addEventListener("click", () => { AUD.playClick(); S.usbSelected = "l2"; renderUsb(body); });
  }

  function openPasswordPrompt(fileName, hint, expected, onOk) {
    const card = $("os-dialog-card");
    card.innerHTML = `
      <div class="xp-titlebar">
        <span>🔐 解密：${esc(fileName)}</span>
        <button class="xp-close-x" id="pwd-x" type="button">×</button>
      </div>
      <div class="xp-modal-body">
        <div style="font-size:12.5px;color:#334155;margin-bottom:10px;line-height:1.6;">${esc(hint)}</div>
        <input id="pwd-inp" class="xp-input" style="width:100%;" type="text" placeholder="请输入解密口令" autocomplete="off" />
        <div id="pwd-err" style="min-height:18px;font-size:12px;color:#b91c1c;margin:6px 0 10px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="xp-btn" id="pwd-cancel" type="button">取消</button>
          <button class="xp-btn primary" id="pwd-ok" type="button">确认解密</button>
        </div>
      </div>`;
    const close = () => $("os-dialog").classList.add("hidden");
    const submit = () => {
      const v = card.querySelector("#pwd-inp").value.trim();
      if (v === expected) {
        AUD.playNotify();
        close();
        onOk();
      } else {
        AUD.playError();
        card.querySelector("#pwd-err").textContent = "口令校验失败，请返回院内文档或病历档案交叉核对。";
      }
    };
    card.querySelector("#pwd-x").addEventListener("click", close);
    card.querySelector("#pwd-cancel").addEventListener("click", close);
    card.querySelector("#pwd-ok").addEventListener("click", submit);
    card.querySelector("#pwd-inp").addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    $("os-dialog").classList.remove("hidden");
    setTimeout(() => card.querySelector("#pwd-inp").focus(), 40);
  }

  // =========================================================================
  // 10.5 APP 10: 2009急诊临床指南与药典速查 (WinXP离线CHM手册)
  //      APP 11: IE6院内门户 · 《白衣心声》医院职工内部论坛 (2009 Discuz!)
  // =========================================================================
  function renderGuide(body) {
    const secs = EXTRAS.CHM_SECTIONS || [];
    const q = (S.chmQuery || "").trim().toLowerCase();
    const matched = q
      ? secs.filter((s) => {
          const blob = [
            s.group, s.title, s.docNo, s.intro,
            ...(s.blocks || []).map((b) => [
              b.heading || "",
              (b.paragraphs || []).join(" "),
              b.warning || "",
              b.table ? (b.table.headers.join(" ") + " " + b.table.rows.map((r) => r.join(" ")).join(" ")) : ""
            ].join(" "))
          ].join(" ").toLowerCase();
          return blob.includes(q);
        })
      : secs;

    const cur = matched.find((s) => s.id === S.selectedChm) || matched[0] || null;
    if (cur && cur.id !== S.selectedChm) S.selectedChm = cur.id;

    // Group chapters for classic WinXP CHM left TOC tree
    const groups = [];
    const gMap = {};
    matched.forEach((s) => {
      if (!gMap[s.group]) {
        gMap[s.group] = [];
        groups.push(s.group);
      }
      gMap[s.group].push(s);
    });

    const tocHtml = groups.length
      ? groups.map((g) => `
          <div class="chm-grp">📘 ${esc(g)}</div>
          ${gMap[g].map((s) => `
            <div class="chm-node ${s.storyRelated ? "story-key" : ""} ${cur && s.id === cur.id ? "active" : ""}" data-cid="${s.id}">
              <span class="chm-node-code">${esc(s.code)}</span>
              <span>${esc(s.title)}</span>
            </div>`).join("")}
        `).join("")
      : `<div style="padding:14px;font-size:12px;color:#991b1b;">未检索到匹配章节。</div>`;

    const docHtml = cur
      ? `
        <div class="chm-doc-h" style="font-weight:${cur.storyRelated ? "800" : "600"};">${esc(cur.code)}. ${esc(cur.title)}</div>
        <div class="chm-doc-meta">${esc(cur.docNo)} ｜ ${esc(cur.updated)}</div>
        <div class="chm-doc-intro">${esc(cur.intro)}</div>
        ${(cur.blocks || []).map((b) => `
          ${b.heading ? `<div class="chm-sec-h">${esc(b.heading)}</div>` : ""}
          ${(b.paragraphs || []).map((p) => `<p class="chm-p">${esc(p)}</p>`).join("")}
          ${b.table ? `
            <table class="chm-table">
              <thead><tr>${b.table.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
              <tbody>${b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
            </table>` : ""}
          ${b.warning ? `<div class="chm-warn">${esc(b.warning)}</div>` : ""}
        `).join("")}
      `
      : `<div style="padding:24px;color:#64748b;">请选择左侧手册章节浏览。</div>`;

    const prevChmToc = body.querySelector(".chm-toc");
    if (prevChmToc) uiScroll.chmToc = prevChmToc.scrollTop;

    body.innerHTML = `
      <div class="chm-toolbar">
        <span style="font-weight:bold;color:#0f294a;font-size:12px;">📖 2009急诊临床指南与药典速查.chm（离线帮助）</span>
        <input id="chm-q" class="xp-input" style="flex:1;min-width:150px;" type="text" value="${esc(S.chmQuery)}" />
        <button id="chm-q-go" class="xp-btn primary" type="button">检索条目</button>
        <button id="chm-q-clr" class="xp-btn" type="button">全部(${secs.length})</button>
      </div>
      <div class="chm-split">
        <div class="chm-toc">${tocHtml}</div>
        <div class="chm-doc selectable">${docHtml}</div>
      </div>`;
    const newChmToc = body.querySelector(".chm-toc");
    if (newChmToc) newChmToc.scrollTop = uiScroll.chmToc;

    body.querySelectorAll(".chm-node").forEach((el) => {
      el.addEventListener("click", () => {
        AUD.playClick();
        S.selectedChm = el.dataset.cid;
        renderGuide(body);
      });
    });
    const doSearch = () => {
      AUD.playClick();
      S.chmQuery = body.querySelector("#chm-q").value.trim();
      renderGuide(body);
    };
    body.querySelector("#chm-q-go").addEventListener("click", doSearch);
    body.querySelector("#chm-q").addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
    body.querySelector("#chm-q-clr").addEventListener("click", () => {
      AUD.playClick();
      S.chmQuery = "";
      renderGuide(body);
    });
  }

  function renderBbs(body) {
    const bbsVisible = !!(openWins.bbs && !openWins.bbs.minimized && activeWin === "bbs");
    if (bbsVisible && S.act >= 4 && !S.bbsCrisisRead) {
      S.bbsCrisisRead = true;
      saveState();
      renderDesktopIcons();
    }
    const boards = EXTRAS.BBS_BOARDS || [];
    const allVisible = (EXTRAS.BBS_THREADS || []).filter((th) => !th.unlockAtAct || S.act >= th.unlockAtAct);
    const curThread = S.bbsThreadId ? allVisible.find((th) => th.id === S.bbsThreadId) : null;
    if (bbsVisible && S.act === 4 && curThread && curThread.id === "t_crisis_304") {
      recordCrisisEvidence("bbs_ghost", "白衣论坛 PORT-E304 物理断线端口异常置顶帖");
    }
    const addr = curThread
      ? `http://10.7.12.8/bbs/viewthread.php?tid=${curThread.id}`
      : `http://10.7.12.8/bbs/forumdisplay.php?fid=${S.bbsBoard}`;

    const q = (S.bbsQuery || "").trim().toLowerCase();
    const filtered = allVisible.filter((th) => {
      if (S.bbsBoard !== "ALL" && th.board !== S.bbsBoard) return false;
      if (!q) return true;
      const blob = `${th.boardName} ${th.title} ${th.author} ${th.date} ${th.posts.map((p) => p.author + " " + p.body).join(" ")}`.toLowerCase();
      return blob.includes(q);
    });

    let mainHtml = "";
    if (curThread) {
      mainHtml = `
        <div class="bbs-thread-head">
          <div>
            <span class="bbs-tag ${curThread.abnormal ? "err" : "pin"}">${esc(curThread.boardName)}</span>
            ${curThread.locked ? `<span class="bbs-tag lock">已锁定</span>` : ""}
            <span style="font-size:14.5px;font-weight:bold;color:${curThread.abnormal ? "#991b1b" : "#0f294a"};">${esc(curThread.title)}</span>
          </div>
          <button id="bbs-back" class="xp-btn" type="button">← 返回主题列表</button>
        </div>
        ${curThread.posts.map((p) => `
          <div class="bbs-post ${curThread.abnormal ? "abnormal" : ""}">
            <div class="bbs-post-left">
              <div style="font-weight:bold;color:${curThread.abnormal ? "#991b1b" : "#0f3d7a"};margin-bottom:4px;">${esc(p.author)}</div>
              <div style="font-size:11px;color:#475569;margin-bottom:6px;">${esc(p.badge)}</div>
              ${p.ip ? `<div style="font-family:var(--font-mono);font-size:10.5px;color:#991b1b;">来源IP: ${esc(p.ip)}</div>` : ""}
            </div>
            <div class="bbs-post-right">
              <div class="bbs-post-meta">
                <span>发表于 ${esc(p.time)}</span>
                <span><b>${esc(p.floor)}</b></span>
              </div>
              <div class="bbs-post-body selectable">${esc(p.body)}</div>
            </div>
          </div>`).join("")}
        <div style="margin-top:10px;padding:8px 12px;background:#f8fafc;border:1px solid #cbd5e1;font-size:11.5px;color:#64748b;">
          ${curThread.locked
            ? "🔒 本主题已由院医务科管理员锁定归档，无法发表新回复。"
            : (curThread.abnormal
                ? "⚠ 系统审计提示：该主题发帖终端位于物理断线端口 PORT-E304，服务器未记录到有效工号会话。"
                : "当前终端（MED-WS-ER04）处于医院内网临床只读浏览模式，值班期间关闭公用工作站发帖权限。")}
        </div>`;
    } else {
      mainHtml = `
        <table class="bbs-table">
          <thead>
            <tr>
              <th style="width:74px;">版块</th>
              <th>主题标题</th>
              <th style="width:136px;">作者 / 发帖时间</th>
              <th style="width:78px;text-align:center;white-space:nowrap;">回复/查看</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map((th) => `
              <tr class="bbs-row ${th.abnormal ? "abnormal" : ""}" data-tid="${th.id}">
                <td style="font-size:11.5px;color:${th.abnormal ? "#991b1b" : "#475569"};">[${esc(th.boardName)}]</td>
                <td>
                  ${th.abnormal ? `<span class="bbs-tag err">异常置顶</span>` : (th.pinned ? `<span class="bbs-tag pin">置顶</span>` : "")}
                  ${th.locked ? `<span class="bbs-tag lock">锁定</span>` : ""}
                  <span style="font-weight:${th.pinned || th.abnormal ? "bold" : "normal"};">${esc(th.title)}</span>
                </td>
                <td style="font-size:11.5px;line-height:1.4;">
                  <div>${esc(th.author)}</div>
                  <div style="color:#64748b;font-family:var(--font-mono);font-size:10.5px;">${esc(th.date)}</div>
                </td>
                <td style="text-align:center;font-family:var(--font-mono);font-size:11.5px;color:#475569;">
                  ${Math.max(0, th.posts.length - 1)} / ${th.views}
                </td>
              </tr>`).join("") : `<tr><td colspan="4" style="padding:20px;text-align:center;color:#64748b;">当前条件下暂无匹配主题。</td></tr>`}
          </tbody>
        </table>`;
    }

    body.innerHTML = `
      <div class="ie6-bar">
        <button id="bbs-ie-home" class="xp-btn" type="button" style="padding:2px 8px;">🏠 首页</button>
        <span style="color:#475569;">地址(D)</span>
        <div class="ie6-addr">${esc(addr)}</div>
        <span style="font-size:11px;color:#0f3d7a;">IE 6.0 · 院内网</span>
      </div>
      <div class="bbs-scroll">
        <div class="bbs-banner">
          <div>
            <div class="bbs-banner-title">白衣心声 · 东海市第一人民医院职工内部论坛</div>
            <div class="bbs-banner-sub">Discuz! 6.1 Intranet ｜ 仅限院内 VLAN-10.7 终端访问 ｜ 严禁外传涉密病案</div>
          </div>
          <div style="font-size:11.5px;color:#e0f2fe;font-family:var(--font-mono);">
            在线职工：${S.act >= 4 ? "14 人（含 1 未知终端）" : "13 人"} ｜ 主题：${allVisible.length}
          </div>
        </div>
        <div class="bbs-nav">
          <div class="bbs-tabs">
            ${boards.map((b) => `<button class="bbs-tab ${S.bbsBoard === b.id && !curThread ? "active" : ""}" data-bid="${b.id}" type="button">${esc(b.name)}</button>`).join("")}
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            <input id="bbs-q" class="xp-input" style="width:155px;" type="text" value="${esc(S.bbsQuery)}" />
            <button id="bbs-q-go" class="xp-btn primary" type="button">搜索</button>
            ${S.bbsQuery ? `<button id="bbs-q-clr" class="xp-btn" type="button">重置</button>` : ""}
          </div>
        </div>
        ${mainHtml}
      </div>`;

    body.querySelector("#bbs-ie-home").addEventListener("click", () => {
      AUD.playClick();
      uiScroll.bbsList = 0;
      S.bbsBoard = "ALL";
      S.bbsThreadId = "";
      S.bbsQuery = "";
      renderBbs(body);
    });
    body.querySelectorAll(".bbs-tab").forEach((b) => {
      b.addEventListener("click", () => {
        AUD.playClick();
        uiScroll.bbsList = 0;
        S.bbsBoard = b.dataset.bid;
        S.bbsThreadId = "";
        renderBbs(body);
      });
    });
    const doSearch = () => {
      AUD.playClick();
      uiScroll.bbsList = 0;
      S.bbsQuery = body.querySelector("#bbs-q").value.trim();
      S.bbsThreadId = "";
      renderBbs(body);
    };
    body.querySelector("#bbs-q-go").addEventListener("click", doSearch);
    body.querySelector("#bbs-q").addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
    const clr = body.querySelector("#bbs-q-clr");
    if (clr) clr.addEventListener("click", () => { AUD.playClick(); uiScroll.bbsList = 0; S.bbsQuery = ""; S.bbsThreadId = ""; renderBbs(body); });
    body.querySelectorAll(".bbs-row").forEach((r) => {
      r.addEventListener("click", () => {
        AUD.playClick();
        const sc = body.querySelector(".bbs-scroll");
        if (sc) uiScroll.bbsList = sc.scrollTop;
        S.bbsThreadId = r.dataset.tid;
        renderBbs(body);
      });
    });
    const bk = body.querySelector("#bbs-back");
    if (bk) bk.addEventListener("click", () => {
      AUD.playClick();
      S.bbsThreadId = "";
      renderBbs(body);
    });
    if (!curThread) {
      const sc = body.querySelector(".bbs-scroll");
      if (sc) sc.scrollTop = uiScroll.bbsList;
    }
  }

  // =========================================================================
  // 11. ENDINGS, ARCHIVE GALLERY & SNAPSHOT ROLLBACK
  // =========================================================================
  function clearEndingTimers() {
    endingRevealTimers.forEach((id) => clearTimeout(id));
    endingRevealTimers = [];
  }

  function triggerEnding(code, noteText = "", opts = {}) {
    const end = HOSP.ENDINGS[code];
    if (!end) return;
    clearEndingTimers();
    clearTransientTimers();
    stopMonitorAudio();
    AUD.setAmbientHum(0);

    const endBody = (opts && opts.breached && end.breachBody) ? end.breachBody : end.body;
    const endName = (opts && opts.breached && end.breachName) ? end.breachName : end.name;

    // Custom atmospheric music: soothing dawn relief for good endings, cold dread for bad endings, lonely minor for NE
    if (code === "TE" || code === "EX" || code === "GE") AUD.playEndingMusic("good");
    else if (code === "NE") AUD.playEndingMusic("neutral");
    else AUD.playEndingMusic("bad");

    if (!S.endings.includes(code)) {
      S.endings.push(code);
      saveState();
      syncActVisuals();
    }

    const ov = $("ending-overlay");
    let photoHtml = "";
    if (end.photo) {
      photoHtml = `
        <div class="ending-photo-box ending-reveal" data-end-step="p_photo">
          <img src="${esc(imgUrl(end.photo.src))}" alt="${esc(end.photo.caption)}" loading="lazy" decoding="async" />
          <div class="ending-photo-cap">${esc(end.photo.caption)}</div>
        </div>`;
    }
    let receiptHtml = "";
    if (end.receipt) {
      receiptHtml = `
        <div class="ending-receipt ending-reveal selectable" data-end-step="receipt">
          <div class="receipt-head">
            <img src="${esc(imgUrl("assets/img/logo_zhenmosi_donghai_dark.png"))}" alt="镇魔司东海署蓝徽" loading="lazy" decoding="async" />
            <div>
              <div style="font-weight:bold;font-size:15.5px;color:#e0f2fe;">${esc(end.receipt.header)}</div>
              <div style="font-size:12px;color:#7dd3fc;font-family:var(--font-mono);margin-top:2px;">${esc(end.receipt.docNo)}</div>
            </div>
          </div>
          <div style="font-size:13.8px;color:#e2e8f0;">${esc(end.receipt.content)}</div>
          <div class="receipt-pass">
            外部官方档案站高密级解调口令：<b>${esc(end.receipt.passcode)}</b> ｜ 官方站点：https://zms0717.top/
          </div>
        </div>`;
    }

    // Progressive cinema order: Paragraphs appear slowly one-by-one -> Ending Type/Title & Receipt reveal LAST!
    ov.innerHTML = `
      <div class="ending-stage selectable">
        <div class="ending-story-list">
          ${endBody.map((p, idx) => `<p class="ending-para ending-reveal" data-end-step="p${idx}">${esc(p)}</p>`).join("")}
        </div>
        ${photoHtml}
        <div class="ending-finale-box ending-reveal" data-end-step="finale">
          <div class="ending-tag ${end.tone}">ENDING · ${esc(end.code)}</div>
          <div class="ending-title">${esc(endName)}</div>
          ${noteText ? `<div style="font-family:var(--font-sans);font-size:12.5px;color:#93c5fd;margin-bottom:10px;">${esc(noteText)}</div>` : ""}
        </div>
        ${receiptHtml}
        <div class="ending-actions ending-reveal" data-end-step="actions">
          ${S.snapshot0315 ? `<button id="end-rollback" class="xp-btn primary" type="button">↺ 回溯至 03:15 临界前快照</button>` : ""}
          <button id="end-return" class="xp-btn" type="button">返回工作站继续探索 / 寻找隐藏结局</button>
          <button id="end-gallery" class="xp-btn" type="button">查看多结局收集（${S.endings.length}/7）</button>
          <button id="end-reset" class="xp-btn danger" type="button">清空当前进度重开</button>
        </div>
      </div>
      <div class="ending-skip-hint" id="end-skip-hint">点击画面空白处可快速显示全文</div>`;
    ov.classList.remove("hidden");
    ov.scrollTop = 0;

    const revealEls = Array.from(ov.querySelectorAll(".ending-reveal"));
    const skipHint = ov.querySelector("#end-skip-hint");
    let allShown = false;

    const showAllNow = () => {
      if (allShown) return;
      allShown = true;
      clearEndingTimers();
      revealEls.forEach((el) => el.classList.add("shown"));
      if (skipHint) skipHint.classList.add("hidden");
    };

    // Stagger each paragraph slowly (~2.3s interval), then ending type finale, receipt, and buttons
    let delay = 450;
    revealEls.forEach((el, idx) => {
      const step = el.dataset.endStep || "";
      const tId = setTimeout(() => {
        el.classList.add("shown");
        if (idx === revealEls.length - 1) {
          allShown = true;
          if (skipHint) skipHint.classList.add("hidden");
        }
      }, delay);
      endingRevealTimers.push(tId);
      if (step === "p_photo") delay += 1700;
      else if (step.startsWith("p")) delay += 2350;
      else if (step === "finale") delay += 1100;
      else if (step === "receipt") delay += 1200;
      else delay += 700;
    });

    ov.onclick = (e) => {
      if (e.target.closest("button")) return;
      if (!allShown) showAllNow();
    };

    const leaveEnding = (skipRestoreAct4) => {
      clearEndingTimers();
      AUD.stopEndingMusic();
      ov.classList.add("hidden");
      if (!skipRestoreAct4 && S.act === 4) {
        S.doorHeld = false;
        S.crisisRemainingSec = CRISIS_TOTAL_SEC;
        saveState();
        showCrisisBar();
      }
      syncActVisuals();
    };
    const rb = ov.querySelector("#end-rollback");
    if (rb) rb.addEventListener("click", () => { leaveEnding(true); rollbackSnapshot(); });
    ov.querySelector("#end-return").addEventListener("click", () => { AUD.playClick(); leaveEnding(false); });
    ov.querySelector("#end-gallery").addEventListener("click", () => { AUD.playClick(); leaveEnding(false); openArchiveModal(); });
    ov.querySelector("#end-reset").addEventListener("click", () => { leaveEnding(true); resetGame(); });
  }

  function rollbackSnapshot() {
    if (!S.snapshot0315) return;
    stateEpoch++;
    clearTransientTimers();
    stopMonitorAudio();
    AUD.playNotify();
    const keepEnds = S.endings.slice();
    const snapForState = JSON.parse(JSON.stringify(S.snapshot0315));
    const snapStored = JSON.parse(JSON.stringify(S.snapshot0315));
    hisOrderDraft = "";
    S = Object.assign(defaultState(), snapForState, { endings: keepEnds, snapshot0315: snapStored, loggedIn: true });
    saveState();
    hideCrisisBar();
    Object.keys(openWins).forEach((k) => closeApp(k));
    syncActVisuals();
    toast("快照回溯完成", "已回到 03:15 危机前临界点（保留已收集结局记录），可重新评估医嘱、查证或推进时段。");
  }

  function resetGame() {
    const keepEnds = S.endings.slice();
    S = defaultState();
    S.endings = keepEnds;
    saveState();
    location.reload();
  }

  function openArchiveModal() {
    const list = $("endings-list");
    $("modal-end-cnt").textContent = S.endings.length;
    list.innerHTML = Object.values(HOSP.ENDINGS).map((e) => {
      const ok = S.endings.includes(e.code);
      return `<div class="end-card ${ok ? "unlocked" : ""}">
        <div class="end-card-h">
          <span>${ok ? "✅ " + esc(e.name) : "🔒 " + esc(e.code) + " · 尚未解锁"}</span>
          <span style="font-family:var(--font-mono);font-size:11px;">${esc(e.badge)}</span>
        </div>
        <div style="font-size:12px;color:#475569;">${ok ? esc(e.summary) : "请尝试不同临床医嘱、门禁核验或深度跨库路径解锁该结局。"}</div>
      </div>`;
    }).join("");
    $("archive-modal").classList.remove("hidden");
  }

  // =========================================================================
  // 12. GLOBAL EVENT BINDINGS
  // =========================================================================
  function bindGlobalEvents() {
    $("btn-start").addEventListener("click", (e) => {
      e.stopPropagation();
      AUD.playClick();
      const sm = $("start-menu");
      sm.classList.toggle("hidden");
      $("btn-start").classList.toggle("open", !sm.classList.contains("hidden"));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#start-menu") && !e.target.closest("#btn-start")) {
        $("start-menu").classList.add("hidden");
        $("btn-start").classList.remove("open");
      }
      if (!e.target.closest(".desk-icon")) {
        document.querySelectorAll(".desk-icon.selected").forEach((x) => x.classList.remove("selected"));
      }
    });
    $("tray-audio").addEventListener("click", () => {
      const m = AUD.toggleMute();
      $("tray-audio").textContent = m ? "🔇" : "🔊";
      if (m) stopMonitorAudio();
      else syncActVisuals();
    });
    $("tray-advance").addEventListener("click", handleManualAdvance);
    $("start-btn-advance").addEventListener("click", () => { $("start-menu").classList.add("hidden"); $("btn-start").classList.remove("open"); handleManualAdvance(); });
    $("start-btn-endings").addEventListener("click", () => { $("start-menu").classList.add("hidden"); $("btn-start").classList.remove("open"); openArchiveModal(); });
    $("start-btn-snap").addEventListener("click", () => { $("start-menu").classList.add("hidden"); $("btn-start").classList.remove("open"); rollbackSnapshot(); });
    $("start-btn-lock").addEventListener("click", () => {
      clearTransientTimers();
      stopMonitorAudio();
      AUD.setAmbientHum(0);
      S.loggedIn = false;
      saveState();
      $("start-menu").classList.add("hidden");
      $("btn-start").classList.remove("open");
      $("os-desktop").classList.add("hidden");
      const lcd = $("lock-clock-date");
      if (lcd) lcd.textContent = `2009年12月3日 星期四 · ${ACT_TIMES[S.act] || "02:14"}`;
      $("lock-msg").textContent = "";
      $("lock-screen").classList.remove("hidden");
      $("lock-pwd-input").value = "";
      setTimeout(() => $("lock-pwd-input").focus(), 40);
    });
    $("start-btn-reset").addEventListener("click", () => {
      $("start-menu").classList.add("hidden");
      $("btn-start").classList.remove("open");
      openDialog("重新启动工作站", "确定清空当前夜班进度并重新开机吗？（已解锁的多结局图鉴将会保留）", [
        { label: "取消", cls: "" },
        { label: "确认重启", cls: "danger", fn: resetGame }
      ]);
    });
    $("archive-modal-close").addEventListener("click", () => $("archive-modal").classList.add("hidden"));
    $("lb-close").addEventListener("click", closeLightbox);
    $("img-lightbox").addEventListener("click", (e) => {
      if (e.target.id === "img-lightbox") closeLightbox();
    });
    $("lb-zoom-in").addEventListener("click", () => {
      AUD.playClick();
      lbState.scale = Math.min(4, lbState.scale + 0.5);
      applyLbTransform(false);
    });
    $("lb-zoom-out").addEventListener("click", () => {
      AUD.playClick();
      lbState.scale = Math.max(1, lbState.scale - 0.5);
      applyLbTransform(false);
    });
    $("lb-zoom-reset").addEventListener("click", () => {
      AUD.playClick();
      lbState.scale = 1;
      lbState.x = 0;
      lbState.y = 0;
      applyLbTransform(false);
    });
    $("lb-view").addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      lbState.scale = Math.max(1, Math.min(4, lbState.scale + delta));
      applyLbTransform(false);
    }, { passive: false });
    $("lb-img").addEventListener("dblclick", () => {
      if (lbState.scale > 1.1) {
        lbState.scale = 1; lbState.x = 0; lbState.y = 0;
      } else {
        lbState.scale = 2.2;
      }
      applyLbTransform(false);
    });
    $("lb-view").addEventListener("mousedown", (e) => {
      if (e.button !== 0 || lbState.scale <= 1) return;
      e.preventDefault();
      lbState.dragging = true;
      lbState.startX = e.clientX;
      lbState.startY = e.clientY;
      lbState.origX = lbState.x;
      lbState.origY = lbState.y;
      applyLbTransform(true);
    });
    window.addEventListener("mousemove", (e) => {
      if (!lbState.dragging) return;
      lbState.x = lbState.origX + (e.clientX - lbState.startX);
      lbState.y = lbState.origY + (e.clientY - lbState.startY);
      applyLbTransform(true);
    });
    window.addEventListener("mouseup", () => {
      if (!lbState.dragging) return;
      lbState.dragging = false;
      applyLbTransform(false);
    });
    let pinchDist0 = 0;
    let pinchScale0 = 1;
    $("lb-view").addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        lbState.dragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDist0 = Math.hypot(dx, dy) || 1;
        pinchScale0 = lbState.scale;
        return;
      }
      if (e.touches.length !== 1 || lbState.scale <= 1) return;
      lbState.dragging = true;
      lbState.startX = e.touches[0].clientX;
      lbState.startY = e.touches[0].clientY;
      lbState.origX = lbState.x;
      lbState.origY = lbState.y;
      applyLbTransform(true);
    }, { passive: true });
    $("lb-view").addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && pinchDist0 > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        lbState.scale = Math.max(1, Math.min(4, pinchScale0 * (dist / pinchDist0)));
        applyLbTransform(true);
        return;
      }
      if (!lbState.dragging || e.touches.length !== 1) return;
      e.preventDefault();
      lbState.x = lbState.origX + (e.touches[0].clientX - lbState.startX);
      lbState.y = lbState.origY + (e.touches[0].clientY - lbState.startY);
      applyLbTransform(true);
    }, { passive: false });
    window.addEventListener("touchend", () => {
      pinchDist0 = 0;
      if (!lbState.dragging) return;
      lbState.dragging = false;
      applyLbTransform(false);
    });
    const handleViewportResize = () => {
      const compact = window.innerWidth <= 940 || window.innerHeight <= 540;
      Object.keys(openWins).forEach((id) => {
        const w = openWins[id];
        if (!w) return;
        if (compact) w.el.classList.add("maximized");
        else if (!w.max) w.el.classList.remove("maximized");
      });
      if (openWins.pacs && !openWins.pacs.minimized) setTimeout(drawPacsCanvas, 40);
    };
    window.addEventListener("resize", handleViewportResize);
    window.addEventListener("orientationchange", () => setTimeout(handleViewportResize, 120));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("img-lightbox").classList.contains("hidden")) closeLightbox();
      else if (!$("os-dialog").classList.contains("hidden")) $("os-dialog").classList.add("hidden");
      else if (!$("archive-modal").classList.contains("hidden")) $("archive-modal").classList.add("hidden");
    });

    // Fourth-Act Physical Door Controls
    $("btn-open-door").addEventListener("click", () => {
      clearTransientTimers();
      AUD.playCardBeep(true);
      hideCrisisBar();
      triggerEnding("BE3");
    });
    $("btn-hold-door").addEventListener("click", () => {
      if (S.doorHeld) return;
      const evCount = Array.isArray(S.crisisEvidences) ? S.crisisEvidences.length : 0;
      if (evCount < CRISIS_MIN_EVIDENCE) {
        AUD.playError();
        $("dcb-sub").textContent = `⚠ 尚未核实足够证据（当前 ${evCount}/${CRISIS_MIN_EVIDENCE}）！不能仅凭直觉将门外自称“周丽萍”的同事拒之门外——请立即查找证明门外不是人类的异常证据！`;
        toast(
          `无法拒绝开门（已核实非人证据 ${evCount}/${CRISIS_MIN_EVIDENCE}）`,
          `尚未找到足够依据把同事拒之门外！请立即在系统终端中排查异常，至少核实 2 处能够证明门外「不是人类」的证据后再点击拒绝开门！`
        );
        return;
      }
      stopCrisisCountdown();
      AUD.playPoliteKnocks();
      S.doorHeld = true;
      $("btn-open-door").disabled = true;
      $("btn-hold-door").disabled = true;
      saveState();
      if (openWins.rtx) renderApp("rtx");
      $("dcb-title").textContent = "已凭铁证死守反锁门锁 · 门外传来三声礼貌轻敲后归于死寂";
      const safeOrder = (S.orderChoice !== "wet_o2" && S.orderChoice !== "routine_sign");
      $("dcb-sub").textContent = safeOrder
        ? (S.valveClosed
            ? "东翼水阀已闭，门外4.1℃寒意正在退去……即将进入 04:15 黎明前鉴证。"
            : "门外读卡器发出一声孤零零的嘀声后沉寂……即将进入 04:15 黎明前鉴证。")
        : "门外暂归沉寂，但病房医嘱执行窗口已至……正在推进后续病程。";
      const epHold = stateEpoch;
      doorHoldTimer = setTimeout(() => {
        doorHoldTimer = null;
        if (epHold !== stateEpoch || S.act !== 4) return;
        advanceAct(5);
      }, 2200);
    });
  }

  initDisclaimer();
  initLogin();
  bindGlobalEvents();
})();
