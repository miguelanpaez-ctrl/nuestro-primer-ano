/* ==========================================================================
   UNA STORIA D'AMORE — LÓGICA INTERACTIVA
   Zero dependencias externas · Mobile-first · Accesible
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.ANIVERSARIO_CONFIG;
  if (!CFG) {
    console.error("Falta js/config.js (window.ANIVERSARIO_CONFIG).");
    return;
  }

  const TOTAL_STAGES = 6; // 0..5
  const STAR_COORDS = [
    { x: 50, y: 86 },
    { x: 26, y: 67 },
    { x: 15, y: 42 },
    { x: 28, y: 22 },
    { x: 50, y: 34 },
    { x: 72, y: 22 },
    { x: 85, y: 42 },
    { x: 74, y: 67 }
  ];

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // MOTOR DE AUDIO SUAVE (Cajita de música Web Audio API, silenciado al inicio)
  // =========================================================================
  class MusicBoxAudio {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.loopId = null;
      this.step = 0;
      // Progresión romántica original estilo cajita de música en Re mayor / Si menor / Sol maj7 / La add9
      this.sequence = [
        [293.66, 587.33], [369.99], [440.0], [554.37],
        [493.88], [440.0], [369.99], [440.0],
        [246.94, 493.88], [293.66], [369.99], [440.0],
        [369.99], [329.63], [293.66], [329.63],
        [196.0, 392.0], [246.94], [293.66], [369.99],
        [493.88], [392.0], [293.66], [369.99],
        [220.0, 440.0], [277.18], [329.63], [493.88],
        [440.0], [329.63], [277.18], [329.63]
      ];
      // Escala ascendente cálida para las 8 estrellas
      this.chimeScale = [587.33, 659.25, 739.99, 783.99, 880.0, 987.77, 1108.73, 1174.66];
    }

    ensureContext() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return false;
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    playBell(freq, duration = 2.0, volume = 0.032) {
      if (!this.enabled || !this.ensureContext()) return;
      try {
        const now = this.ctx.currentTime;
        // Fundamental cálida + armónico sutil tipo celesta/piano suave
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const gain2 = this.ctx.createGain();

        osc1.type = "sine";
        osc1.frequency.setValueAtTime(freq, now);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.linearRampToValueAtTime(volume * 0.2, now + 0.02);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

        osc1.connect(gain);
        osc2.connect(gain2);
        gain2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + duration + 0.05);
        osc2.stop(now + duration + 0.05);
      } catch (e) {
        // Silencio seguro si el navegador bloquea la reproducción
      }
    }

    startLoop() {
      if (!this.enabled || this.loopId || !this.ensureContext()) return;
      const tick = () => {
        if (!this.enabled || document.hidden) return;
        const notes = this.sequence[this.step % this.sequence.length];
        notes.forEach((f, idx) => {
          this.playBell(f, idx === 0 && notes.length > 1 ? 2.8 : 1.9, notes.length > 1 ? 0.024 : 0.028);
        });
        this.step += 1;
      };
      tick();
      this.loopId = window.setInterval(tick, 680);
    }

    stopLoop() {
      if (this.loopId) {
        clearInterval(this.loopId);
        this.loopId = null;
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.startLoop();
      } else {
        this.stopLoop();
      }
      return this.enabled;
    }

    playChime(index) {
      if (!this.enabled) return;
      const safe = Math.max(0, Math.min(this.chimeScale.length - 1, index));
      this.playBell(this.chimeScale[safe], 1.5, 0.04);
    }

    playCelebration() {
      if (!this.enabled) return;
      [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
        window.setTimeout(() => this.playBell(freq, 2.1, 0.036), i * 115);
      });
    }
  }

  // =========================================================================
  // LIENZO AMBIENTAL (Brasas doradas cálidas + destellos festivos)
  // =========================================================================
  class EmbersCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.embers = [];
      this.sparkles = [];
      this.w = 0;
      this.h = 0;
      this.rafId = null;
      if (!this.ctx) return;

      this.resize();
      this.seedEmbers();
      window.addEventListener("resize", () => this.resize(), { passive: true });
      this.animate();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    seedEmbers() {
      const count = prefersReducedMotion ? 16 : 36;
      this.embers = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.1 - Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        tone: Math.random() > 0.36 ? "gold" : "rose"
      }));
    }

    burstCelebration(count = 42) {
      if (prefersReducedMotion || !this.ctx) return;
      const cx = this.w * 0.5;
      const cy = this.h * 0.42;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 1.6 + Math.random() * 4.2;
        this.sparkles.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 3 + Math.random() * 4.5,
          life: 1,
          decay: 0.008 + Math.random() * 0.01,
          color: Math.random() > 0.42 ? "#f5d8a8" : "#e892a2",
          shape: Math.random() > 0.55 ? "heart" : "dot"
        });
      }
    }

    drawHeart(x, y, size, color, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      const s = size * 0.85;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.55);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.4, -s * 0.55, -s * 1.35, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.55, -s * 1.35, s * 1.15, -s * 0.4, 0, s * 0.55);
      ctx.fill();
      ctx.restore();
    }

    animate() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      for (const e of this.embers) {
        if (!prefersReducedMotion) {
          e.x += e.vx;
          e.y += e.vy;
          e.phase += 0.022;
          if (e.y < -12) e.y = this.h + 12;
          if (e.x < -12) e.x = this.w + 12;
          if (e.x > this.w + 12) e.x = -12;
        }
        const alpha = 0.24 + 0.52 * (0.5 + 0.5 * Math.sin(e.phase));
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.tone === "gold"
          ? `rgba(238, 196, 132, ${alpha})`
          : `rgba(234, 146, 162, ${alpha * 0.85})`;
        ctx.fill();
      }

      for (let i = this.sparkles.length - 1; i >= 0; i -= 1) {
        const s = this.sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.055; // gravedad suave
        s.vx *= 0.99;
        s.life -= s.decay;
        if (s.life <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        if (s.shape === "heart") {
          this.drawHeart(s.x, s.y, s.size, s.color, s.life);
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReducedMotion || this.sparkles.length > 0) {
        this.rafId = window.requestAnimationFrame(() => this.animate());
      }
    }
  }

  // =========================================================================
  // ESTADO GLOBAL
  // =========================================================================
  const state = {
    currentStage: 0,
    unlockedStage: 0,
    envelopeOpened: false,
    revealedParagraphs: 1,
    litStarsCount: 0,
    starMemoryByIdx: {},
    flippedChapters: new Set(),
    capsuleCelebrated: false,
    sealedWish: "",
    finaleUnlocked: false,
    invitationPopulated: false,
    roseLoaded: false,
    scratchRevealed: false,
    scratchInitialized: false,
    lastMessageText: "",
    timerId: null,
    lockTimerId: null
  };

  const audio = new MusicBoxAudio();
  const embers = new EmbersCanvas(document.getElementById("embers-canvas"));

  // =========================================================================
  // REFERENCIAS DOM
  // =========================================================================
  const chapterDots = Array.from(document.querySelectorAll(".chapter-dot"));
  const audioToggle = document.getElementById("audio-toggle");
  const audioLabel = document.getElementById("audio-label");
  const toastEl = document.getElementById("toast");

  // Etapa 0
  const envelopeScene = document.getElementById("envelope-scene");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const timerGrid = document.getElementById("timer-grid");
  const timerLabel = document.getElementById("timer-label");
  const timerYearsWrap = document.getElementById("timer-years-wrap");
  const timerYears = document.getElementById("timer-years");
  const timerYearsName = document.getElementById("timer-years-name");
  const timerDays = document.getElementById("timer-days");
  const timerDaysName = document.getElementById("timer-days-name");
  const timerHours = document.getElementById("timer-hours");
  const timerMins = document.getElementById("timer-mins");
  const timerSecs = document.getElementById("timer-secs");
  const timerSubnote = document.getElementById("timer-subnote");

  // Etapa 1
  const letterBody = document.getElementById("letter-body");
  const letterProgressDots = document.getElementById("letter-progress-dots");
  const letterSignature = document.getElementById("letter-signature");
  const letterNextBtn = document.getElementById("letter-next-btn");
  const toConstellationBtn = document.getElementById("to-constellation-btn");

  // Etapa 2
  const constellationBox = document.getElementById("constellation-box");
  const starCounter = document.getElementById("star-counter");
  const starMemoryCard = document.getElementById("star-memory-card");
  const heartOutline = document.getElementById("heart-outline");
  const toCapsuleBtn = document.getElementById("to-capsule-btn");

  // Etapa 3 (Nuestra Cápsula del Primer Año)
  const capsuleStats = document.getElementById("capsule-stats");
  const capsuleProgressPill = document.getElementById("capsule-progress-pill");
  const capsuleGrid = document.getElementById("capsule-grid");
  const wishCompose = document.getElementById("wish-compose");
  const wishInput = document.getElementById("wish-input");
  const wishSealBtn = document.getElementById("wish-seal-btn");
  const wishSealedView = document.getElementById("wish-sealed-view");
  const wishSealedText = document.getElementById("wish-sealed-text");
  const wishEditBtn = document.getElementById("wish-edit-btn");
  const toRoseBtn = document.getElementById("to-rose-btn");

  // Etapa 4
  const roseIframe = document.getElementById("rose-iframe");
  const roseLoading = document.getElementById("rose-loading");
  const roseStandaloneLink = document.getElementById("rose-standalone-link");
  const toFinaleBtn = document.getElementById("to-finale-btn");

  // Etapa 5 (Bloqueo minimalista + Raspadito Dorado)
  const stage5 = document.getElementById("stage-5");
  const finaleCourseBadge = document.getElementById("finale-course-badge");
  const finaleTitle = document.getElementById("finale-title");
  const finaleSubtitle = document.getElementById("finale-subtitle");
  const finaleLockCard = document.getElementById("finale-lock-card");
  const lockBackBtn = document.getElementById("lock-back-btn");
  const unlockToggleBtn = document.getElementById("unlock-toggle-btn");
  const unlockForm = document.getElementById("unlock-form");
  const unlockCodeInput = document.getElementById("unlock-code-input");
  const unlockError = document.getElementById("unlock-error");
  const finaleUnlockedWrap = document.getElementById("finale-unlocked-wrap");
  const scratchCanvas = document.getElementById("scratch-canvas");
  const scratchMeter = document.getElementById("scratch-meter");
  const scratchPercentLabel = document.getElementById("scratch-percent-label");
  const scratchBarFill = document.getElementById("scratch-bar-fill");
  const revealAccessibleBtn = document.getElementById("reveal-accessible-btn");
  const finalActionsPanel = document.getElementById("final-actions-panel");
  const chosenSummaryBox = document.getElementById("chosen-summary-box");
  const calendarBtn = document.getElementById("calendar-btn");
  const whatsappLink = document.getElementById("whatsapp-link");
  const copyMsgBtn = document.getElementById("copy-msg-btn");
  const replayScratchBtn = document.getElementById("replay-scratch-btn");

  const WISH_STORAGE_KEY = "storia_wish_v1";
  const UNLOCK_STORAGE_KEY = "storia_finale_unlocked_v1";

  // =========================================================================
  // UTILIDADES
  // =========================================================================
  let toastTimeout = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2200);
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function parseDateSafe(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? new Date("2025-12-20T00:00:00-05:00") : d;
  }

  function formatICSDateUTC(date) {
    const y = date.getUTCFullYear();
    const m = pad2(date.getUTCMonth() + 1);
    const d = pad2(date.getUTCDate());
    const hh = pad2(date.getUTCHours());
    const mm = pad2(date.getUTCMinutes());
    const ss = pad2(date.getUTCSeconds());
    return `${y}${m}${d}T${hh}${mm}${ss}Z`;
  }

  function escapeICSText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  // =========================================================================
  // NAVEGACIÓN ENTRE ETAPAS
  // =========================================================================
  function updateChapterDots() {
    chapterDots.forEach((dot) => {
      const stage = Number(dot.dataset.stage);
      dot.classList.toggle("active", stage === state.currentStage);
      dot.classList.toggle("unlocked", stage <= state.unlockedStage);
      dot.disabled = stage > state.unlockedStage;
      dot.setAttribute("aria-current", stage === state.currentStage ? "step" : "false");
    });
  }

  function goToStage(stageIndex) {
    const clamped = Math.max(0, Math.min(TOTAL_STAGES - 1, stageIndex));
    state.currentStage = clamped;
    state.unlockedStage = Math.max(state.unlockedStage, clamped);

    for (let i = 0; i < TOTAL_STAGES; i += 1) {
      const el = document.getElementById(`stage-${i}`);
      if (el) el.classList.toggle("active", i === clamped);
    }

    updateChapterDots();

    if (clamped === 4) {
      mountRoseIfNeeded();
    } else if (clamped === 5) {
      syncFinaleLockUI(false);
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  // =========================================================================
  // POBLAR TEXTOS DESDE CONFIG
  // =========================================================================
  function populateContent() {
    document.title = `${CFG.tituloSitio} (20·12·2025 — 20·12·2026)`;

    // Etapa 0
    document.getElementById("cover-kicker").textContent = CFG.sobre.pretitulo;
    document.getElementById("cover-title").textContent = CFG.sobre.titulo;
    document.getElementById("cover-subtitle").textContent = CFG.sobre.subtitulo;
    document.getElementById("envelope-preview-title").textContent = CFG.sobre.previewTitulo;
    document.getElementById("envelope-preview-sub").textContent = CFG.sobre.previewSubtitulo;
    document.getElementById("cover-hint").textContent = CFG.sobre.indicacion;
    document.getElementById("cover-date-tag").textContent = CFG.capituloBadge;

    // Etapa 1
    document.getElementById("letter-course-badge").textContent = CFG.carta.etiquetaCurso;
    document.getElementById("letter-date").textContent = CFG.carta.fechaLinea;
    document.getElementById("letter-salutation").textContent = CFG.carta.saludo;
    document.getElementById("letter-signature").textContent = CFG.carta.firma;
    letterNextBtn.textContent = CFG.carta.botonSeguir;
    toConstellationBtn.textContent = CFG.carta.botonFinal;

    letterBody.textContent = "";
    letterProgressDots.textContent = "";
    CFG.carta.parrafos.forEach((texto, idx) => {
      const p = document.createElement("p");
      p.className = "letter-paragraph" + (idx === 0 ? " revealed" : "");
      p.textContent = texto;
      letterBody.appendChild(p);

      const dot = document.createElement("span");
      dot.className = "letter-progress-dot" + (idx === 0 ? " done" : "");
      letterProgressDots.appendChild(dot);
    });

    // Etapa 2
    document.getElementById("constellation-course-badge").textContent = CFG.constelacion.etiquetaCurso;
    document.getElementById("constellation-title").textContent = CFG.constelacion.titulo;
    document.getElementById("constellation-subtitle").textContent = CFG.constelacion.subtitulo;
    starMemoryCard.textContent = CFG.constelacion.mensajeInicial;
    toCapsuleBtn.textContent = CFG.constelacion.botonSiguiente;

    // Etapa 3 (Nuestra Cápsula del Primer Año)
    document.getElementById("capsule-course-badge").textContent = CFG.capsula.etiquetaCurso;
    document.getElementById("capsule-title").textContent = CFG.capsula.titulo;
    document.getElementById("capsule-subtitle").textContent = CFG.capsula.subtitulo;
    document.getElementById("wish-title").textContent = CFG.capsula.deseoTitulo;
    document.getElementById("wish-subtitle").textContent = CFG.capsula.deseoSubtitulo;
    wishInput.placeholder = CFG.capsula.deseoPlaceholder;
    wishSealBtn.textContent = CFG.capsula.botonSellar;
    wishEditBtn.textContent = CFG.capsula.botonEditarDeseo;
    toRoseBtn.textContent = CFG.capsula.botonSiguiente;

    // Etapa 4
    const florCfg = CFG.girasol || CFG.rosa;
    document.getElementById("rose-course-badge").textContent = florCfg.etiquetaCurso;
    document.getElementById("rose-title").textContent = florCfg.titulo;
    document.getElementById("rose-subtitle").textContent = florCfg.subtitulo;
    document.getElementById("rose-loading-text").textContent = florCfg.notaCarga;
    toFinaleBtn.textContent = florCfg.botonContinuar;
    roseStandaloneLink.textContent = florCfg.botonPantallaCompleta;
    roseStandaloneLink.href = florCfg.urlStandalone;

    // Etapa 5 (Solo textos neutros mientras esté bloqueada; cabecera e invitación se llenan al desbloquear)
    const lockCfg = CFG.accesoSorpresa;
    document.getElementById("lock-title").textContent = lockCfg.tituloBloqueado;
    document.getElementById("lock-subtitle").textContent = lockCfg.subtituloBloqueado;
    lockBackBtn.textContent = lockCfg.botonVolver;
    unlockToggleBtn.textContent = lockCfg.botonMostrarClave;
    unlockCodeInput.placeholder = lockCfg.placeholderClave;
    document.getElementById("unlock-code-btn").textContent = lockCfg.botonDesbloquear;
    unlockError.textContent = lockCfg.errorClave;

    // Asegurar cabecera y tarjeta oficial vacías mientras esté bloqueada
    finaleCourseBadge.textContent = "";
    finaleTitle.textContent = "";
    finaleSubtitle.textContent = "";
    document.getElementById("invitation-seal-tag").textContent = "";
    document.getElementById("invitation-restaurant").textContent = "";
    document.getElementById("invitation-subtitle").textContent = "";
    document.getElementById("inv-label-date").textContent = CFG.final.etiquetaFecha;
    document.getElementById("inv-value-date").textContent = "";
    document.getElementById("inv-label-time").textContent = CFG.final.etiquetaHora;
    document.getElementById("inv-value-time").textContent = "";
    document.getElementById("inv-label-place").textContent = CFG.final.etiquetaLugar;
    document.getElementById("inv-value-place").textContent = "";
    document.getElementById("inv-label-dress").textContent = CFG.final.etiquetaDressCode;
    document.getElementById("inv-value-dress").textContent = "";
    document.getElementById("invitation-note").textContent = "";

    revealAccessibleBtn.textContent = CFG.final.botonRevelarAccesible;
    calendarBtn.textContent = CFG.final.botonCalendario;
    whatsappLink.textContent = CFG.final.botonWhatsApp;
    copyMsgBtn.textContent = CFG.final.botonCopiar;
    replayScratchBtn.textContent = CFG.final.botonRepetirRaspadito;
  }

  // Llena los datos reales de la invitación EXCLUSIVAMENTE cuando ya está desbloqueada
  function populateInvitationCard() {
    if (state.invitationPopulated) return;
    state.invitationPopulated = true;

    finaleCourseBadge.textContent = CFG.final.etiquetaCurso;
    finaleTitle.textContent = CFG.final.titulo;
    document.getElementById("invitation-seal-tag").textContent = CFG.final.selloInvitacion;
    document.getElementById("inv-value-date").textContent = CFG.cita.fechaTexto;
    document.getElementById("inv-value-time").textContent = CFG.cita.horaTexto;
    document.getElementById("inv-value-dress").textContent = CFG.cita.dressCode;
    document.getElementById("invitation-note").textContent = CFG.final.notaFinal;

    const restTitle = document.getElementById("invitation-restaurant");
    const restSub = document.getElementById("invitation-subtitle");
    const placeVal = document.getElementById("inv-value-place");

    if (CFG.revelarRestaurante) {
      restTitle.textContent = CFG.cita.restaurante;
      restTitle.classList.remove("is-secret");
      restSub.textContent = CFG.cita.subtituloRestaurante;
      placeVal.textContent = `${CFG.cita.restaurante} — ¡Reserva sorpresa!`;
    } else {
      restTitle.textContent = CFG.final.tituloSecreto;
      restTitle.classList.add("is-secret");
      const cleanHint = String(CFG.cita.pistaSecreta || "")
        .replace(/^Ubicaci[oó]n secreta\s*[·—-]\s*/i, "")
        .trim();
      restSub.textContent = cleanHint
        ? cleanHint.charAt(0).toUpperCase() + cleanHint.slice(1)
        : "Una tarde especial te espera 🇮🇹";
      placeVal.textContent = CFG.cita.pistaSecreta;
    }
  }

  // =========================================================================
  // ETAPA 0: TEMPORIZADOR EXACTO EN VIVO
  // =========================================================================
  function getAnniversaryDate(startDate, yearsToAdd) {
    const d = new Date(startDate.getTime());
    d.setFullYear(d.getFullYear() + yearsToAdd);
    return d;
  }

  function updateElapsedTimer() {
    const start = parseDateSafe(CFG.fechaInicio);
    const now = new Date();
    const msPerSec = 1000;
    const msPerMin = 60 * msPerSec;
    const msPerHour = 60 * msPerMin;
    const msPerDay = 24 * msPerHour;

    // Caso 1: Aún no llega la fecha de inicio (manejo seguro sin negativos)
    if (now < start) {
      const diff = start.getTime() - now.getTime();
      const days = Math.floor(diff / msPerDay);
      const hours = Math.floor((diff % msPerDay) / msPerHour);
      const mins = Math.floor((diff % msPerHour) / msPerMin);
      const secs = Math.floor((diff % msPerMin) / msPerSec);

      timerGrid.classList.remove("has-years");
      timerYearsWrap.classList.add("hidden");
      timerLabel.textContent = CFG.sobre.contadorEtiquetaFalta;
      timerDays.textContent = String(days);
      timerDaysName.textContent = days === 1 ? "día" : "días";
      timerHours.textContent = pad2(hours);
      timerMins.textContent = pad2(mins);
      timerSecs.textContent = pad2(secs);
      timerSubnote.textContent = "Todo está por comenzar ✨";
      return;
    }

    // Calcular años calendario completos con precisión
    let fullYears = 0;
    while (getAnniversaryDate(start, fullYears + 1) <= now) {
      fullYears += 1;
    }

    const lastAnniv = getAnniversaryDate(start, fullYears);
    const elapsedSinceAnniv = Math.max(0, now.getTime() - lastAnniv.getTime());
    const days = Math.floor(elapsedSinceAnniv / msPerDay);
    const hours = Math.floor((elapsedSinceAnniv % msPerDay) / msPerHour);
    const mins = Math.floor((elapsedSinceAnniv % msPerHour) / msPerMin);
    const secs = Math.floor((elapsedSinceAnniv % msPerMin) / msPerSec);

    if (fullYears >= 1) {
      timerGrid.classList.add("has-years");
      timerYearsWrap.classList.remove("hidden");
      timerYears.textContent = String(fullYears);
      timerYearsName.textContent = fullYears === 1 ? "año" : "años";
      timerLabel.textContent = CFG.sobre.contadorEtiquetaDespues;
      timerSubnote.textContent =
        fullYears === 1 && days === 0
          ? "¡Feliz primer aniversario, mi niña! 🥂🤎"
          : "Y sumando cada segundo contigo 🤎";
    } else {
      timerGrid.classList.remove("has-years");
      timerYearsWrap.classList.add("hidden");
      timerLabel.textContent = CFG.sobre.contadorEtiquetaAntes;

      const firstAnniv = getAnniversaryDate(start, 1);
      const remaining = Math.max(0, firstAnniv.getTime() - now.getTime());
      const rDays = Math.floor(remaining / msPerDay);
      const rHours = Math.floor((remaining % msPerDay) / msPerHour);
      const rMins = Math.floor((remaining % msPerHour) / msPerMin);
      if (rDays > 0) {
        timerSubnote.textContent = `Falta${rDays === 1 ? "" : "n"} ${rDays} día${rDays === 1 ? "" : "s"} y ${rHours} h para nuestro primer año ✨`;
      } else {
        timerSubnote.textContent = `Faltan ${rHours} h y ${rMins} min para cumplir 365 días ✨`;
      }
    }

    timerDays.textContent = String(days);
    timerDaysName.textContent = days === 1 ? "día" : "días";
    timerHours.textContent = pad2(hours);
    timerMins.textContent = pad2(mins);
    timerSecs.textContent = pad2(secs);
  }

  function startTimer() {
    updateElapsedTimer();
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = window.setInterval(updateElapsedTimer, 1000);
  }

  // ---- Abrir el sobre ----
  function openEnvelope() {
    if (state.envelopeOpened) {
      goToStage(1);
      return;
    }
    state.envelopeOpened = true;
    envelopeScene.classList.add("opening");
    audio.playChime(2);

    const delay = prefersReducedMotion ? 120 : 960;
    window.setTimeout(() => {
      goToStage(1);
    }, delay);
  }

  // =========================================================================
  // ETAPA 1: CARTA PROGRESIVA
  // =========================================================================
  function revealNextParagraph() {
    const paragraphs = Array.from(letterBody.querySelectorAll(".letter-paragraph"));
    const dots = Array.from(letterProgressDots.querySelectorAll(".letter-progress-dot"));

    if (state.revealedParagraphs < paragraphs.length) {
      paragraphs[state.revealedParagraphs].classList.add("revealed");
      if (dots[state.revealedParagraphs]) dots[state.revealedParagraphs].classList.add("done");
      state.revealedParagraphs += 1;
      audio.playChime(Math.min(state.revealedParagraphs, 7));
    }

    if (state.revealedParagraphs >= paragraphs.length) {
      letterSignature.classList.add("revealed");
      letterNextBtn.classList.add("hidden");
      toConstellationBtn.classList.remove("hidden");
    }
  }

  // =========================================================================
  // ETAPA 2: CONSTELACIÓN DE 8 ESTRELLAS
  // =========================================================================
  function spawnStarSparks(xPct, yPct) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < 7; i += 1) {
      const spark = document.createElement("span");
      spark.className = "star-spark";
      const angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.35;
      const dist = 16 + Math.random() * 16;
      spark.style.left = `${xPct}%`;
      spark.style.top = `${yPct}%`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      constellationBox.appendChild(spark);
      window.setTimeout(() => spark.remove(), 700);
    }
  }

  function showStarMemory(orderNum, item) {
    starMemoryCard.classList.remove("empty");
    starMemoryCard.textContent = "";

    const title = document.createElement("div");
    title.className = "star-memory-title";
    title.textContent = `✦ ${orderNum}/8 · ${item.titulo}`;

    const text = document.createElement("div");
    text.className = "star-memory-text";
    text.textContent = item.texto;

    starMemoryCard.appendChild(title);
    starMemoryCard.appendChild(text);
  }

  function handleStarTap(idx, btn, coord) {
    constellationBox.querySelectorAll(".star-node.selected").forEach((el) => el.classList.remove("selected"));
    btn.classList.add("selected");

    if (state.starMemoryByIdx[idx]) {
      const saved = state.starMemoryByIdx[idx];
      showStarMemory(saved.order, saved.item);
      audio.playChime(saved.order - 1);
      return;
    }

    const orderIdx = state.litStarsCount;
    const orderNum = orderIdx + 1;
    const item = CFG.constelacion.frases[orderIdx] || { titulo: "Recuerdo", texto: "Te amo, mi niña." };

    state.litStarsCount = orderNum;
    state.starMemoryByIdx[idx] = { order: orderNum, item };

    btn.classList.add("lit");
    spawnStarSparks(coord.x, coord.y);
    audio.playChime(orderIdx);
    showStarMemory(orderNum, item);
    starCounter.textContent = `✨ ${orderNum} / 8 estrellas`;

    // Conectar segmentos adyacentes en el corazón
    const prevIdx = (idx + 7) % 8;
    const nextIdx = (idx + 1) % 8;
    if (state.starMemoryByIdx[prevIdx]) {
      const segPrev = constellationBox.querySelector(`.constellation-line[data-seg="${prevIdx}"]`);
      if (segPrev) segPrev.classList.add("drawn");
    }
    if (state.starMemoryByIdx[nextIdx]) {
      const segCurr = constellationBox.querySelector(`.constellation-line[data-seg="${idx}"]`);
      if (segCurr) segCurr.classList.add("drawn");
    }

    if (orderNum === 8) {
      heartOutline.classList.add("complete");
      constellationBox.classList.add("complete");
      starCounter.textContent = "💖 ¡8 / 8! Corazón completo";
      toCapsuleBtn.classList.remove("hidden");
      embers.burstCelebration(34);
      audio.playCelebration();
    }
  }

  function buildConstellation() {
    STAR_COORDS.forEach((coord, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "star-node";
      btn.style.left = `${coord.x}%`;
      btn.style.top = `${coord.y}%`;
      btn.dataset.starIdx = String(idx);
      btn.setAttribute("aria-label", `Estrella ${idx + 1} de 8`);

      const core = document.createElement("span");
      core.className = "star-core";
      btn.appendChild(core);

      btn.addEventListener("click", () => handleStarTap(idx, btn, coord));
      constellationBox.appendChild(btn);
    });
  }

  // =========================================================================
  // ETAPA 3: NUESTRA CÁPSULA DEL PRIMER AÑO (4 Tarjetas 3D + Deseo sellado)
  // =========================================================================
  function loadSavedWish() {
    try {
      const saved = window.localStorage.getItem(WISH_STORAGE_KEY);
      return saved ? saved.trim() : "";
    } catch (e) {
      return "";
    }
  }

  function persistWish(text) {
    try {
      if (text) {
        window.localStorage.setItem(WISH_STORAGE_KEY, text);
      } else {
        window.localStorage.removeItem(WISH_STORAGE_KEY);
      }
    } catch (e) {
      // Ignorar si localStorage no está disponible
    }
  }

  function syncWishUI() {
    if (state.sealedWish) {
      wishSealedText.textContent = `“${state.sealedWish}”`;
      wishCompose.classList.add("hidden");
      wishSealedView.classList.remove("hidden");
    } else {
      wishCompose.classList.remove("hidden");
      wishSealedView.classList.add("hidden");
    }
    if (isFinaleUnlocked()) {
      refreshFinalSummary();
    }
  }

  function updateCapsuleProgress() {
    const total = CFG.capsula.capitulos.length;
    const count = state.flippedChapters.size;
    if (count >= total) {
      capsuleProgressPill.textContent = `💖 ¡${count} / ${total}! Primer año completo`;
      if (!state.capsuleCelebrated) {
        state.capsuleCelebrated = true;
        embers.burstCelebration(28);
        audio.playCelebration();
      }
    } else {
      capsuleProgressPill.textContent = `✨ ${count} / ${total} capítulos descubiertos`;
    }
  }

  function buildCapsule() {
    capsuleStats.textContent = "";
    CFG.capsula.cifras.forEach((stat) => {
      const box = document.createElement("div");
      box.className = "capsule-stat";

      const val = document.createElement("span");
      val.className = "capsule-stat-value";
      val.textContent = stat.valor;

      const lbl = document.createElement("span");
      lbl.className = "capsule-stat-label";
      lbl.textContent = stat.etiqueta;

      box.appendChild(val);
      box.appendChild(lbl);
      capsuleStats.appendChild(box);
    });

    capsuleGrid.textContent = "";
    CFG.capsula.capitulos.forEach((cap, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "capsule-card";
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `${cap.etiqueta}: ${cap.titulo}. Toca para girar.`);

      const inner = document.createElement("div");
      inner.className = "capsule-card-inner";

      // Cara frontal
      const front = document.createElement("div");
      front.className = "capsule-face capsule-front";

      const icon = document.createElement("span");
      icon.className = "capsule-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = cap.icono;

      const label = document.createElement("span");
      label.className = "capsule-label";
      label.textContent = cap.etiqueta;

      const title = document.createElement("span");
      title.className = "capsule-card-title";
      title.textContent = cap.titulo;

      const tap = document.createElement("span");
      tap.className = "capsule-tap-note";
      tap.textContent = "Toca para abrir ↻";

      front.appendChild(icon);
      front.appendChild(label);
      front.appendChild(title);
      front.appendChild(tap);

      // Cara trasera
      const back = document.createElement("div");
      back.className = "capsule-face capsule-back";

      const backTitle = document.createElement("span");
      backTitle.className = "capsule-back-title";
      backTitle.textContent = cap.titulo;

      const backText = document.createElement("p");
      backText.className = "capsule-back-text";
      backText.textContent = cap.mensaje;

      back.appendChild(backTitle);
      back.appendChild(backText);

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);

      card.addEventListener("click", () => {
        const isFlipped = card.classList.toggle("flipped");
        card.setAttribute("aria-pressed", String(isFlipped));
        if (isFlipped) {
          state.flippedChapters.add(idx);
          audio.playChime(Math.min(idx * 2, 7));
          updateCapsuleProgress();
        }
      });

      capsuleGrid.appendChild(card);
    });

    state.sealedWish = loadSavedWish();
    wishInput.value = state.sealedWish;
    syncWishUI();
    updateCapsuleProgress();
  }

  function handleSealWish() {
    const text = (wishInput.value || "").trim();
    if (!text) {
      wishInput.focus();
      showToast("Escribe primero tu deseo para el Año Dos 🤎");
      return;
    }
    state.sealedWish = text;
    persistWish(text);
    syncWishUI();
    audio.playChime(5);
    embers.burstCelebration(20);
    showToast("¡Deseo sellado con cera para el Año Dos! 🤎");
  }

  function handleEditWish() {
    wishInput.value = state.sealedWish;
    wishCompose.classList.remove("hidden");
    wishSealedView.classList.add("hidden");
    wishInput.focus();
  }

  // =========================================================================
  // CONTROL DE ACCESO ANTI-SPOILER (ETAPA 5: Bloqueo 3:50 PM + Clave manual)
  // =========================================================================
  function getNormalizedCode() {
    return String((CFG.accesoSorpresa && CFG.accesoSorpresa.codigoDesbloqueo) || "")
      .trim()
      .toLowerCase();
  }

  function isUnlockTimeReached() {
    const target = parseDateSafe(CFG.accesoSorpresa.fechaDesbloqueoISO).getTime();
    return Date.now() >= target;
  }

  function readStoredUnlockCode() {
    try {
      return String(window.localStorage.getItem(UNLOCK_STORAGE_KEY) || "")
        .trim()
        .toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function saveStoredUnlockCode(code) {
    try {
      window.localStorage.setItem(UNLOCK_STORAGE_KEY, code);
    } catch (e) {
      // Ignorar si localStorage no está disponible
    }
  }

  function checkUrlMagicUnlock() {
    const expected = getNormalizedCode();
    if (!expected) return false;

    const candidates = [];
    try {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.has("abrir")) candidates.push(searchParams.get("abrir"));
      if (searchParams.has("clave")) candidates.push(searchParams.get("clave"));

      const hash = window.location.hash || "";
      const qIdx = hash.indexOf("?");
      if (qIdx !== -1) {
        const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
        if (hashParams.has("abrir")) candidates.push(hashParams.get("abrir"));
        if (hashParams.has("clave")) candidates.push(hashParams.get("clave"));
      }
    } catch (e) {
      // Ignorar URLs malformadas
    }

    const matched = candidates.some(
      (val) => String(val || "").trim().toLowerCase() === expected
    );
    if (matched) {
      state.finaleUnlocked = true;
      saveStoredUnlockCode(expected);
      return true;
    }
    return false;
  }

  function isFinaleUnlocked() {
    if (!CFG.accesoSorpresa || !CFG.accesoSorpresa.activarBloqueo) return true;
    if (state.finaleUnlocked) return true;
    if (isUnlockTimeReached()) return true;
    const expected = getNormalizedCode();
    if (expected && readStoredUnlockCode() === expected) {
      state.finaleUnlocked = true;
      return true;
    }
    return false;
  }

  function syncFinaleLockUI(justUnlocked) {
    const unlocked = isFinaleUnlocked();
    stage5.classList.toggle("is-locked", !unlocked);
    stage5.setAttribute("aria-labelledby", unlocked ? "finale-title" : "lock-title");

    if (unlocked) {
      stopLockTimer();
      populateInvitationCard();
      refreshFinalSummary();
      finaleLockCard.classList.add("hidden");
      finaleUnlockedWrap.classList.remove("hidden");
      finaleSubtitle.textContent = state.scratchRevealed
        ? CFG.final.subtituloDespues
        : CFG.final.subtituloAntes;

      if (state.currentStage === 5 && !state.scratchRevealed) {
        window.requestAnimationFrame(() => initScratchCard(false));
      }
      if (justUnlocked) {
        embers.burstCelebration(38);
        audio.playCelebration();
        showToast("¡Sorpresa desbloqueada! Raspa el dorado ✨");
      }
    } else {
      finaleUnlockedWrap.classList.add("hidden");
      finaleLockCard.classList.remove("hidden");
      startLockTimer();
    }
  }

  function unlockFinale(justUnlocked) {
    state.finaleUnlocked = true;
    syncFinaleLockUI(justUnlocked);
  }

  function checkAutoUnlock() {
    if (isFinaleUnlocked()) {
      syncFinaleLockUI(state.currentStage === 5);
    }
  }

  function startLockTimer() {
    if (state.lockTimerId) return;
    state.lockTimerId = window.setInterval(checkAutoUnlock, 1000);
  }

  function stopLockTimer() {
    if (state.lockTimerId) {
      clearInterval(state.lockTimerId);
      state.lockTimerId = null;
    }
  }

  function toggleUnlockForm() {
    const isHidden = unlockForm.classList.toggle("hidden");
    unlockToggleBtn.setAttribute("aria-expanded", String(!isHidden));
    if (!isHidden) {
      unlockError.classList.add("hidden");
      unlockCodeInput.focus();
    }
  }

  function handleUnlockSubmit(e) {
    e.preventDefault();
    const entered = String(unlockCodeInput.value || "").trim().toLowerCase();
    const expected = getNormalizedCode();

    if (expected && entered === expected) {
      unlockError.classList.add("hidden");
      unlockCodeInput.classList.remove("shake");
      saveStoredUnlockCode(expected);
      unlockFinale(true);
    } else {
      unlockError.classList.remove("hidden");
      unlockCodeInput.classList.remove("shake");
      void unlockCodeInput.offsetWidth; // reiniciar animación shake
      unlockCodeInput.classList.add("shake");
      unlockCodeInput.focus();
    }
  }

  // =========================================================================
  // ETAPA 4: EL GIRASOL (IFRAME + postMessage)
  // =========================================================================
  function mountRoseIfNeeded() {
    if (state.roseLoaded) return;
    state.roseLoaded = true;
    const florCfg = CFG.girasol || CFG.rosa;
    roseLoading.classList.remove("hidden-fade");
    roseIframe.addEventListener(
      "load",
      () => {
        window.setTimeout(() => roseLoading.classList.add("hidden-fade"), 260);
      },
      { once: true }
    );
    roseIframe.src = florCfg.urlEmbed;

    // Respaldo por si el navegador no dispara load rápido
    window.setTimeout(() => {
      roseLoading.classList.add("hidden-fade");
    }, 3200);
  }

  window.addEventListener("message", (event) => {
    try {
      const data = event && event.data;
      if (
        data &&
        typeof data === "object" &&
        (data.type === "storia:rose-continue" || data.type === "storia:flower-continue")
      ) {
        goToStage(5);
      }
    } catch (e) {
      // Ignorar mensajes externos inesperados
    }
  });

  // =========================================================================
  // ETAPA 5: TARJETA RASPADITO DORADO (Canvas high-DPI, touch + pointer)
  // =========================================================================
  let isScratching = false;
  let lastPoint = null;
  let lastCheckTime = 0;
  let lastScratchWidth = 0;

  function drawGoldFoil(ctx, w, h) {
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    // Base metálica oro champán cepillado
    const baseGrad = ctx.createLinearGradient(0, 0, w, h);
    baseGrad.addColorStop(0, "#c8964f");
    baseGrad.addColorStop(0.24, "#f0cfa0");
    baseGrad.addColorStop(0.46, "#d3a15c");
    baseGrad.addColorStop(0.68, "#f7e0b7");
    baseGrad.addColorStop(0.86, "#c6924b");
    baseGrad.addColorStop(1, "#e8c48d");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Brillo diagonal suave
    const sheen = ctx.createLinearGradient(w * 0.1, 0, w * 0.9, h);
    sheen.addColorStop(0, "rgba(255, 250, 240, 0)");
    sheen.addColorStop(0.42, "rgba(255, 250, 240, 0.28)");
    sheen.addColorStop(0.5, "rgba(255, 255, 255, 0.42)");
    sheen.addColorStop(0.58, "rgba(255, 250, 240, 0.18)");
    sheen.addColorStop(1, "rgba(255, 250, 240, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Textura fina horizontal tipo pan de oro cepillado
    for (let y = 0; y < h; y += 2) {
      const alpha = 0.025 + Math.random() * 0.04;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,235,${alpha})` : `rgba(118,74,26,${alpha})`;
      ctx.fillRect(0, y, w, 1);
    }

    // Motas metálicas sutiles
    for (let i = 0; i < 240; i += 1) {
      const sx = Math.random() * w;
      const sy = Math.random() * h;
      const sr = 0.5 + Math.random() * 1.4;
      ctx.fillStyle = Math.random() > 0.45 ? "rgba(255,250,238,0.34)" : "rgba(118,72,24,0.22)";
      ctx.fillRect(sx, sy, sr, sr);
    }

    // Doble marco ornamental grabado
    ctx.strokeStyle = "rgba(88, 48, 18, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 249, 236, 0.55)";
    ctx.strokeRect(19, 19, w - 38, h - 38);
    ctx.setLineDash([]);

    // Estrellitas decorativas en las esquinas
    const stars = [
      [34, 34],
      [w - 34, 34],
      [34, h - 34],
      [w - 34, h - 34]
    ];
    ctx.fillStyle = "rgba(82, 42, 16, 0.55)";
    ctx.font = "14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    stars.forEach(([sx, sy]) => ctx.fillText("✦", sx, sy));

    // Tipografía grabada principal (con maxWidth para respetar siempre el marco interior)
    const maxTextWidth = Math.max(180, w - 68);
    ctx.fillStyle = "rgba(56, 26, 12, 0.84)";
    ctx.font = "700 24px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("Sorpresa de Aniversario", w / 2, h / 2 - 28, maxTextWidth);

    ctx.fillStyle = "rgba(68, 32, 14, 0.72)";
    ctx.font = "italic 600 17px 'Playfair Display', Georgia, serif";
    ctx.fillText(CFG.final.textoFoilPrincipal, w / 2, h / 2 + 12, maxTextWidth);

    // Línea divisora y fecha
    ctx.strokeStyle = "rgba(68, 32, 14, 0.36)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 58, h / 2 + 38);
    ctx.lineTo(w / 2 + 58, h / 2 + 38);
    ctx.stroke();

    ctx.fillStyle = "rgba(68, 32, 14, 0.66)";
    ctx.font = "600 10.5px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(CFG.final.textoFoilSecundario.toUpperCase(), w / 2, h / 2 + 58, maxTextWidth);
  }

  function initScratchCard(forceReset) {
    if (!scratchCanvas) return;
    if (state.scratchInitialized && !forceReset) return;

    const rect = scratchCanvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(360, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    scratchCanvas.width = Math.round(w * dpr);
    scratchCanvas.height = Math.round(h * dpr);

    const ctx = scratchCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGoldFoil(ctx, w, h);

    state.scratchInitialized = true;
    state.scratchRevealed = false;
    lastScratchWidth = w;
    scratchCanvas.classList.remove("revealed");
    scratchMeter.classList.remove("hidden");
    scratchBarFill.style.width = "0%";
    scratchPercentLabel.textContent = "0% raspado";
    finaleSubtitle.textContent = CFG.final.subtituloAntes;
    finalActionsPanel.classList.remove("visible");
  }

  function getCanvasCoords(evt) {
    const rect = scratchCanvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  }

  function scratchBrush(from, to) {
    const ctx = scratchCanvas.getContext("2d");
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 46;
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Toque suave de borde para sensación orgánica
    ctx.beginPath();
    ctx.arc(to.x, to.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function computeScratchRatio() {
    const ctx = scratchCanvas.getContext("2d");
    const width = scratchCanvas.width;
    const height = scratchCanvas.height;
    if (width === 0 || height === 0) return 0;

    try {
      const data = ctx.getImageData(0, 0, width, height).data;
      const step = 16; // muestreo rápido y preciso
      let transparent = 0;
      let total = 0;
      for (let y = 0; y < height; y += step) {
        const row = y * width * 4;
        for (let x = 0; x < width; x += step) {
          const alpha = data[row + x * 4 + 3];
          total += 1;
          if (alpha < 110) transparent += 1;
        }
      }
      return total > 0 ? transparent / total : 0;
    } catch (e) {
      return 0;
    }
  }

  function revealInvitation() {
    if (state.scratchRevealed) return;
    state.scratchRevealed = true;
    isScratching = false;

    scratchCanvas.classList.add("revealed");
    scratchBarFill.style.width = "100%";
    scratchPercentLabel.textContent = "100% raspado";
    window.setTimeout(() => {
      scratchMeter.classList.add("hidden");
    }, 320);

    finaleSubtitle.textContent = CFG.final.subtituloDespues;
    refreshFinalSummary();
    finalActionsPanel.classList.add("visible");
    embers.burstCelebration(54);
    audio.playCelebration();
  }

  function checkScratchProgress(force) {
    if (state.scratchRevealed) return;
    const now = performance.now();
    if (!force && now - lastCheckTime < 90) return;
    lastCheckTime = now;

    const pct = Math.min(100, Math.round(computeScratchRatio() * 100));
    scratchBarFill.style.width = `${pct}%`;
    scratchPercentLabel.textContent = `${pct}% raspado`;
    if (pct >= 50) {
      revealInvitation();
    }
  }

  function bindScratchEvents() {
    scratchCanvas.addEventListener("pointerdown", (evt) => {
      if (state.scratchRevealed) return;
      isScratching = true;
      if (scratchCanvas.setPointerCapture) {
        try {
          scratchCanvas.setPointerCapture(evt.pointerId);
        } catch (e) {
          // Ignorar si no soporta capture
        }
      }
      const pt = getCanvasCoords(evt);
      lastPoint = pt;
      scratchBrush(pt, pt);
      checkScratchProgress(false);
    });

    scratchCanvas.addEventListener("pointermove", (evt) => {
      if (!isScratching || state.scratchRevealed) return;
      const pt = getCanvasCoords(evt);
      if (lastPoint) {
        scratchBrush(lastPoint, pt);
      }
      lastPoint = pt;
      checkScratchProgress(false);
    });

    const endScratch = () => {
      if (!isScratching) return;
      isScratching = false;
      lastPoint = null;
      checkScratchProgress(true);
    };

    scratchCanvas.addEventListener("pointerup", endScratch);
    scratchCanvas.addEventListener("pointercancel", endScratch);
  }

  // =========================================================================
  // RESUMEN, WHATSAPP, COPIAR Y CALENDARIO (.ics)
  // =========================================================================
  function buildWhatsAppMessage() {
    const lugar = CFG.revelarRestaurante
      ? `${CFG.cita.restaurante}`
      : "nuestra cita secreta";

    const intro = `¡Sí a todo, mi amor! 🤎 Ya vi tu sorpresa de primer aniversario y me muero de emoción por nuestra cita en ${lugar} el ${CFG.cita.fechaTexto} a las ${CFG.cita.horaTexto} ✨.`;
    const wishBlock = state.sealedWish
      ? `\n\nMi deseo sellado para nuestro Año Dos:\n“${state.sealedWish}” ✨`
      : "\n\n¡Lista para celebrar nuestro Año Dos juntos! 🥂";

    return `${intro}${wishBlock}\n\n¡Te amo muchísimo!`;
  }

  function buildWhatsAppUrl(text) {
    const cleanPhone = (CFG.whatsappNumero || "").replace(/\D/g, "");
    const encoded = encodeURIComponent(text);
    return cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
  }

  function refreshFinalSummary() {
    if (!isFinaleUnlocked()) return;
    chosenSummaryBox.textContent = "";

    const heading = document.createElement("strong");
    const ul = document.createElement("ul");
    const li = document.createElement("li");

    if (state.sealedWish) {
      heading.textContent = "Tu deseo sellado para el Año Dos";
      li.textContent = `“${state.sealedWish}” ✨`;
    } else {
      heading.textContent = "Nuestro Año Dos";
      li.textContent = "Todos los momentos bonitos que vamos a escribir juntos ✨";
    }

    ul.appendChild(li);
    chosenSummaryBox.appendChild(heading);
    chosenSummaryBox.appendChild(ul);

    const msg = buildWhatsAppMessage();
    state.lastMessageText = msg;
    whatsappLink.href = buildWhatsAppUrl(msg);
  }

  async function copyMessage() {
    const text = state.lastMessageText || buildWhatsAppMessage();
    let ok = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        ok = false;
      }
    }

    if (!ok) {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      helper.remove();
    }

    if (ok) {
      showToast("¡Mensaje copiado! 📋");
      copyMsgBtn.textContent = "¡Copiado al portapapeles! ✨";
      window.setTimeout(() => {
        copyMsgBtn.textContent = CFG.final.botonCopiar;
      }, 2200);
    } else {
      showToast("No se pudo copiar automáticamente");
    }
  }

  function downloadICS() {
    if (!isFinaleUnlocked()) return;
    const start = parseDateSafe(CFG.cita.fechaISOInicio);
    const end = parseDateSafe(CFG.cita.fechaISOFin);
    const now = new Date();

    const summary = CFG.revelarRestaurante
      ? CFG.calendario.tituloRevelado
      : CFG.calendario.tituloSecreto;

    const location = CFG.revelarRestaurante
      ? CFG.cita.restaurante
      : CFG.cita.pistaSecreta;

    const descriptionParts = [
      CFG.calendario.descripcionExtra,
      `${CFG.final.etiquetaDressCode}: ${CFG.cita.dressCode}`
    ];
    if (state.sealedWish) {
      descriptionParts.push(`Deseo sellado para el Año Dos: ${state.sealedWish}`);
    }

    const prodId = CFG.revelarRestaurante
      ? "-//Una Storia D'Amore//Aniversario//ES"
      : "-//Aniversario//Cita Secreta//ES";
    const uidPrefix = CFG.revelarRestaurante
      ? "storia-damore-anio1"
      : "aniversario-anio1";

    const ics =
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        `PRODID:${prodId}`,
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:${uidPrefix}-${start.getTime()}@aniversario`,
        `DTSTAMP:${formatICSDateUTC(now)}`,
        `DTSTART:${formatICSDateUTC(start)}`,
        `DTEND:${formatICSDateUTC(end)}`,
        `SUMMARY:${escapeICSText(summary)}`,
        `LOCATION:${escapeICSText(location)}`,
        `DESCRIPTION:${escapeICSText(descriptionParts.join("\n"))}`,
        "STATUS:CONFIRMED",
        "BEGIN:VALARM",
        "TRIGGER:-PT2H",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeICSText("¡Hoy celebramos nuestro primer año juntos! 🤎")}`,
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n") + "\r\n";

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = CFG.revelarRestaurante
      ? "aniversario-storia-damore.ics"
      : "aniversario-cita-secreta.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast("Evento descargado para tu calendario 📅");
  }

  // =========================================================================
  // ENLACE DE EVENTOS
  // =========================================================================
  function bindEvents() {
    waxSealBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openEnvelope();
    });
    envelopeScene.addEventListener("click", openEnvelope);
    envelopeScene.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    letterNextBtn.addEventListener("click", revealNextParagraph);
    toConstellationBtn.addEventListener("click", () => goToStage(2));
    toCapsuleBtn.addEventListener("click", () => goToStage(3));
    toRoseBtn.addEventListener("click", () => goToStage(4));
    toFinaleBtn.addEventListener("click", () => goToStage(5));

    wishSealBtn.addEventListener("click", handleSealWish);
    wishEditBtn.addEventListener("click", handleEditWish);
    lockBackBtn.addEventListener("click", () => goToStage(4));
    unlockToggleBtn.addEventListener("click", toggleUnlockForm);
    unlockForm.addEventListener("submit", handleUnlockSubmit);

    chapterDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.dataset.stage);
        if (target <= state.unlockedStage) {
          goToStage(target);
        }
      });
    });

    audioToggle.addEventListener("click", () => {
      const playing = audio.toggle();
      audioToggle.classList.toggle("playing", playing);
      audioToggle.setAttribute("aria-pressed", String(playing));
      audioToggle.setAttribute("aria-label", playing ? "Silenciar melodía" : "Activar melodía suave");
      audioLabel.textContent = playing ? "Sonando" : "Música";
      showToast(playing ? "Melodía activada 🎵" : "Melodía en silencio");
    });

    document.addEventListener("visibilitychange", () => {
      if (!audio.ctx) return;
      if (document.hidden) {
        audio.ctx.suspend().catch(() => {});
      } else if (audio.enabled) {
        audio.ctx.resume().catch(() => {});
      }
    });

    revealAccessibleBtn.addEventListener("click", revealInvitation);
    calendarBtn.addEventListener("click", downloadICS);
    copyMsgBtn.addEventListener("click", copyMessage);
    replayScratchBtn.addEventListener("click", () => {
      initScratchCard(true);
      showToast("¡Listo! Vuelve a raspar el dorado ✨");
    });

    bindScratchEvents();

    // Re-dibujar canvas dorado solo si cambia el ancho (evita reinicio por barra URL móvil)
    window.addEventListener(
      "resize",
      () => {
        if (
          state.currentStage === 5 &&
          isFinaleUnlocked() &&
          !state.scratchRevealed &&
          scratchCanvas.parentElement
        ) {
          const nextW = Math.round(scratchCanvas.parentElement.getBoundingClientRect().width);
          if (Math.abs(nextW - lastScratchWidth) > 8) {
            initScratchCard(true);
          }
        }
      },
      { passive: true }
    );
  }

  // =========================================================================
  // INICIALIZACIÓN
  // =========================================================================
  function init() {
    checkUrlMagicUnlock();
    populateContent();
    buildConstellation();
    buildCapsule();
    startTimer();
    bindEvents();

    // Soporte para saltar directo a Etapa 5 vía #sorpresa (o ?abrir=XXXX#sorpresa)
    // Si sigue bloqueada, muestra la pantalla del candado (NUNCA salta el bloqueo).
    const hash = window.location.hash || "";
    const jumpToFinale = hash === "#sorpresa" || hash.startsWith("#sorpresa?");
    if (jumpToFinale) {
      state.unlockedStage = TOTAL_STAGES - 1;
      goToStage(5);
    } else {
      syncFinaleLockUI(false);
      updateChapterDots();
    }
  }

  init();
})();
