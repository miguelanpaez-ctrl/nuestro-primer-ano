(function () {
  "use strict";

  var DURATION_SEC = 20.0;
  var BLOOM_CAPTION_START = 7.2;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var isEmbed =
      params.get("embed") === "1" ||
      Boolean(window.parent && window.parent !== window);
    var pausedParam = params.get("paused");
    var tParam = params.get("t");
    var forceFallback = params.get("fallback") === "1";
    var prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isEmbed) {
      document.body.classList.add("is-embed");
    }

    var glCanvas = document.getElementById("sunflower-gl");
    var quoteCanvas = document.getElementById("quote-overlay");
    var glStage = document.getElementById("glStage");
    var sunflowerFallback = document.getElementById("sunflowerFallback");
    var btnPlayPause = document.getElementById("btnPlayPause");
    var btnReplay = document.getElementById("btnReplay");
    var btnResetCam = document.getElementById("btnResetCam");
    var btnContinue = document.getElementById("btnContinue");
    var bloomCaption = document.getElementById("bloomCaption");
    var progressFill = document.getElementById("progressFill");

    var renderer = null;
    var fallbackActive = false;

    function activateFallback() {
      if (fallbackActive) {
        return;
      }
      fallbackActive = true;
      document.body.classList.add("webgl-fallback-active");
      if (sunflowerFallback) {
        sunflowerFallback.hidden = false;
      }
      if (bloomCaption) {
        bloomCaption.classList.remove("is-soft");
        bloomCaption.classList.add("is-visible");
      }
    }

    function navigateContinue() {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "storia:flower-continue" }, "*");
      } else {
        window.location.href = "../index.html#sorpresa";
      }
    }

    if (btnContinue) {
      btnContinue.addEventListener("click", function () {
        navigateContinue();
        btnContinue.blur();
      });
    }

    function syncPlayButton(playing) {
      if (!btnPlayPause) {
        return;
      }
      btnPlayPause.classList.toggle("is-playing", Boolean(playing));
      var label = playing ? "Pausar animación" : "Reproducir animación";
      btnPlayPause.setAttribute("aria-label", label);
      btnPlayPause.setAttribute("title", playing ? "Pausar" : "Reproducir");
    }

    function syncFrameUI(frame) {
      var t = clamp(typeof frame.timeSec === "number" ? frame.timeSec : 0, 0, DURATION_SEC);
      if (progressFill) {
        progressFill.style.width = clamp((t / DURATION_SEC) * 100, 0, 100).toFixed(2) + "%";
      }

      if (bloomCaption) {
        var shouldShow = t >= BLOOM_CAPTION_START;
        bloomCaption.classList.toggle("is-visible", shouldShow);
        bloomCaption.classList.remove("is-soft");
      }

      if (renderer) {
        syncPlayButton(renderer.isPlaying());
      }
    }

    var api = window.RosaLove;
    var buildGeo = api && (api.buildSunflowerGeometry || api.buildRoseGeometry);
    if (
      forceFallback ||
      !api ||
      !Array.isArray(api.LANGUAGES) ||
      typeof buildGeo !== "function" ||
      typeof api.RoseWebGLRenderer !== "function" ||
      !glCanvas
    ) {
      activateFallback();
      return;
    }

    var sunflowerGeo = null;
    try {
      sunflowerGeo = buildGeo(api.LANGUAGES);
      renderer = new api.RoseWebGLRenderer(glCanvas, quoteCanvas, sunflowerGeo, api.LANGUAGES, {
        embedded: isEmbed,
        onFrame: syncFrameUI,
        onInteract: function () {
          document.body.classList.add("has-interacted");
        },
        onContextLost: function () {
          activateFallback();
        }
      });
    } catch (err) {
      activateFallback();
      return;
    }

    var initialTime = prefersReduced ? 11.2 : 0;
    if (tParam !== null && tParam !== "") {
      var parsedT = parseFloat(tParam);
      if (Number.isFinite(parsedT)) {
        initialTime = clamp(parsedT, 0, DURATION_SEC);
      }
    }

    renderer.setTime(initialTime);
    syncFrameUI({
      timeSec: initialTime,
      progress: initialTime / DURATION_SEC
    });

    if (pausedParam === "1" || prefersReduced) {
      renderer.pause();
      syncPlayButton(false);
    } else {
      renderer.play();
      syncPlayButton(renderer.isPlaying());
    }

    function togglePlayPause() {
      if (!renderer || fallbackActive) {
        return;
      }
      if (renderer.isPlaying()) {
        renderer.pause();
        syncPlayButton(false);
      } else {
        if (renderer.getTime() >= DURATION_SEC - 0.05) {
          renderer.replay();
        } else {
          renderer.play();
        }
        syncPlayButton(renderer.isPlaying());
      }
    }

    function triggerReplay() {
      if (!renderer || fallbackActive) {
        return;
      }
      if (typeof renderer.resetCamera === "function") {
        renderer.resetCamera();
      }
      renderer.replay();
      syncPlayButton(renderer.isPlaying());
    }

    if (btnPlayPause) {
      btnPlayPause.addEventListener("click", function () {
        togglePlayPause();
        btnPlayPause.blur();
      });
    }

    if (btnReplay) {
      btnReplay.addEventListener("click", function () {
        triggerReplay();
        btnReplay.blur();
      });
    }

    if (btnResetCam) {
      btnResetCam.addEventListener("click", function () {
        if (renderer && typeof renderer.resetCamera === "function") {
          renderer.resetCamera();
        }
        btnResetCam.blur();
      });
    }

    window.addEventListener("keydown", function (e) {
      if (fallbackActive || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") {
        return;
      }
      if (e.code === "Space" || e.key === " ") {
        if (document.activeElement === btnContinue) {
          return;
        }
        e.preventDefault();
        if (!e.repeat) {
          togglePlayPause();
        }
      } else if (e.key === "r" || e.key === "R") {
        if (!e.repeat) {
          triggerReplay();
        }
      }
    });

    if (typeof window.ResizeObserver === "function" && glStage) {
      var ro = new window.ResizeObserver(function () {
        if (renderer && !fallbackActive) {
          renderer.resize();
        }
      });
      ro.observe(glStage);
    }

    window.addEventListener("resize", function () {
      if (renderer && !fallbackActive) {
        renderer.resize();
      }
    });

    window.__GIRASOL_ANIVERSARIO__ = {
      renderer: renderer,
      setTime: function (t) {
        if (renderer) {
          renderer.setTime(t);
        }
      },
      triggerFallback: activateFallback,
      isEmbed: isEmbed
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
