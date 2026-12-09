/* ============================================================
   Vijayam Illam — House Warming Invitation
   Astreaus 2.5D Articulated Character & Architectural Engine
   ------------------------------------------------------------
   EDIT THE INVITATION HERE ↓  (everything else is automatic)
   ============================================================ */
const INVITE = {
  houseName: "Vijayam Illam",
  houseNameTa: "விஜயம் இல்லம்",
  start: "2027-01-20T05:00:00+05:30",
  end: "2027-01-20T07:00:00+05:30",
  "dateText": "Wednesday, 20 January 2027",
  muhurtham: "5:00 AM – 7:00 AM",
  address: "No. 12, Sivaguru Street, Jafferkhanpet, Saidapet, Chennai – 600 083",
  coords: "13.025472,80.211917",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=13.025472,80.211917",
  rsvp: "917401194825",
  rsvpText: "Vanakkam! I would love to attend the House Warming at Vijayam Illam on 20 January 2027.",
};

(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

  /* ─────────────── TIMELINE ─────────────── */
  // 0.0s Street dusk opens -> 0.3s Lights ignite -> 0.75s Murugar walks in ->
  // 2.85s Murugar sends scroll -> 3.1s Scroll auto-opens -> 5.1s Fully interactive
  const STEPS = [
    [0,    "s-house"],
    [320,  "s-light"],
    [750,  "s-walk"],
    [3100, "s-scroll"],
    [3780, "s-reveal"],
    [5150, "s-done"],
  ];

  let timers = [];
  let walkStartAt = null;
  let scrollLaunchAt = null;
  let timelineDone = false;
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function run() {
    clearTimers();
    body.classList.remove("peeking");
    updatePeekBtn();
    timelineDone = false;
    walkStartAt = null;
    scrollLaunchAt = null;
    if (reduce) return finish();

    STEPS.forEach(([t, cls]) => {
      timers.push(setTimeout(() => {
        body.classList.add(cls);
        if (cls === "s-walk") walkStartAt = performance.now();
        if (cls === "s-scroll") scrollLaunchAt = performance.now() - 250;
        if (cls === "s-done") timelineDone = true;
      }, t));
    });

    // Launch golden scroll ribbon from Murugar right before scroll unrolls
    timers.push(setTimeout(() => {
      scrollLaunchAt = performance.now();
    }, 2850));
  }

  function finish() {
    clearTimers();
    body.classList.add("skip");
    STEPS.forEach(([, cls]) => body.classList.add(cls));
    walkStartAt = performance.now() - 6000;
    scrollLaunchAt = null;
    timelineDone = true;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTimeout(() => body.classList.remove("skip"), 80))
    );
  }

  function replay() {
    clearTimers();
    body.className = "";
    void body.offsetWidth;
    murugarEngine.reset();
    run();
  }

  /* ─────────────── PEEK / CLOSE & OPEN SCROLL ─────────────── */
  const peekBtn = $("#peek");
  const peekLbl = peekBtn?.querySelector(".peek-lbl");
  const closeScrollBtn = $("#scroll-close");
  function updatePeekBtn() {
    const closed = body.classList.contains("peeking");
    if (peekBtn) peekBtn.setAttribute("aria-pressed", String(closed));
    if (peekLbl) peekLbl.textContent = closed ? "Open Card" : "View Home";
  }
  function setScrollClosed(closed) {
    body.classList.toggle("peeking", closed);
    updatePeekBtn();
  }
  peekBtn?.addEventListener("click", () => {
    setScrollClosed(!body.classList.contains("peeking"));
  });
  closeScrollBtn?.addEventListener("click", () => {
    setScrollClosed(true);
  });

  /* ─────────────── COUNTDOWN ─────────────── */
  const TARGET = new Date(INVITE.start).getTime();
  const cdD = $("#cd-d"), cdH = $("#cd-h"), cdM = $("#cd-m");

  function tick() {
    const diff = TARGET - Date.now();
    if (diff <= 0) {
      cdD.textContent = "0"; cdH.textContent = "00"; cdM.textContent = "00";
      const label = $(".count-label");
      if (label) label.textContent = "Today is the celebration 🪔";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    cdD.textContent = d;
    cdH.textContent = String(h).padStart(2, "0");
    cdM.textContent = String(m).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);

  /* ─────────────── LINKS ─────────────── */
  const maps = $("#maps");
  if (maps) maps.href = INVITE.mapUrl;

  const rsvpLink = $("#rsvp");
  if (rsvpLink) rsvpLink.href = `https://wa.me/${INVITE.rsvp}?text=${encodeURIComponent(INVITE.rsvpText)}`;

  /* ─────────────── ADD TO CALENDAR (.ics) ─────────────── */
  const pad = (n) => String(n).padStart(2, "0");
  function utcStamp(d) {
    return (
      d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z"
    );
  }
  function esc(s) {
    return String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  }

  $("#ics")?.addEventListener("click", () => {
    const s = new Date(INVITE.start);
    const e = new Date(INVITE.end);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vijayam Illam//House Warming//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:vijayam-illam-housewarming-2027@invite",
      "DTSTAMP:" + utcStamp(new Date()),
      "DTSTART:" + utcStamp(s),
      "DTEND:" + utcStamp(e),
      "SUMMARY:" + esc("House Warming — " + INVITE.houseName),
      "LOCATION:" + esc(INVITE.address),
      "GEO:" + INVITE.coords.replace(/\s+/g, "").replace(",", ";"),
      "DESCRIPTION:" + esc(
        "With the blessings of the Almighty, we warmly invite you to the house warming of " +
        INVITE.houseName + ". Muhurtham " + INVITE.muhurtham + "."
      ),
      "URL:" + INVITE.mapUrl,
      "BEGIN:VALARM", "TRIGGER:-PT12H", "ACTION:DISPLAY",
      "DESCRIPTION:House Warming today", "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Vijayam-Illam-House-Warming.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    toast("Calendar file saved — open it to add the event");
  });

  /* ─────────────── SHARE ─────────────── */
  $("#share")?.addEventListener("click", async () => {
    const data = {
      title: INVITE.houseName + " · House Warming",
      text: "You are warmly invited to our House Warming — " + INVITE.dateText + ", muhurtham " + INVITE.muhurtham + ".",
      url: location.href,
    };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch { /* cancelled */ }
    }
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Invitation link copied ✦");
    } catch {
      toast("Copy the address from your browser to share");
    }
  });

  /* ─────────────── TOAST ─────────────── */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* ─────────────── AMBIENCE & CHIME (WebAudio) ─────────────── */
  const soundBtn = $("#sound");
  const audio = {
    ctx: null, master: null, delay: null, on: false, timer: null,
    init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const ctx = new AC();

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.34;
      const fb = ctx.createGain(); fb.gain.value = 0.28;
      const wet = ctx.createGain(); wet.gain.value = 0.42;
      delay.connect(fb); fb.connect(delay);
      delay.connect(wet); wet.connect(master);

      // Soft tanpura drone (Sa · Pa · Sa)
      [130.81, 196.0, 261.63].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i === 2 ? "triangle" : "sine";
        o.frequency.value = f;
        o.detune.value = i === 1 ? 6 : -4;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass"; lp.frequency.value = 780;
        const g = ctx.createGain();
        g.gain.value = [0.05, 0.026, 0.013][i];
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.06 + i * 0.017;
        const lg = ctx.createGain(); lg.gain.value = 0.012;
        lfo.connect(lg); lg.connect(g.gain);
        o.connect(lp); lp.connect(g); g.connect(master);
        o.start(); lfo.start();
      });

      this.ctx = ctx; this.master = master; this.delay = delay;
      return true;
    },
    pluck(freq) {
      const ctx = this.ctx;
      if (!ctx || !this.on) return;
      const t = ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const f = freq || scale[Math.floor(Math.random() * scale.length)];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 2400;
      const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 2;
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      o.connect(g); o2.connect(g2); g2.connect(g);
      g.connect(lp); lp.connect(this.master); lp.connect(this.delay);
      o.start(t); o2.start(t); o.stop(t + 3.1); o2.stop(t + 3.1);
    },
    chime() {
      if (!this.on) return;
      this.pluck(1046.5);
      setTimeout(() => this.pluck(1318.5), 110);
    },
    loop() {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.pluck(), 2400 + Math.random() * 1900);
    },
    toggle() {
      if (!this.ctx && !this.init()) { toast("This browser cannot play audio"); return; }
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.on = !this.on;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(this.on ? 0.42 : 0, t, 0.5);
      soundBtn.setAttribute("aria-pressed", String(this.on));
      if (this.on) { this.loop(); setTimeout(() => this.pluck(), 320); toast("Soft ambience on"); }
      else { clearInterval(this.timer); this.timer = null; toast("Sound off"); }
    },
  };

  soundBtn?.addEventListener("click", () => audio.toggle());
  setTimeout(() => soundBtn?.classList.add("pulse"), 2400);
  setTimeout(() => soundBtn?.classList.remove("pulse"), 11000);

  /* ─────────────── 2.5D PARALLAX (MOUSE + PHONE TILT) ─────────────── */
  const parallax = { tx: 0, ty: 0, cx: 0, cy: 0 };
  if (!reduce) {
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      parallax.tx = clamp(nx * 10, -11, 11);
      parallax.ty = clamp(ny * 6, -7, 7);
    }, { passive: true });

    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null || e.beta == null) return;
      parallax.tx = clamp((e.gamma / 30) * 10, -11, 11);
      parallax.ty = clamp(((e.beta - 45) / 30) * 6, -7, 7);
    }, { passive: true });
  }

  /* ─────────────── FULL-BLEED WIDESCREEN HOUSE LIGHT FX ─────────────── */
  const worldCanvas = $("#world-fx");
  const worldImg = $("#world-img");
  const worldCtx = worldCanvas?.getContext("2d");

  // Normalized coordinates mapped directly to assets/house-scene.jpg (1344 x 756)
  const WORLD_LIGHTS = [
    // Rooftop pergola recessed spots
    { x: 0.205, y: 0.112, r: 0.022, ph: 0.2, dl: 0.00, c: "255,214,132", i: 0.55 },
    { x: 0.233, y: 0.112, r: 0.022, ph: 0.9, dl: 0.05, c: "255,214,132", i: 0.55 },
    { x: 0.261, y: 0.112, r: 0.022, ph: 1.6, dl: 0.10, c: "255,214,132", i: 0.55 },
    { x: 0.289, y: 0.112, r: 0.022, ph: 2.3, dl: 0.15, c: "255,214,132", i: 0.55 },
    { x: 0.317, y: 0.112, r: 0.022, ph: 3.0, dl: 0.20, c: "255,214,132", i: 0.55 },
    // 2nd & 1st floor sconces and soffits
    { x: 0.244, y: 0.423, r: 0.032, ph: 1.1, dl: 0.24, c: "255,204,112", i: 0.55 },
    { x: 0.317, y: 0.317, r: 0.038, ph: 2.2, dl: 0.30, c: "255,212,126", i: 0.72 },
    { x: 0.456, y: 0.248, r: 0.034, ph: 0.6, dl: 0.34, c: "255,208,122", i: 0.65 },
    { x: 0.403, y: 0.511, r: 0.042, ph: 1.4, dl: 0.40, c: "255,212,128", i: 0.74 },
    // Vertical glass staircase warm indoor radiance
    { x: 0.458, y: 0.460, r: 0.072, ph: 1.8, dl: 0.46, c: "255,196,96",  i: 0.50 },
    // Compound wall sconces, portico, and streetlamps
    { x: 0.090, y: 0.752, r: 0.038, ph: 2.6, dl: 0.52, c: "255,204,110", i: 0.56 },
    { x: 0.420, y: 0.698, r: 0.035, ph: 0.4, dl: 0.56, c: "255,204,110", i: 0.56 },
    { x: 0.489, y: 0.702, r: 0.035, ph: 1.3, dl: 0.60, c: "255,204,110", i: 0.56 },
    { x: 0.588, y: 0.758, r: 0.038, ph: 2.0, dl: 0.64, c: "255,204,110", i: 0.58 },
    { x: 0.423, y: 0.812, r: 0.042, ph: 2.9, dl: 0.68, c: "255,196,98",  i: 0.52 },
    { x: 0.487, y: 0.816, r: 0.042, ph: 0.7, dl: 0.72, c: "255,196,98",  i: 0.52 },
  ];

  // Normalized coordinates mapped directly to assets/house-mobile.jpg (756 x 1344)
  const MOBILE_LIGHTS = [
    { x: 0.210, y: 0.451, r: 0.045, ph: 0.8, dl: 0.15, c: "255,204,112", i: 0.55 },
    { x: 0.259, y: 0.435, r: 0.048, ph: 1.4, dl: 0.20, c: "255,204,112", i: 0.55 },
    { x: 0.438, y: 0.355, r: 0.062, ph: 2.2, dl: 0.28, c: "255,212,128", i: 0.72 },
    { x: 0.770, y: 0.299, r: 0.056, ph: 0.6, dl: 0.32, c: "255,208,122", i: 0.65 },
    { x: 0.642, y: 0.498, r: 0.068, ph: 1.5, dl: 0.38, c: "255,212,130", i: 0.74 },
    { x: 0.779, y: 0.465, r: 0.115, ph: 1.9, dl: 0.44, c: "255,196,96",  i: 0.50 },
    { x: 0.219, y: 0.591, r: 0.055, ph: 0.4, dl: 0.52, c: "255,204,110", i: 0.56 },
    { x: 0.404, y: 0.593, r: 0.055, ph: 1.3, dl: 0.56, c: "255,204,110", i: 0.56 },
    { x: 0.683, y: 0.640, r: 0.055, ph: 2.0, dl: 0.60, c: "255,204,110", i: 0.56 },
    { x: 0.873, y: 0.675, r: 0.065, ph: 2.7, dl: 0.66, c: "255,198,100", i: 0.58 },
    { x: 0.692, y: 0.728, r: 0.065, ph: 1.1, dl: 0.70, c: "255,196,98",  i: 0.54 },
    { x: 0.844, y: 0.728, r: 0.065, ph: 2.4, dl: 0.74, c: "255,196,98",  i: 0.54 },
  ];

  // Ambient twilight fireflies drifting over the garden & avenue
  const MOTES = Array.from({ length: 24 }, (_, i) => ({
    x: 0.05 + ((i * 0.6180339) % 0.90),
    y: 0.35 + ((i * 0.381966) % 0.52),
    r: 1.3 + (i % 3) * 0.7,
    sp: 0.35 + (i % 5) * 0.14,
    ph: i * 1.2,
  }));

  function getCoverTransform(boxW, boxH, imgW, imgH, posX = 0.34, posY = 0.52) {
    const scale = Math.max(boxW / imgW, boxH / imgH);
    const rw = imgW * scale;
    const rh = imgH * scale;
    const ox = (boxW - rw) * posX;
    const oy = (boxH - rh) * posY;
    return { ox, oy, rw, rh };
  }

  let lightOnAt = null;
  function renderWorldFx(now) {
    if (!worldCanvas || !worldCtx) return;
    const rect = worldCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (worldCanvas.width !== w || worldCanvas.height !== h) {
      worldCanvas.width = w;
      worldCanvas.height = h;
    }

    worldCtx.clearRect(0, 0, w, h);
    const lit = body.classList.contains("s-light");
    if (!lit) { lightOnAt = null; return; }
    if (lightOnAt === null) lightOnAt = now;
    const elapsed = (now - lightOnAt) / 1000;
    const t = now * 0.001;

    const isMobile = window.innerWidth <= 899;
    const posX = isMobile ? 0.50 : 0.34;
    const posY = isMobile ? 0.46 : 0.52;
    const iw = worldImg?.naturalWidth || (isMobile ? 756 : 1344);
    const ih = worldImg?.naturalHeight || (isMobile ? 1344 : 756);
    const { ox, oy, rw, rh } = getCoverTransform(w, h, iw, ih, posX, posY);
    const lights = isMobile ? MOBILE_LIGHTS : WORLD_LIGHTS;

    worldCtx.save();
    worldCtx.globalCompositeOperation = "screen";

    for (const L of lights) {
      const ramp = reduce ? 1 : easeOutCubic((elapsed - L.dl) * 1.35);
      if (ramp <= 0.01) continue;
      const pulse = reduce ? 1 : 0.87 + 0.13 * Math.sin(t * 1.85 + L.ph);
      const alpha = L.i * ramp * pulse;
      const cx = ox + L.x * rw;
      const cy = oy + L.y * rh;
      const rad = L.r * rw;
      const g = worldCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${L.c}, ${alpha})`);
      g.addColorStop(0.42, `rgba(${L.c}, ${alpha * 0.35})`);
      g.addColorStop(1, `rgba(${L.c}, 0)`);
      worldCtx.fillStyle = g;
      worldCtx.beginPath();
      worldCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      worldCtx.fill();
    }

    // "VIJAYAM ILLAM" glowing sign radiance + traveling gold sweep
    const signRamp = reduce ? 1 : easeOutCubic((elapsed - 0.28) * 1.2);
    if (signRamp > 0.01) {
      const sx = ox + (isMobile ? 0.425 : 0.305) * rw;
      const sy = oy + (isMobile ? 0.592 : 0.635) * rh;
      const srad = (isMobile ? 0.24 : 0.14) * rw;
      const sg = worldCtx.createRadialGradient(sx, sy, 0, sx, sy, srad);
      const sp = reduce ? 1 : 0.9 + 0.1 * Math.sin(t * 1.4);
      sg.addColorStop(0, `rgba(255, 224, 146, ${0.34 * signRamp * sp})`);
      sg.addColorStop(0.55, `rgba(255, 198, 92, ${0.12 * signRamp * sp})`);
      sg.addColorStop(1, "rgba(255, 198, 92, 0)");
      worldCtx.fillStyle = sg;
      if (isMobile) worldCtx.fillRect(ox + 0.16 * rw, oy + 0.54 * rh, 0.52 * rw, 0.10 * rh);
      else worldCtx.fillRect(ox + 0.18 * rw, oy + 0.58 * rh, 0.25 * rw, 0.11 * rh);

      if (!reduce) {
        const cycle = (t * 0.23) % 1;
        if (cycle < 0.34) {
          const p = cycle / 0.34;
          const x0 = isMobile ? 0.18 : 0.19;
          const x1 = isMobile ? 0.65 : 0.42;
          const beamX = lerp(ox + x0 * rw, ox + x1 * rw, p);
          const bg = worldCtx.createLinearGradient(beamX - 0.04 * rw, 0, beamX + 0.04 * rw, 0);
          bg.addColorStop(0, "rgba(255,245,210,0)");
          bg.addColorStop(0.5, `rgba(255,246,214,${0.44 * signRamp})`);
          bg.addColorStop(1, "rgba(255,245,210,0)");
          worldCtx.fillStyle = bg;
          if (isMobile) worldCtx.fillRect(ox + 0.18 * rw, oy + 0.56 * rh, 0.48 * rw, 0.06 * rh);
          else worldCtx.fillRect(ox + 0.19 * rw, oy + 0.60 * rh, 0.23 * rw, 0.06 * rh);
        }
      }
    }

    // Floating warm golden motes across the twilight avenue
    if (!reduce) {
      for (const m of MOTES) {
        const mx = ox + (m.x + 0.012 * Math.sin(t * m.sp + m.ph)) * rw;
        const my = oy + (m.y + 0.018 * Math.cos(t * m.sp * 0.85 + m.ph * 1.3)) * rh;
        const glow = (0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * 2.0 + m.ph))) * Math.min(1, elapsed * 0.7);
        const mr = m.r * dpr * 2.7;
        const mg = worldCtx.createRadialGradient(mx, my, 0, mx, my, mr);
        mg.addColorStop(0, `rgba(255, 232, 165, ${0.85 * glow})`);
        mg.addColorStop(0.45, `rgba(255, 200, 100, ${0.30 * glow})`);
        mg.addColorStop(1, "rgba(255, 200, 100, 0)");
        worldCtx.fillStyle = mg;
        worldCtx.beginPath();
        worldCtx.arc(mx, my, mr, 0, Math.PI * 2);
        worldCtx.fill();
      }
    }

    worldCtx.restore();
  }

  /* ─────────────── ARTICULATED WALKING CHILD MURUGAR ENGINE ─────────────── */
  const murugarCanvas = $("#murugar-canvas");
  const murugarSrc = $("#murugar-src");

  const murugarEngine = (() => {
    const ctx = murugarCanvas?.getContext("2d");

    // Source pixel coordinates on 426x1156 murugar-hero.png
    let imgW = 426;
    let imgH = 1156;
    let ready = false;

    // Smooth feathered articulated sprite layers (NO triangle-mesh jitter!)
    const layers = {
      head: document.createElement("canvas"),
      body: document.createElement("canvas"),
      legL: document.createElement("canvas"),
      legR: document.createElement("canvas"),
      lidL: document.createElement("canvas"),
      lidR: document.createElement("canvas"),
    };

    // Exact eye almond apertures inside head coordinates (426x390)
    const EYE_L = { cx: 89,  cy: 278, rx: 22, ry: 16, sx: 68,  sy: 254, sw: 42, sh: 13 };
    const EYE_R = { cx: 168, cy: 267, rx: 28, ry: 17, sx: 138, sy: 243, sw: 54, sh: 13 };
    const VEL   = { u: 0.807, v: 0.222 };

    const state = {
      blink: 0,
      nextBlinkAt: 2600,
      doubleBlink: false,
      blinkStart: 0,
      blinking: false,
      joyImpulse: 0,
      joyVel: 0,
      curX: null,
      curY: null,
      curH: null,
      sparkles: [],
      dust: [],
      walkDustCount: 0,
      lastHitBox: { x: 0, y: 0, w: 0, h: 0 },
    };

    function makeFeatheredLayer(dst, sx, sy, sw, sh, featherTop = 0, featherBot = 0) {
      dst.width = sw;
      dst.height = sh;
      const c = dst.getContext("2d");
      c.clearRect(0, 0, sw, sh);
      c.drawImage(murugarSrc, sx, sy, sw, sh, 0, 0, sw, sh);

      if (featherTop > 0 || featherBot > 0) {
        c.globalCompositeOperation = "destination-in";
        const g = c.createLinearGradient(0, 0, 0, sh);
        if (featherTop > 0) {
          g.addColorStop(0, "rgba(0,0,0,0)");
          g.addColorStop(Math.min(0.49, featherTop / sh), "rgba(0,0,0,1)");
        } else {
          g.addColorStop(0, "rgba(0,0,0,1)");
        }
        if (featherBot > 0) {
          g.addColorStop(Math.max(0.51, 1 - featherBot / sh), "rgba(0,0,0,1)");
          g.addColorStop(1, "rgba(0,0,0,0)");
        } else {
          g.addColorStop(1, "rgba(0,0,0,1)");
        }
        c.fillStyle = g;
        c.fillRect(0, 0, sw, sh);
        c.globalCompositeOperation = "source-over";
      }
    }

    function makeLidPatch(dst, eye) {
      dst.width = eye.sw;
      dst.height = eye.sh;
      const c = dst.getContext("2d");
      c.drawImage(murugarSrc, eye.sx, eye.sy, eye.sw, eye.sh, 0, 0, eye.sw, eye.sh);
    }

    function initSprite() {
      if (!murugarSrc || !murugarSrc.naturalWidth) return;
      imgW = murugarSrc.naturalWidth;
      imgH = murugarSrc.naturalHeight;

      // Split cleanly into overlapping feathered anatomical joints
      makeFeatheredLayer(layers.head, 0, 0, imgW, 390, 0, 38);
      makeFeatheredLayer(layers.body, 0, 348, imgW, 692, 38, 24);
      makeFeatheredLayer(layers.legL, 0, 1008, 212, imgH - 1008, 24, 0);
      makeFeatheredLayer(layers.legR, 212, 1008, imgW - 212, imgH - 1008, 24, 0);

      // Sample his real skin texture right above each eye for natural zero-flicker blinks
      makeLidPatch(layers.lidL, EYE_L);
      makeLidPatch(layers.lidR, EYE_R);

      ready = true;
    }

    function drawRealSkinBlink(c, eye, lidCanvas, blinkAmt) {
      if (blinkAmt <= 0.01) return;
      c.save();
      c.beginPath();
      c.ellipse(eye.cx, eye.cy, eye.rx, eye.ry, -0.05, 0, Math.PI * 2);
      c.clip();

      const topY = eye.cy - eye.ry * 1.1;
      const lidH = eye.ry * 2.25 * blinkAmt;
      c.drawImage(lidCanvas, eye.cx - eye.rx * 1.05, topY, eye.rx * 2.1, lidH);

      // Soft curved dark-brown upper lash crease at the descending edge
      const lashY = topY + lidH;
      c.strokeStyle = `rgba(34, 18, 10, ${0.78 * Math.min(1, blinkAmt * 1.3)})`;
      c.lineWidth = 2.6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(eye.cx - eye.rx * 0.92, lashY - 2);
      c.quadraticCurveTo(eye.cx, lashY + 5 * blinkAmt, eye.cx + eye.rx * 0.92, lashY - 1);
      c.stroke();

      c.restore();
    }

    function triggerJoy(burst = true) {
      state.joyVel = -15;
      state.joyImpulse = 1;
      state.blinking = true;
      state.blinkStart = performance.now();
      state.doubleBlink = true;

      if (burst) {
        const hb = state.lastHitBox;
        for (let i = 0; i < 18; i++) {
          const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
          const spd = 1.2 + Math.random() * 2.2;
          state.sparkles.push({
            x: hb.x + hb.w * VEL.u,
            y: hb.y + hb.h * VEL.v,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.8,
            life: 1,
            size: 2.2 + Math.random() * 3.4,
          });
        }
        audio.chime();
      }
    }

    function reset() {
      state.walkDustCount = 0;
      state.sparkles = [];
      state.dust = [];
      state.joyImpulse = 0;
      state.joyVel = 0;
      state.curX = null;
      state.curY = null;
      state.curH = null;
    }

    function hitTest(clientX, clientY) {
      const b = state.lastHitBox;
      return clientX >= b.x && clientX <= b.x + b.w && clientY >= b.y && clientY <= b.y + b.h;
    }

    function render(now) {
      if (!murugarCanvas || !ctx || !ready) return;
      const rect = murugarCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);
      if (murugarCanvas.width !== cw || murugarCanvas.height !== ch) {
        murugarCanvas.width = cw;
        murugarCanvas.height = ch;
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (!body.classList.contains("s-walk")) return;

      const t = now * 0.001;
      const W = rect.width;
      const H = rect.height;
      const isMobile = W <= 899;
      const peeking = body.classList.contains("peeking");

      // Compute grounded street target position & scale
      let targetH, targetCenterX, targetFeetY;
      if (isMobile) {
        if (peeking) {
          targetH = clamp(H * 0.34, 210, 300);
          targetCenterX = W * 0.78;
          targetFeetY = H * 0.935;
        } else {
          targetH = clamp(H * 0.275, 175, 236);
          targetCenterX = W * 0.80;
          targetFeetY = H * 0.945; // standing cleanly on the wet foreground road below-right of the scroll
        }
      } else {
        if (peeking) {
          targetH = clamp(H * 0.64, 340, 560);
          targetCenterX = W * 0.73;
          targetFeetY = H * 0.965;
        } else {
          targetH = clamp(H * 0.58, 320, 510);
          targetCenterX = W * 0.885; // standing cleanly to the right of the scroll on the road
          targetFeetY = H * 0.965;
        }
      }

      // Smoothly damp position/height transitions (e.g., entering Peek mode)
      if (state.curX === null) {
        state.curX = targetCenterX;
        state.curY = targetFeetY;
        state.curH = targetH;
      } else {
        state.curX = lerp(state.curX, targetCenterX, 0.14);
        state.curY = lerp(state.curY, targetFeetY, 0.14);
        state.curH = lerp(state.curH, targetH, 0.14);
      }

      // 1) Walking choreography from far right of street -> targetCenterX (2.15s)
      let walkP = 1;
      let isWalking = false;
      let walkPhase = 0;
      if (!reduce && walkStartAt !== null) {
        const dtWalk = (now - walkStartAt) / 2150;
        if (dtWalk < 1) {
          walkP = easeInOutSine(dtWalk);
          isWalking = true;
          walkPhase = dtWalk * Math.PI * 6.0; // 3 full natural left-right strides
        }
      }

      const charH = state.curH;
      const charW = charH * (imgW / imgH);
      const startWalkX = W + charW * 0.65;
      const posX = lerp(startWalkX, state.curX, walkP);
      const feetY = state.curY;

      // Save hit box in CSS pixels for tap interaction
      state.lastHitBox = {
        x: posX - charW * 0.5,
        y: feetY - charH,
        w: charW,
        h: charH,
      };

      // 2) Spring physics for Joy Tap Bounce
      if (Math.abs(state.joyImpulse) > 0.001 || Math.abs(state.joyVel) > 0.001) {
        const acc = -160 * state.joyImpulse - 14 * state.joyVel;
        state.joyVel += acc * 0.016;
        state.joyImpulse += state.joyVel * 0.016;
      } else {
        state.joyImpulse = 0;
      }

      // 3) Natural Eye Blinking (0 pixel touch when open!)
      if (!reduce) {
        if (!state.blinking && now >= state.nextBlinkAt) {
          state.blinking = true;
          state.blinkStart = now;
          state.doubleBlink = Math.random() < 0.25;
        }
        if (state.blinking) {
          const bd = now - state.blinkStart;
          const dur = 185;
          if (bd < dur) {
            const p = bd / dur;
            if (p < 0.35) state.blink = easeOutCubic(p / 0.35);
            else if (p < 0.55) state.blink = 1;
            else state.blink = 1 - easeOutCubic((p - 0.55) / 0.45);
          } else {
            state.blink = 0;
            state.blinking = false;
            if (state.doubleBlink) {
              state.doubleBlink = false;
              state.nextBlinkAt = now + 135;
            } else {
              state.nextBlinkAt = now + 3200 + Math.random() * 2600;
            }
          }
        }
      }

      // Spawn golden footstep dust motes on the road while walking
      if (isWalking && !reduce && state.walkDustCount < 16 && walkP > state.walkDustCount * 0.06) {
        state.walkDustCount++;
        state.dust.push({
          x: posX + (Math.random() - 0.5) * charW * 0.35,
          y: feetY - 3,
          vx: 0.7 + Math.random() * 1.1,
          vy: -(0.25 + Math.random() * 0.6),
          r: 5 + Math.random() * 7,
          life: 1,
        });
      }

      // 4) Draw glowing golden scroll launch arc from Murugar into the Scroll
      if (scrollLaunchAt !== null && !reduce) {
        const sp = (now - scrollLaunchAt) / 680;
        if (sp >= 0 && sp <= 1.25) {
          const prog = clamp(sp, 0, 1);
          const srcX = posX - charW * 0.22;
          const srcY = feetY - charH * 0.52;
          const dstX = isMobile ? W * 0.5 : W * 0.59;
          const dstY = isMobile ? H * 0.40 : H * 0.50;
          const arcY = Math.sin(prog * Math.PI) * -Math.min(90, H * 0.12);
          const orbX = lerp(srcX, dstX, easeOutCubic(prog));
          const orbY = lerp(srcY, dstY, easeOutCubic(prog)) + arcY;
          const fade = sp > 1 ? 1 - (sp - 1) / 0.25 : 1;

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.globalCompositeOperation = "screen";
          const og = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, 38);
          og.addColorStop(0, `rgba(255, 248, 214, ${0.92 * fade})`);
          og.addColorStop(0.4, `rgba(255, 210, 110, ${0.52 * fade})`);
          og.addColorStop(1, "rgba(255, 210, 110, 0)");
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(orbX, orbY, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 5) Draw grounded contact shadow & soft golden aura under Murugar
      ctx.save();
      ctx.scale(dpr, dpr);

      const stepBounce = isWalking ? Math.abs(Math.sin(walkPhase)) * charH * 0.022 : 0;
      const shadowR = charW * 0.44 * (1 - stepBounce / (charH * 0.12));
      const sg = ctx.createRadialGradient(posX, feetY, 0, posX, feetY, shadowR);
      sg.addColorStop(0, "rgba(8, 5, 2, 0.56)");
      sg.addColorStop(0.55, "rgba(8, 5, 2, 0.24)");
      sg.addColorStop(1, "rgba(8, 5, 2, 0)");
      ctx.save();
      ctx.translate(posX, feetY);
      ctx.scale(1, 0.24);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, shadowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Soft warm backlight aura behind head/Vel
      const ag = ctx.createRadialGradient(posX, feetY - charH * 0.62, 0, posX, feetY - charH * 0.62, charH * 0.48);
      ag.addColorStop(0, "rgba(255, 214, 128, 0.24)");
      ag.addColorStop(0.55, "rgba(255, 188, 86, 0.08)");
      ag.addColorStop(1, "rgba(255, 188, 86, 0)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(posX, feetY - charH * 0.62, charH * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6) Render Articulated Character Layers (Feet -> Body/Dhoti -> Head -> Eyelids)
      const scale = charH / imgH;
      const joyY = state.joyImpulse * charH * 0.035;
      const breathe = reduce ? 0 : Math.sin(t * 1.65);
      const idleSway = reduce ? 0 : Math.sin(t * 0.9) * 0.7 + Math.sin(t * 1.45) * 0.3;

      ctx.save();
      ctx.translate(posX - charW * 0.5, feetY - charH - stepBounce + joyY);
      ctx.scale(scale, scale);

      // Leg stride kinematics (alternating swing & foot lift while walking!)
      const stride = isWalking ? Math.sin(walkPhase) : 0;
      const liftL = isWalking ? Math.max(0, Math.sin(walkPhase)) : 0;
      const liftR = isWalking ? Math.max(0, -Math.sin(walkPhase)) : 0;

      // Draw Right Leg (back/far foot)
      ctx.save();
      ctx.translate(285, 1020);
      ctx.rotate(-stride * 0.16);
      ctx.translate(-stride * 18, -liftR * 24);
      ctx.drawImage(layers.legR, 212 - 285, 1008 - 1020);
      ctx.restore();

      // Draw Left Leg (front/near foot)
      ctx.save();
      ctx.translate(150, 1020);
      ctx.rotate(stride * 0.16);
      ctx.translate(stride * 18, -liftL * 24);
      ctx.drawImage(layers.legL, 0 - 150, 1008 - 1020);
      ctx.restore();

      // Draw Body / Saffron Dhoti / Torso / Cheek-Arm
      const bodyLean = isWalking ? -0.045 + stride * 0.025 : idleSway * 0.012;
      const breathScaleX = 1 + breathe * 0.012;
      const breathScaleY = 1 + breathe * 0.008;
      ctx.save();
      ctx.translate(215, 760);
      ctx.rotate(bodyLean);
      ctx.scale(breathScaleX, breathScaleY);
      ctx.drawImage(layers.body, -215, 348 - 760);
      ctx.restore();

      // Draw Head / Curly Hair / Golden Vel + Zero-Flicker Eyelid Blink
      const headTilt = isWalking ? -0.025 - stride * 0.02 : idleSway * 0.032 + state.joyImpulse * 0.04;
      const headBobY = -breathe * 3.2;
      ctx.save();
      ctx.translate(195, 368 + headBobY);
      ctx.rotate(headTilt);
      ctx.translate(-195, -368);
      ctx.drawImage(layers.head, 0, 0);

      if (state.blink > 0.01) {
        drawRealSkinBlink(ctx, EYE_L, layers.lidL, state.blink);
        drawRealSkinBlink(ctx, EYE_R, layers.lidR, state.blink);
      }

      // Subtle Vel blade shimmer sweep every 4.5s
      if (!reduce) {
        const gc = (t * 0.22) % 1;
        if (gc < 0.16) {
          const gp = gc / 0.16;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const vx = VEL.u * imgW, vy = VEL.v * imgH;
          const beam = lerp(-48, 48, gp);
          const vg = ctx.createLinearGradient(vx + beam - 18, vy - 44, vx + beam + 18, vy + 44);
          vg.addColorStop(0, "rgba(255,250,218,0)");
          vg.addColorStop(0.5, "rgba(255,250,224,0.62)");
          vg.addColorStop(1, "rgba(255,250,218,0)");
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.ellipse(vx, vy, 38, 62, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore(); // end head

      ctx.restore(); // end scaled character

      // 7) Draw Footstep Golden Dust & Tap Sparkles
      for (let i = state.dust.length - 1; i >= 0; i--) {
        const d = state.dust[i];
        d.x += d.vx; d.y += d.vy; d.r *= 1.022; d.life -= 0.026;
        if (d.life <= 0) { state.dust.splice(i, 1); continue; }
        const dg = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        dg.addColorStop(0, `rgba(255, 224, 152, ${0.42 * d.life})`);
        dg.addColorStop(1, "rgba(255, 224, 152, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = state.sparkles.length - 1; i >= 0; i--) {
        const s = state.sparkles[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.05; s.life -= 0.022;
        if (s.life <= 0) { state.sparkles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = `rgba(255, 236, 160, ${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * s.life), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore(); // end dpr scale
    }

    return { initSprite, render, reset, triggerJoy, hitTest };
  })();

  if (murugarSrc) {
    if (murugarSrc.complete && murugarSrc.naturalWidth) {
      murugarEngine.initSprite();
    } else {
      murugarSrc.addEventListener("load", () => murugarEngine.initSprite(), { once: true });
    }
  }

  // Interactive tap/click on Murugar without blocking any scroll buttons
  $("#stage")?.addEventListener("click", (e) => {
    if (e.target.closest("#scroll, button, a")) return;
    if (murugarEngine.hitTest(e.clientX, e.clientY)) {
      murugarEngine.triggerJoy(true);
    }
  });
  $("#stage")?.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const hit = !e.target.closest("#scroll, button, a") && murugarEngine.hitTest(e.clientX, e.clientY);
    document.body.style.cursor = hit ? "pointer" : "";
  }, { passive: true });

  /* ─────────────── MAIN 60FPS ANIMATION LOOP ─────────────── */
  function frame(now) {
    parallax.cx = lerp(parallax.cx, parallax.tx, 0.08);
    parallax.cy = lerp(parallax.cy, parallax.ty, 0.08);
    document.documentElement.style.setProperty("--px", parallax.cx.toFixed(2) + "px");
    document.documentElement.style.setProperty("--py", parallax.cy.toFixed(2) + "px");

    renderWorldFx(now);
    murugarEngine.render(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ─────────────── CONTROLS ─────────────── */
  $("#skip")?.addEventListener("click", finish);
  $("#replay")?.addEventListener("click", replay);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (body.classList.contains("peeking")) {
        body.classList.remove("peeking");
        updatePeekBtn();
      } else {
        finish();
      }
    }
    if (e.key === "ArrowRight" && !timelineDone) finish();
    if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey) replay();
  });

  /* ─────────────── START REVEAL ─────────────── */
  run();
})();
