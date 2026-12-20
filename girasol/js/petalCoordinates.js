(function (globalScope) {
  "use strict";

  var ns = (globalScope.RosaLove = globalScope.RosaLove || {});

  var GOLDEN_ANGLE = 2.399963229728653; // pi * (3 - sqrt(5))
  var HEAD_PIVOT_Y = 0.08;
  var HEAD_TILT_RAD = 0.245; // ~14 deg forward nod toward viewer (+Z)
  var COS_TILT = Math.cos(HEAD_TILT_RAD);
  var SIN_TILT = Math.sin(HEAD_TILT_RAD);
  var LEAF_ROLL_RAD = 0.663; // ~38 deg pitch toward +Z around midrib
  var COS_ROLL = Math.cos(LEAF_ROLL_RAD);
  var SIN_ROLL = Math.sin(LEAF_ROLL_RAD);

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function createRng(seed) {
    var a = (seed >>> 0) || 0x13579bdf;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexToRgb(hex) {
    var h = hex.charAt(0) === "#" ? hex.slice(1) : hex;
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255
    ];
  }

  function lerpRgb(c1, c2, t) {
    var k = clamp(t, 0, 1);
    return [lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)];
  }

  function normalize3(x, y, z) {
    var len = Math.sqrt(x * x + y * y + z * z);
    if (len < 1e-8) return [0, 1, 0];
    var inv = 1 / len;
    return [x * inv, y * inv, z * inv];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function addScaled3(p, n, s) {
    return [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s];
  }

  function rotateAroundAxis(v, axis, angle) {
    var c = Math.cos(angle);
    var s = Math.sin(angle);
    var d = dot3(axis, v);
    var cr = cross3(axis, v);
    return normalize3(
      v[0] * c + cr[0] * s + axis[0] * d * (1 - c),
      v[1] * c + cr[1] * s + axis[1] * d * (1 - c),
      v[2] * c + cr[2] * s + axis[2] * d * (1 - c)
    );
  }

  // Rotate local flower-head coordinates around X so face (+Y) nods toward +Z
  function tiltHeadPoint(p) {
    var ly = p[1] - HEAD_PIVOT_Y;
    var lz = p[2];
    return [
      p[0],
      HEAD_PIVOT_Y + ly * COS_TILT - lz * SIN_TILT,
      ly * SIN_TILT + lz * COS_TILT
    ];
  }

  function tiltHeadVec(v) {
    return normalize3(
      v[0],
      v[1] * COS_TILT - v[2] * SIN_TILT,
      v[1] * SIN_TILT + v[2] * COS_TILT
    );
  }

  /**
   * Builds a 100% pure-typography 3D Sunflower (Girasol) — NO solid mesh underneath!
   * Every single visible pixel is a crisp, real "Te amo" glyph across 117 languages
   * with uniform visual weight and natural botanical color (no white/oversized outlier words).
   *
   * Structured weave (~7,500 words):
   * 1. Stem (partType = 0): 700 words (10x70 cylindrical lattice)
   * 2. Two pitched cordate leaves + 21 calyx bracts (partType = 1): ~1,230 words
   * 3. 34 pointed lance-ovate golden ray petals (partType = 3): 3,808 words
   * 4. Domed Fibonacci seed disc (partType = 2): 1,750 words (Vogel spiral)
   */
  function buildSunflowerGeometry(languages) {
    var langList = Array.isArray(languages) && languages.length > 0 ? languages : ns.LANGUAGES || [];
    var langCount = langList.length || 117;
    var rng = createRng(20261220);

    var short12 = [];
    var short10 = [];
    for (var li = 0; li < langCount; li++) {
      var phrase = langList[li] && langList[li].text ? String(langList[li].text) : "";
      if (phrase && phrase.length <= 12) short12.push(li);
      if (phrase && phrase.length <= 10) short10.push(li);
    }
    if (!short12.length) short12.push(0);
    if (!short10.length) short10.push(0);

    var rrAll = 0;
    var rr12 = 0;
    var rr10 = 0;
    var wordSeq = 0;
    var usedLangs = {};

    function pickLang(mode) {
      var seq = wordSeq++;
      // ~25% Spanish "Te amo" prominence across the entire flower
      if (seq % 4 === 0) {
        usedLangs[0] = true;
        return 0;
      }
      // Guarantee all 117 languages appear early in normal/weave slots
      if (mode === "all") {
        var idx = rrAll % langCount;
        rrAll++;
        usedLangs[idx] = true;
        return idx;
      }
      if (mode === "short10") {
        var i10 = short10[rr10 % short10.length];
        rr10++;
        usedLangs[i10] = true;
        return i10;
      }
      var i12 = short12[rr12 % short12.length];
      rr12++;
      usedLangs[i12] = true;
      return i12;
    }

    // Uniform natural botanical pure-typography palette (no bright white outliers)
    var COL_STEM_DARK = hexToRgb("#16a34a");
    var COL_STEM_MID = hexToRgb("#34c76b");
    var COL_STEM_LIGHT = hexToRgb("#7de59e");

    var COL_LEAF_DARK = hexToRgb("#15803d");
    var COL_LEAF_MID = hexToRgb("#22c55e");
    var COL_LEAF_LIGHT = hexToRgb("#7ee69e");

    var COL_BRACT_DARK = hexToRgb("#15803d");
    var COL_BRACT_MID = hexToRgb("#22c55e");
    var COL_BRACT_TIP = hexToRgb("#7ee69e");

    var COL_PETAL_BASE = hexToRgb("#d97706");
    var COL_PETAL_GOLD_1 = hexToRgb("#f59e0b");
    var COL_PETAL_GOLD_2 = hexToRgb("#fbbf24");
    var COL_PETAL_SUN = hexToRgb("#facc15");
    var COL_PETAL_TIP = hexToRgb("#fde047");

    // Rich roasted-cinnamon / toasted-caramel / golden-pollen brown center
    var COL_SEED_HEART_A = hexToRgb("#7a3e19");
    var COL_SEED_HEART_B = hexToRgb("#944d1e");
    var COL_SEED_COCOA = hexToRgb("#6e3414");
    var COL_SEED_BRONZE_A = hexToRgb("#b86520");
    var COL_SEED_BRONZE_B = hexToRgb("#cc7828");
    var COL_POLLEN_A = hexToRgb("#e09120");
    var COL_POLLEN_B = hexToRgb("#f7c33e");
    var COL_SEED_RIM_A = hexToRgb("#803b16");
    var COL_SEED_RIM_B = hexToRgb("#9c4c1c");

    var wStartPos = [];
    var wBudPos = [];
    var wBloomPos = [];
    var wBudRight = [];
    var wBudUp = [];
    var wBloomRight = [];
    var wBloomUp = [];
    var wColor = [];
    var wMeta = []; // [langIdx, quadScale, phaseDelay, partType]

    function pushWord(
      bPos, blPos,
      bRight, bUp,
      blRight, blUp,
      rgb, langIdx, quadScale, phaseDelay, partType
    ) {
      var cursor = wMeta.length / 4;
      var side = (cursor % 2 === 0 ? 1 : -1);
      if (Math.abs(bPos[0]) > 0.24 && rng() < 0.72) {
        side = bPos[0] >= 0 ? 1 : -1;
      }
      var sx = side * lerp(2.2, 6.8, Math.pow(rng(), 0.74));
      var sy = bPos[1] + (rng() - 0.5) * 1.45 + Math.sin(sx * 0.52) * 0.34;
      var sz = clamp(bPos[2] + (rng() - 0.5) * 4.0 + Math.cos(sx * 0.44) * 0.72, -4.4, 4.4);

      wStartPos.push(sx, sy, sz);
      wBudPos.push(bPos[0], bPos[1], bPos[2]);
      wBloomPos.push(blPos[0], blPos[1], blPos[2]);
      wBudRight.push(bRight[0], bRight[1], bRight[2]);
      wBudUp.push(bUp[0], bUp[1], bUp[2]);
      wBloomRight.push(blRight[0], blRight[1], blRight[2]);
      wBloomUp.push(blUp[0], blUp[1], blUp[2]);
      wColor.push(rgb[0], rgb[1], rgb[2]);
      wMeta.push(langIdx, quadScale, clamp(phaseDelay, 0, 1), partType);
    }

    // ------------------------------------------------------------------
    // 1. TALLO / STEM (partType = 0, 750 words: 700 lattice + 50 hero)
    // ------------------------------------------------------------------
    function stemCenter(t) {
      var x = 0.08 * Math.sin(t * Math.PI * 1.12 - 0.18) * (1 - 0.62 * t);
      var y = -2.40 + t * 2.38;
      var z = 0.045 * Math.sin(t * Math.PI * 1.25) * (1 - 0.8 * t);
      return [x, y, z];
    }

    function stemRadius(t) {
      var r = lerp(0.102, 0.086, t);
      if (t > 0.82) {
        var flare = (t - 0.82) / 0.18;
        r += 0.274 * Math.pow(flare, 1.52);
      }
      return r;
    }

    function stemFrame(t, theta) {
      var dt = 0.008;
      var dTh = 0.025;
      var c0 = stemCenter(t);
      var r0 = stemRadius(t);
      var p = [c0[0] + r0 * Math.cos(theta), c0[1], c0[2] + r0 * Math.sin(theta)];

      var t1 = Math.min(1, t + dt), t0 = Math.max(0, t - dt);
      var c1 = stemCenter(t1), r1 = stemRadius(t1);
      var c2 = stemCenter(t0), r2 = stemRadius(t0);
      var pT1 = [c1[0] + r1 * Math.cos(theta), c1[1], c1[2] + r1 * Math.sin(theta)];
      var pT0 = [c2[0] + r2 * Math.cos(theta), c2[1], c2[2] + r2 * Math.sin(theta)];
      var pA1 = [c0[0] + r0 * Math.cos(theta + dTh), c0[1], c0[2] + r0 * Math.sin(theta + dTh)];
      var pA0 = [c0[0] + r0 * Math.cos(theta - dTh), c0[1], c0[2] + r0 * Math.sin(theta - dTh)];

      var axisUp = normalize3(pT1[0] - pT0[0], pT1[1] - pT0[1], pT1[2] - pT0[2]);
      var tang = normalize3(pA1[0] - pA0[0], pA1[1] - pA0[1], pA1[2] - pA0[2]);
      var norm = normalize3(cross3(axisUp, tang)[0], cross3(axisUp, tang)[1], cross3(axisUp, tang)[2]);
      var radOut = normalize3(Math.cos(theta), 0, Math.sin(theta));
      if (dot3(norm, radOut) < 0) norm = [-norm[0], -norm[1], -norm[2]];
      return { p: p, axisUp: axisUp, tang: tang, norm: norm };
    }

    // 700 structured cylindrical lattice words (10 lanes x 70 rows)
    var STEM_LANES = 10;
    var STEM_ROWS = 70;
    for (var sr = 0; sr < STEM_ROWS; sr++) {
      var st = clamp((sr + 0.5) / STEM_ROWS, 0.005, 0.995);
      var rowTwist = (sr % 2) * (Math.PI / STEM_LANES);
      for (var sl = 0; sl < STEM_LANES; sl++) {
        var sTheta = sl * ((Math.PI * 2) / STEM_LANES) + rowTwist + (rng() - 0.5) * 0.06;
        var sf = stemFrame(st, sTheta);
        // Align word Right along stemUp with gentle <= 15 deg helical variation
        var helical = (rng() - 0.5) * 0.48; // +/- 0.24 rad (~14 deg)
        var sRight = rotateAroundAxis(sf.axisUp, sf.norm, helical);
        var sUp = normalize3(cross3(sf.norm, sRight)[0], cross3(sf.norm, sRight)[1], cross3(sf.norm, sRight)[2]);

        var light = clamp(0.45 + 0.35 * Math.sin(sTheta + 0.65) + 0.20 * st, 0, 1);
        var sCol = light < 0.5
          ? lerpRgb(COL_STEM_DARK, COL_STEM_MID, light / 0.5)
          : lerpRgb(COL_STEM_MID, COL_STEM_LIGHT, (light - 0.5) / 0.5);

        pushWord(
          sf.p, sf.p,
          sRight, sUp,
          sRight, sUp,
          sCol,
          pickLang("all"),
          lerp(0.115, 0.138, rng()),
          clamp(st * 0.30 + (rng() - 0.5) * 0.02, 0.01, 0.34),
          0
        );
      }
    }

    // ------------------------------------------------------------------
    // 2. HOJAS PITCHED ~38° + 21 CALYX BRACTS (partType = 1, ~1,240 words)
    // ------------------------------------------------------------------
    function heartHalfW(v, maxHalfW) {
      var baseNotch = v < 0.14 ? Math.sin((v / 0.14) * Math.PI * 0.5) : 1.0;
      var env = Math.pow(Math.sin(Math.pow(clamp(v, 0.001, 1), 0.56) * Math.PI), 0.84);
      var serration = 1.0 + 0.065 * Math.sin(v * Math.PI * 11.0) * Math.sin(v * Math.PI);
      return maxHalfW * env * baseNotch * serration;
    }

    function sampleLeaf(u, v, attachPt, dirSign, lengthX, archY, maxHalfW, yawBias) {
      var halfW = heartHalfW(v, maxHalfW);
      var xLocal = v * lengthX + (v < 0.22 ? -0.13 * (1 - v / 0.22) * Math.abs(u) : 0);
      var yLocal = archY * Math.sin(v * Math.PI * 0.88) - 0.24 * Math.pow(v, 2.15) - 0.075 * Math.abs(u) * Math.sin(v * Math.PI);
      var zLocal = u * halfW;

      // Pitch/roll leaf face ~38 deg toward +Z around midrib
      var yRolled = yLocal * COS_ROLL - zLocal * SIN_ROLL;
      var zRolled = yLocal * SIN_ROLL + zLocal * COS_ROLL;
      var cosY = Math.cos(yawBias);
      var sinY = Math.sin(yawBias);
      var rx = dirSign * xLocal;
      return [
        attachPt[0] + rx * cosY - zRolled * sinY,
        attachPt[1] + yRolled,
        attachPt[2] + rx * sinY + zRolled * cosY
      ];
    }

    function leafFrame(u, v, attachPt, dirSign, lengthX, archY, maxHalfW, yawBias) {
      var eps = 0.015;
      var p = sampleLeaf(u, v, attachPt, dirSign, lengthX, archY, maxHalfW, yawBias);
      var pU1 = sampleLeaf(Math.min(1, u + eps), v, attachPt, dirSign, lengthX, archY, maxHalfW, yawBias);
      var pU0 = sampleLeaf(Math.max(-1, u - eps), v, attachPt, dirSign, lengthX, archY, maxHalfW, yawBias);
      var pV1 = sampleLeaf(u, Math.min(1, v + eps), attachPt, dirSign, lengthX, archY, maxHalfW, yawBias);
      var pV0 = sampleLeaf(u, Math.max(0, v - eps), attachPt, dirSign, lengthX, archY, maxHalfW, yawBias);
      var dV = normalize3(pV1[0] - pV0[0], pV1[1] - pV0[1], pV1[2] - pV0[2]);
      var dU = normalize3(pU1[0] - pU0[0], pU1[1] - pU0[1], pU1[2] - pU0[2]);
      var n = normalize3(cross3(dV, dU)[0], cross3(dV, dU)[1], cross3(dV, dU)[2]);
      if (dot3(n, [0, COS_ROLL, SIN_ROLL]) < 0) n = [-n[0], -n[1], -n[2]];
      var upAxis = normalize3(cross3(n, dV)[0], cross3(n, dV)[1], cross3(n, dV)[2]);
      return { p: p, right: dV, up: upAxis, norm: n };
    }

    function writeLeafWeave(tAttach, dirSign, lengthX, archY, maxHalfW, yawBias, phaseOff, vRows, maxCols) {
      var attach = stemCenter(tAttach);
      for (var r = 0; r < vRows; r++) {
        var v = clamp((r + 0.5) / vRows, 0.03, 0.985);
        var relW = heartHalfW(v, maxHalfW) / Math.max(0.01, maxHalfW);
        var cols = Math.max(1, Math.round(maxCols * relW));
        for (var c = 0; c < cols; c++) {
          var u = cols === 1 ? 0 : lerp(-0.96, 0.96, c / (cols - 1));
          var lf = leafFrame(u, v, attach, dirSign, lengthX, archY, maxHalfW, yawBias);
          var vein = Math.exp(-Math.abs(u) * 7.0) * 0.22;
          var rim = Math.pow(Math.abs(u), 2.3) * 0.14;
          var shade = clamp(0.16 + 0.56 * v + vein + rim, 0, 1);
          var lCol = shade < 0.45
            ? lerpRgb(COL_LEAF_DARK, COL_LEAF_MID, shade / 0.45)
            : lerpRgb(COL_LEAF_MID, COL_LEAF_LIGHT, (shade - 0.45) / 0.55);

          pushWord(
            lf.p, lf.p,
            lf.right, lf.up,
            lf.right, lf.up,
            lCol,
            pickLang("all"),
            lerp(0.115, 0.145, rng()),
            clamp(phaseOff + 0.22 * v + (rng() - 0.5) * 0.025, 0.12, 0.54),
            1
          );
        }
      }
    }

    // Right leaf (~480 uniform words)
    writeLeafWeave((-1.15 - (-2.40)) / 2.38, 1, 1.38, 0.42, 0.54, 0.14, 0.18, 28, 27);

    // Left leaf (~370 uniform words)
    writeLeafWeave((-1.62 - (-2.40)) / 2.38, -1, 1.16, 0.36, 0.46, -0.16, 0.14, 24, 24);

    // 21 pointed green involucral calyx bracts (~357 structured radial words)
    var BRACT_TOTAL = 21;
    function sampleBractLocal(u, v, angle, isBloom) {
      var env = Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.5);
      var taper = 1.0 - Math.pow(v, 1.15);
      var halfW = (isBloom ? 0.145 : 0.132) * taper * (0.28 + 0.72 * env);
      var r;
      var y;
      if (!isBloom) {
        r = lerp(0.32, 0.70, Math.sin(v * Math.PI * 0.52)) - 0.12 * Math.pow(v, 2.2);
        y = HEAD_PIVOT_Y - 0.14 + v * 0.82 - (1 - u * u) * 0.028;
      } else {
        r = lerp(0.32, 1.06, v);
        y = HEAD_PIVOT_Y - 0.04 - 0.16 * v + 0.06 * Math.sin(v * Math.PI) - (1 - u * u) * 0.022;
      }
      var cosA = Math.cos(angle);
      var sinA = Math.sin(angle);
      return [r * cosA - sinA * u * halfW, y, r * sinA + cosA * u * halfW];
    }

    function bractFrame(u, v, angle, isBloom) {
      var eps = 0.025;
      var p = sampleBractLocal(u, v, angle, isBloom);
      var pU1 = sampleBractLocal(Math.min(1, u + eps), v, angle, isBloom);
      var pU0 = sampleBractLocal(Math.max(-1, u - eps), v, angle, isBloom);
      var pV1 = sampleBractLocal(u, Math.min(1, v + eps), angle, isBloom);
      var pV0 = sampleBractLocal(u, Math.max(0, v - eps), angle, isBloom);
      var dU = normalize3(pU1[0] - pU0[0], pU1[1] - pU0[1], pU1[2] - pU0[2]);
      var dV = normalize3(pV1[0] - pV0[0], pV1[1] - pV0[1], pV1[2] - pV0[2]);
      var nOut = normalize3(cross3(dV, dU)[0], cross3(dV, dU)[1], cross3(dV, dU)[2]);
      if (dot3(nOut, [Math.cos(angle), isBloom ? -0.4 : 0.0, Math.sin(angle)]) < 0) {
        nOut = [-nOut[0], -nOut[1], -nOut[2]];
      }
      var upAxis = normalize3(cross3(nOut, dV)[0], cross3(nOut, dV)[1], cross3(nOut, dV)[2]);
      return {
        p: tiltHeadPoint(p),
        right: tiltHeadVec(dV),
        up: tiltHeadVec(upAxis),
        norm: tiltHeadVec(nOut)
      };
    }

    var bractRowCols = [3, 3, 3, 2, 2, 2, 1, 1]; // sum = 17 words per bract -> 21 * 17 = 357!
    for (var bIdx = 0; bIdx < BRACT_TOTAL; bIdx++) {
      var bAngle = bIdx * ((Math.PI * 2) / BRACT_TOTAL) + (rng() - 0.5) * 0.03;
      for (var br = 0; br < bractRowCols.length; br++) {
        var bv = lerp(0.08, 0.94, br / (bractRowCols.length - 1));
        var bCols = bractRowCols[br];
        for (var bc = 0; bc < bCols; bc++) {
          var bu = bCols === 1 ? 0 : lerp(-0.82, 0.82, bc / (bCols - 1));
          var bfBud = bractFrame(bu, bv, bAngle, false);
          var bfBl = bractFrame(bu, bv, bAngle, true);
          var bShade = clamp(0.18 + 0.65 * bv + 0.14 * Math.abs(bu), 0, 1);
          var bCol = bShade < 0.45
            ? lerpRgb(COL_BRACT_DARK, COL_BRACT_MID, bShade / 0.45)
            : lerpRgb(COL_BRACT_MID, COL_BRACT_TIP, (bShade - 0.45) / 0.55);

          pushWord(
            bfBud.p, bfBl.p,
            bfBud.right, bfBud.up,
            bfBl.right, bfBl.up,
            bCol,
            pickLang("short12"),
            lerp(0.10, 0.128, rng()),
            clamp(0.24 + 0.20 * bv + (rng() - 0.5) * 0.02, 0.22, 0.50),
            1
          );
        }
      }
    }

    // ------------------------------------------------------------------
    // 3. 34 POINTED GOLDEN RAY PETALS (partType = 3, ~3,900 words)
    //    17 outer + 17 inner staggered rings — sealed crown in bud!
    // ------------------------------------------------------------------
    function sampleRayPetalLocal(u, v, angle, isInner, lengthScale, isBloom) {
      var swell;
      if (v < 0.38) {
        swell = 0.26 + 0.74 * Math.sin((v / 0.38) * Math.PI * 0.5);
      } else {
        swell = Math.pow(Math.max(0.0, 1.0 - (v - 0.38) / 0.62), 0.78);
      }
      var maxAngHalfW = isBloom
        ? (isInner ? 0.142 : 0.148)
        : (isInner ? 0.245 : 0.255); // sealed golden crown in bud!
      var a = angle + u * maxAngHalfW * swell;
      var boatGroove = (1.0 - u * u) * -0.044 * Math.sin(v * Math.PI);

      var r;
      var y;
      if (!isBloom) {
        var baseR = isInner ? 0.34 : 0.40;
        var midBulge = isInner ? 0.58 : 0.66;
        var tipR = isInner ? 0.05 : 0.12;
        if (v < 0.54) {
          r = lerp(baseR, midBulge, Math.sin((v / 0.54) * Math.PI * 0.5));
        } else {
          r = lerp(midBulge, tipR, Math.pow((v - 0.54) / 0.46, 1.32));
        }
        var crownH = (isInner ? 1.28 : 1.38) * lengthScale;
        y = HEAD_PIVOT_Y + 0.02 + Math.pow(v, 0.90) * crownH + boatGroove;
      } else {
        var rStart = isInner ? 0.75 : 0.79;
        var rEnd = (isInner ? 1.94 : 2.04) * lengthScale;
        r = lerp(rStart, rEnd, v);
        var layerLift = isInner ? 0.055 : -0.022;
        var arch = 0.12 * Math.sin(Math.PI * v) - 0.11 * Math.pow(v, 2.3);
        y = HEAD_PIVOT_Y + 0.015 + layerLift + arch + boatGroove;
      }
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }

    function petalFrame(u, v, angle, isInner, lengthScale, isBloom) {
      var eps = 0.02;
      var p = sampleRayPetalLocal(u, v, angle, isInner, lengthScale, isBloom);
      var pU1 = sampleRayPetalLocal(Math.min(1, u + eps), v, angle, isInner, lengthScale, isBloom);
      var pU0 = sampleRayPetalLocal(Math.max(-1, u - eps), v, angle, isInner, lengthScale, isBloom);
      var pV1 = sampleRayPetalLocal(u, Math.min(1, v + eps), angle, isInner, lengthScale, isBloom);
      var pV0 = sampleRayPetalLocal(u, Math.max(0, v - eps), angle, isInner, lengthScale, isBloom);

      var dU = normalize3(pU1[0] - pU0[0], pU1[1] - pU0[1], pU1[2] - pU0[2]);
      var dV = normalize3(pV1[0] - pV0[0], pV1[1] - pV0[1], pV1[2] - pV0[2]);
      var nTop = normalize3(cross3(dU, dV)[0], cross3(dU, dV)[1], cross3(dU, dV)[2]);
      var upTop = normalize3(cross3(nTop, dV)[0], cross3(nTop, dV)[1], cross3(nTop, dV)[2]);
      return {
        p: tiltHeadPoint(p),
        right: tiltHeadVec(dV),
        up: tiltHeadVec(upTop),
        norm: tiltHeadVec(nTop)
      };
    }

    // 19 radial rows tapering cleanly to 1 col at pointed tip = 112 uniform words/petal
    var petalRowCols = [4, 5, 6, 7, 8, 9, 9, 9, 8, 8, 7, 7, 6, 5, 4, 4, 3, 2, 1]; // sum = 112

    for (var ring = 0; ring < 2; ring++) {
      var isInnerRing = ring === 1;
      for (var pIdx = 0; pIdx < 17; pIdx++) {
        var baseAngle =
          pIdx * ((Math.PI * 2) / 17) +
          (isInnerRing ? Math.PI / 17 : 0) +
          (rng() - 0.5) * 0.036;
        var lenScale = lerp(0.95, 1.04, rng());

        for (var pr = 0; pr < petalRowCols.length; pr++) {
          var pv = lerp(0.03, 0.98, pr / (petalRowCols.length - 1));
          var pCols = petalRowCols[pr];
          for (var pc = 0; pc < pCols; pc++) {
            var pu = pCols === 1 ? 0 : lerp(-0.96, 0.96, pc / (pCols - 1));
            var pfBud = petalFrame(pu, pv, baseAngle, isInnerRing, lenScale, false);
            var pfBl = petalFrame(pu, pv, baseAngle, isInnerRing, lenScale, true);

            var edgeGlow = 0.88 + 0.14 * Math.abs(pu);
            var pCol;
            if (pv < 0.22) {
              pCol = lerpRgb(COL_PETAL_BASE, COL_PETAL_GOLD_1, pv / 0.22);
            } else if (pv < 0.52) {
              pCol = lerpRgb(COL_PETAL_GOLD_1, COL_PETAL_GOLD_2, clamp(((pv - 0.22) / 0.30) * edgeGlow, 0, 1));
            } else if (pv < 0.80) {
              pCol = lerpRgb(COL_PETAL_GOLD_2, COL_PETAL_SUN, (pv - 0.52) / 0.28);
            } else {
              pCol = lerpRgb(COL_PETAL_SUN, COL_PETAL_TIP, (pv - 0.80) / 0.20);
            }

            var pScale = lerp(0.112, 0.150, Math.sin(pv * Math.PI * 0.68)) * (0.95 + 0.10 * rng());
            var pDelay = clamp(0.18 + (isInnerRing ? 0.06 : 0.14) + 0.32 * pv + (rng() - 0.5) * 0.025, 0.16, 0.82);

            pushWord(
              pfBud.p, pfBl.p,
              pfBud.right, pfBud.up,
              pfBl.right, pfBl.up,
              pCol,
              pickLang("all"),
              pScale,
              pDelay,
              3
            );
          }
        }
      }
    }

    // ------------------------------------------------------------------
    // 4. DOMED FIBONACCI SEED DISC (partType = 2, 1,750 uniform words)
    //    Vogel spiral weave — zero bright white outlier words!
    //    Tucked tiny inside bud & shader-gated until bloomMix >= 0.10!
    // ------------------------------------------------------------------
    var SEED_WEAVE = 1750;
    for (var sIdx = 0; sIdx < SEED_WEAVE; sIdx++) {
      var cf = (sIdx + 0.5) / SEED_WEAVE;
      var sqrtCf = Math.sqrt(cf);
      var ang = sIdx * GOLDEN_ANGLE;
      var cosA = Math.cos(ang);
      var sinA = Math.sin(ang);

      var rBloom = 0.82 * sqrtCf;
      var relief = 0.013 * Math.sin(ang * 21.0 - rBloom * 18.0) * Math.cos(ang * 34.0 + rBloom * 24.0) * Math.sin(Math.min(1, cf / 0.88) * Math.PI);
      var yBloom = HEAD_PIVOT_Y + 0.068 + 0.19 * (1.0 - cf * cf) - 0.028 * Math.exp(-cf * 18.0) + relief;

      var rBud = 0.14 * sqrtCf;
      var yBud = HEAD_PIVOT_Y + 0.10 + 0.05 * (1.0 - cf * cf);

      var slopeBl = (-0.38 * cf) / Math.max(0.08, rBloom);
      var nBl = tiltHeadVec([-slopeBl * cosA, 1.0, -slopeBl * sinA]);
      var rightBl = tiltHeadVec([1.0, 0.0, 0.0]);
      var upBl = normalize3(cross3(nBl, rightBl)[0], cross3(nBl, rightBl)[1], cross3(nBl, rightBl)[2]);
      rightBl = normalize3(cross3(upBl, nBl)[0], cross3(upBl, nBl)[1], cross3(upBl, nBl)[2]);

      var rightBud = tiltHeadVec([1.0, 0.0, 0.0]);
      var upBud = tiltHeadVec([0.0, 0.0, -1.0]);

      // Luminous roasted-cinnamon / toasted-caramel / golden-pollen tones
      var dCol;
      if (cf < 0.16) {
        dCol = lerpRgb(COL_SEED_HEART_A, COL_SEED_HEART_B, clamp(cf / 0.16, 0, 1));
      } else if (cf < 0.68) {
        var pA = Math.sin(ang * 21.0 - sqrtCf * 18.0) * 0.5 + 0.5;
        var pB = Math.cos(ang * 34.0 + sqrtCf * 24.0) * 0.5 + 0.5;
        var shimmer = clamp(pA * 0.55 + pB * 0.45, 0, 1);
        var bronze = lerpRgb(COL_SEED_BRONZE_A, COL_SEED_BRONZE_B, (cf - 0.16) / 0.52);
        dCol = lerpRgb(COL_SEED_COCOA, bronze, shimmer * 0.96);
      } else if (cf < 0.88) {
        var polT = (cf - 0.68) / 0.20;
        var burst = 0.72 + 0.28 * (Math.sin(ang * 34.0 + sqrtCf * 20.0) * 0.5 + 0.5);
        dCol = lerpRgb(COL_POLLEN_A, COL_POLLEN_B, clamp(polT * burst, 0, 1));
      } else {
        dCol = lerpRgb(COL_SEED_RIM_A, COL_SEED_RIM_B, clamp(1.0 - (cf - 0.88) / 0.12, 0, 1));
      }

      pushWord(
        tiltHeadPoint([rBud * cosA, yBud, rBud * sinA]),
        tiltHeadPoint([rBloom * cosA, yBloom, rBloom * sinA]),
        rightBud, upBud,
        rightBl, upBl,
        dCol,
        pickLang("short12"),
        lerp(0.098, 0.126, sqrtCf),
        clamp(0.16 + 0.36 * cf + (rng() - 0.5) * 0.025, 0.14, 0.64),
        2
      );
    }

    // Invisible depth-only inset dome (NO colors, NO painted pixels!)
    // Strictly blocks green stem/leaves behind the seed face from showing through
    // transparent gaps between brown seed words while staying 100% behind all seed words.
    var O_ROWS = 16;
    var O_COLS = 32;
    var oPos = [];
    var oIdx = [];
    for (var or = 0; or <= O_ROWS; or++) {
      var oSqrt = or / O_ROWS;
      var oCf = oSqrt * oSqrt;
      var oR = 0.80 * oSqrt;
      var oY = HEAD_PIVOT_Y + 0.068 + 0.19 * (1.0 - oCf * oCf) - 0.028 * Math.exp(-oCf * 18.0) - 0.022;
      for (var oc = 0; oc <= O_COLS; oc++) {
        var oAng = (oc / O_COLS) * Math.PI * 2;
        var oPt = tiltHeadPoint([oR * Math.cos(oAng), oY, oR * Math.sin(oAng)]);
        oPos.push(oPt[0], oPt[1], oPt[2]);
      }
    }
    var oStride = O_COLS + 1;
    for (var or2 = 0; or2 < O_ROWS; or2++) {
      for (var oc2 = 0; oc2 < O_COLS; oc2++) {
        var oa = or2 * oStride + oc2;
        var ob = oa + 1;
        var od = oa + oStride;
        var oe = od + 1;
        // CCW front-facing winding (+Y / tilted toward +Z) so BACK-face culling keeps calyx clear from behind
        oIdx.push(oa, ob, oe, oa, oe, od);
      }
    }

    return {
      count: wMeta.length / 4,
      startPos: new Float32Array(wStartPos),
      budPos: new Float32Array(wBudPos),
      bloomPos: new Float32Array(wBloomPos),
      budRight: new Float32Array(wBudRight),
      budUp: new Float32Array(wBudUp),
      bloomRight: new Float32Array(wBloomRight),
      bloomUp: new Float32Array(wBloomUp),
      color: new Float32Array(wColor),
      meta: new Float32Array(wMeta),
      depthOccluder: {
        bloomPos: new Float32Array(oPos),
        indices: new Uint16Array(oIdx)
      }
    };
  }

  ns.buildSunflowerGeometry = buildSunflowerGeometry;
  ns.buildRoseGeometry = buildSunflowerGeometry;
})(typeof window !== "undefined" ? window : globalThis);
