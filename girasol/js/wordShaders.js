(function (global) {
  'use strict';

  var DURATION_SEC = 20.0;
  var ATLAS_SIZE = 2048;
  var ATLAS_COLS = 6;
  var ATLAS_ROWS = 20;
  var STAR_COUNT = 220;

  var VERTEX_SHADER_SRC = [
    'precision highp float;',
    '',
    'attribute vec2 aCorner;',
    'attribute vec3 aStartPos;',
    'attribute vec3 aBudPos;',
    'attribute vec3 aBloomPos;',
    'attribute vec3 aBudRight;',
    'attribute vec3 aBudUp;',
    'attribute vec3 aBloomRight;',
    'attribute vec3 aBloomUp;',
    'attribute vec3 aColor;',
    'attribute vec4 aMeta;', // [langIndex, quadScale, phaseDelay, partType]
    '',
    'uniform mat4 uViewProj;',
    'uniform vec3 uCamRight;',
    'uniform vec3 uCamUp;',
    'uniform float uTimeSec;',
    'uniform float uAmbientSec;',
    'uniform float uAtlasCols;',
    'uniform float uAtlasRows;',
    'uniform float uQuoteDim;',
    '',
    'varying vec2 vUv;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'varying float vGlowBoost;',
    'varying float vBloomMix;',
    'varying float vPartType;',
    '',
    'void main() {',
    '  float langIndex = aMeta.x;',
    '  float quadScale = aMeta.y;',
    '  float phaseDelay = aMeta.z;',
    '  float partType = aMeta.w;',
    '',
    '  // Stage 1: Coalescence (0.0s -> 6.0s)',
    '  float tStart = phaseDelay * 3.55;',
    '  float tDur = 2.35;',
    '  float k = clamp((uTimeSec - tStart) / tDur, 0.0, 1.0);',
    '  float invK = 1.0 - k;',
    '  float invK2 = invK * invK;',
    '  float coalesceEase = 1.0 - invK2 * invK2;',
    '  float remVel = invK2 * sqrt(max(0.0, invK)) * step(0.001, k) * step(k, 0.999);',
    '',
    '  // Stage 2: Bud -> Bloom morph (6.0s -> 10.0s)',
    '  float bloomDelay = phaseDelay * 0.95;',
    '  float b = clamp((uTimeSec - (6.0 + bloomDelay)) / 2.95, 0.0, 1.0);',
    '  float bloomMix = b * b * b * (b * (b * 6.0 - 15.0) + 10.0);',
    '',
    '  vec3 targetPos = mix(aBudPos, aBloomPos, bloomMix);',
    '  vec3 pos = mix(aStartPos, targetPos, coalesceEase);',
    '',
    '  // Stage 3: Gentle living breathing motion (> 10.0s)',
    '  float breathEnv = smoothstep(10.0, 11.8, uTimeSec) * step(0.5, partType);',
    '  float breath = sin(uAmbientSec * 1.15 + phaseDelay * 6.28318) * 0.015 * breathEnv;',
    '  pos.y += breath * 0.5;',
    '  pos.xz *= 1.0 + breath * 0.35;',
    '',
    '  vec3 rawTargetRight = mix(aBudRight, aBloomRight, bloomMix);',
    '  vec3 rawTargetUp = mix(aBudUp, aBloomUp, bloomMix);',
    '  vec3 targetRight = length(rawTargetRight) > 0.001 ? normalize(rawTargetRight) : vec3(1.0, 0.0, 0.0);',
    '  vec3 targetUp = length(rawTargetUp) > 0.001 ? normalize(rawTargetUp) : vec3(0.0, 1.0, 0.0);',
    '',
    '  // During arrival, smoothly orient from camera plane onto exact 3D surface tangent',
    '  vec3 rawRight = mix(uCamRight, targetRight, coalesceEase);',
    '  vec3 rawUp = mix(uCamUp, targetUp, coalesceEase);',
    '  vec3 rightVec = length(rawRight) > 0.001 ? normalize(rawRight) : uCamRight;',
    '  vec3 upVec = length(rawUp) > 0.001 ? normalize(rawUp) : uCamUp;',
    '',
    '  // Never-mirrored, never-upside-down 3D surface tangent stabilization',
    '  vec3 camOut = cross(uCamRight, uCamUp);',
    '  if (dot(cross(rightVec, upVec), camOut) < 0.0) {',
    '    rightVec = -rightVec;',
    '  }',
    '  float upScore = dot(upVec, uCamUp) + 0.28 * dot(rightVec, uCamRight) + 0.14 * dot(rightVec, uCamUp);',
    '  if (upScore < 0.0) {',
    '    rightVec = -rightVec;',
    '    upVec = -upVec;',
    '  }',
    '',
    '  float streakX = 1.0 + remVel * 2.0;',
    '  float cellAspect = (1.0 / uAtlasCols) / (1.0 / uAtlasRows);',
    '  float worldH = quadScale * 0.34;',
    '  float worldW = worldH * cellAspect * streakX;',
    '',
    '  vec3 worldPos = pos + rightVec * (aCorner.x * worldW) + upVec * (aCorner.y * worldH);',
    '  gl_Position = uViewProj * vec4(worldPos, 1.0);',
    '',
    '  float idx = floor(langIndex + 0.5);',
    '  float col = mod(idx, uAtlasCols);',
    '  float row = floor((idx + 0.1) / uAtlasCols);',
    '  float padU = 0.0022;',
    '  float padV = 0.0018;',
    '  float u0 = col / uAtlasCols + padU;',
    '  float u1 = (col + 1.0) / uAtlasCols - padU;',
    '  float v0 = row / uAtlasRows + padV;',
    '  float v1 = (row + 1.0) / uAtlasRows - padV;',
    '',
    '  // Map top (+0.5) -> v0 and bottom (-0.5) -> v1 for UNPACK_FLIP_Y_WEBGL=false',
    '  float u = mix(u0, u1, aCorner.x + 0.5);',
    '  float v = mix(v1, v0, aCorner.y + 0.5);',
    '  vUv = vec2(u, v);',
    '',
    '  float appearAlpha = smoothstep(0.0, 0.12, k);',
    '  float seedGate = (partType > 1.5 && partType < 2.5) ? smoothstep(0.14, 0.52, bloomMix) : 1.0;',
    '  float baseAlpha = (partType > 1.5 && partType < 2.5) ? 0.86 : 0.78;',
    '  float heroBoost = smoothstep(0.84, 0.96, dot(aColor, vec3(0.299, 0.587, 0.114))) * 0.16;',
    '  vAlpha = appearAlpha * seedGate * clamp(baseAlpha + heroBoost, 0.0, 0.98) * uQuoteDim;',
    '  vGlowBoost = 1.0 + remVel * 0.85;',
    '  vColor = aColor;',
    '  vBloomMix = bloomMix;',
    '  vPartType = partType;',
    '}'
  ].join('\n');

  var FRAGMENT_SHADER_SRC = [
    'precision highp float;',
    '',
    'uniform sampler2D uAtlas;',
    'uniform float uDepthPass;',
    '',
    'varying vec2 vUv;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'varying float vGlowBoost;',
    'varying float vBloomMix;',
    'varying float vPartType;',
    '',
    'void main() {',
    '  // Zero seed-disc glyphs while the golden crown bud is closed',
    '  if (vPartType > 1.5 && vPartType < 2.5 && vBloomMix < 0.10) discard;',
    '',
    '  vec4 tex = texture2D(uAtlas, vUv);',
    '  if (uDepthPass > 0.5) {',
    '    // Pass 2A: Alpha-cutout depth pre-pass for crisp 3D glyph occlusion',
    '    if (tex.a < 0.42 || vAlpha < 0.12) discard;',
    '    gl_FragColor = vec4(1.0);',
    '    return;',
    '  }',
    '',
    '  // Pass 2B: Silky smooth anti-aliased pure typography color pass',
    '  if (tex.a < 0.03) discard;',
    '  float brightnessLift = vPartType > 2.5 ? 1.18 : (vPartType > 1.5 ? 1.14 : 1.04);',
    '  vec3 litColor = min(vColor * brightnessLift * vGlowBoost, vec3(1.0));',
    '  float finalAlpha = clamp(tex.a * vAlpha * 1.08, 0.0, 0.99);',
    '  gl_FragColor = vec4(litColor, finalAlpha);',
    '}'
  ].join('\n');

  var OCCLUDER_VERTEX_SRC = [
    'precision highp float;',
    'attribute vec3 aPos;',
    'uniform mat4 uViewProj;',
    'uniform float uScale;',
    'void main() {',
    '  vec3 pivot = vec3(0.0, 0.08, 0.0);',
    '  vec3 p = pivot + (aPos - pivot) * uScale;',
    '  gl_Position = uViewProj * vec4(p, 1.0);',
    '}'
  ].join('\n');

  var OCCLUDER_FRAGMENT_SRC = [
    'precision highp float;',
    'void main() {',
    '  gl_FragColor = vec4(0.0);',
    '}'
  ].join('\n');

  var STAR_VERTEX_SRC = [
    'precision highp float;',
    'attribute vec3 aPos;',
    'attribute vec4 aStarMeta;', // [size, phase, speed, tint]
    'uniform mat4 uViewProj;',
    'uniform float uTime;',
    'uniform float uDpr;',
    'varying float vAlpha;',
    'varying float vTint;',
    'void main() {',
    '  gl_Position = uViewProj * vec4(aPos, 1.0);',
    '  gl_PointSize = aStarMeta.x * uDpr;',
    '  float twinkle = 0.5 + 0.5 * sin(uTime * aStarMeta.z + aStarMeta.y);',
    '  vAlpha = 0.16 + 0.52 * twinkle;',
    '  vTint = aStarMeta.w;',
    '}'
  ].join('\n');

  var STAR_FRAGMENT_SRC = [
    'precision highp float;',
    'varying float vAlpha;',
    'varying float vTint;',
    'void main() {',
    '  vec2 d = gl_PointCoord - vec2(0.5);',
    '  float dist = length(d);',
    '  if (dist > 0.5) discard;',
    '  float soft = smoothstep(0.5, 0.05, dist);',
    '  vec3 cSunGold = vec3(0.984, 0.827, 0.420);',
    '  vec3 cHoney = vec3(0.953, 0.663, 0.322);',
    '  vec3 cIvory = vec3(1.0, 0.973, 0.933);',
    '  vec3 col = vTint < 0.42 ? cSunGold : (vTint < 0.76 ? cHoney : cIvory);',
    '  gl_FragColor = vec4(col, soft * vAlpha);',
    '}'
  ].join('\n');

  var SHADER_PREVIEW_CODE = [
    '// Pure-Typography 3D Sunflower Shader (two-pass alpha-cutout Z-buffer)',
    'attribute vec3 aStartPos, aBudPos, aBloomPos;',
    'attribute vec4 aMeta; // [langIndex, quadScale, phaseDelay, partType]',
    'uniform float uTimeSec; // 0.0s .. 20.0s choreography',
    'uniform float uDepthPass;'
  ].join('\n');

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    var x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  function smootherstep(t) {
    var x = clamp(t, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  }

  function hash(i) {
    var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function createPerspectiveMatrix(fovRad, aspect, near, far) {
    var f = 1.0 / Math.tan(fovRad * 0.5);
    var nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function normalizeVec3(v) {
    var len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function crossVec3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function dotVec3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function createLookAtMatrix(eye, target, up) {
    var f = normalizeVec3([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    var r = normalizeVec3(crossVec3(up, f));
    var u = crossVec3(f, r);

    return {
      view: new Float32Array([
        r[0], u[0], f[0], 0,
        r[1], u[1], f[1], 0,
        r[2], u[2], f[2], 0,
        -dotVec3(r, eye), -dotVec3(u, eye), -dotVec3(f, eye), 1
      ]),
      right: r,
      up: u
    };
  }

  function multiplyMat4(a, b) {
    var out = new Float32Array(16);
    for (var col = 0; col < 4; col++) {
      var b0 = b[col * 4];
      var b1 = b[col * 4 + 1];
      var b2 = b[col * 4 + 2];
      var b3 = b[col * 4 + 3];
      out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  function compileShader(gl, type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error('Shader compile failed: ' + log);
    }
    return shader;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error('Program link failed: ' + log);
    }
    return prog;
  }

  // Crisp pure luminous white serif typography (NO dark stroke outline)
  function buildFontAtlasCanvas(languages) {
    var canvas = global.document.createElement('canvas');
    canvas.width = ATLAS_SIZE;
    canvas.height = ATLAS_SIZE;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

    var cellW = ATLAS_SIZE / ATLAS_COLS;
    var cellH = ATLAS_SIZE / ATLAS_ROWS;
    var maxTextW = cellW - 22;
    var list = Array.isArray(languages) ? languages : [];

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (var i = 0; i < Math.min(list.length, ATLAS_COLS * ATLAS_ROWS); i++) {
      var item = list[i];
      var phrase = item && item.text ? String(item.text) : 'Te amo';
      var col = i % ATLAS_COLS;
      var row = Math.floor(i / ATLAS_COLS);
      var cx = (col + 0.5) * cellW;
      var cy = (row + 0.5) * cellH;

      var fontPx = 54;
      ctx.font = '600 ' + fontPx + 'px Georgia, "Playfair Display", "Times New Roman", serif';
      var measured = ctx.measureText(phrase).width;
      if (measured > maxTextW && measured > 0) {
        fontPx = Math.max(18, Math.floor(fontPx * (maxTextW / measured)));
        ctx.font = '600 ' + fontPx + 'px Georgia, "Playfair Display", "Times New Roman", serif';
      }
      ctx.fillText(phrase, cx, cy);
    }

    return canvas;
  }

  function getCameraPoseForTime(t) {
    var keys = [
      { t: 0.0,  eye: [1.18, -0.35, 6.10], target: [0.04, -0.48, 0.0],  fov: 44 },
      { t: 3.8,  eye: [0.90, -0.12, 5.25], target: [0.03, -0.24, 0.0],  fov: 43 },
      { t: 6.0,  eye: [0.75, 0.30, 4.95],  target: [0.02, -0.02, 0.0],  fov: 43 },
      { t: 10.2, eye: [0.80, 2.45, 4.85],  target: [0.00, 0.02, 0.02],  fov: 45 },
      { t: 13.8, eye: [0.28, 2.15, 2.35],  target: [0.00, 0.05, 0.05],  fov: 44 },
      { t: 17.0, eye: [-0.75, 0.15, 5.95], target: [-0.02, -0.52, 0.0], fov: 45 },
      { t: 20.0, eye: [0.04, 5.75, 3.25],  target: [0.00, -0.32, -0.10], fov: 46 }
    ];

    if (t <= 0) return keys[0];
    if (t >= 20.0) return keys[keys.length - 1];

    var seg = 0;
    for (var i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i].t && t <= keys[i + 1].t) {
        seg = i;
        break;
      }
    }

    var k0 = keys[seg];
    var k1 = keys[seg + 1];
    var u = smootherstep((t - k0.t) / Math.max(0.001, k1.t - k0.t));

    return {
      eye: [
        lerp(k0.eye[0], k1.eye[0], u),
        lerp(k0.eye[1], k1.eye[1], u),
        lerp(k0.eye[2], k1.eye[2], u)
      ],
      target: [
        lerp(k0.target[0], k1.target[0], u),
        lerp(k0.target[1], k1.target[1], u),
        lerp(k0.target[2], k1.target[2], u)
      ],
      fov: lerp(k0.fov, k1.fov, u)
    };
  }

  function applyOrbitOffset(pose, yaw, pitch, zoom) {
    if (Math.abs(yaw) < 1e-5 && Math.abs(pitch) < 1e-5 && Math.abs(zoom - 1) < 1e-5) {
      return pose;
    }

    var dx = pose.eye[0] - pose.target[0];
    var dy = pose.eye[1] - pose.target[1];
    var dz = pose.eye[2] - pose.target[2];
    var r = Math.max(0.25, Math.hypot(dx, dy, dz) * zoom);

    var baseYaw = Math.atan2(dx, dz);
    var basePitch = Math.asin(clamp(dy / Math.max(1e-5, Math.hypot(dx, dy, dz)), -0.995, 0.995));

    var finalYaw = baseYaw + yaw;
    var finalPitch = clamp(basePitch + pitch, -1.48, 1.48);

    var cosP = Math.cos(finalPitch);
    return {
      eye: [
        pose.target[0] + r * cosP * Math.sin(finalYaw),
        pose.target[1] + r * Math.sin(finalPitch),
        pose.target[2] + r * cosP * Math.cos(finalYaw)
      ],
      target: pose.target,
      fov: pose.fov
    };
  }

  function RoseWebGLRenderer(canvas, quoteCanvas, roseGeo, languages, callbacks) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      throw new Error('RoseWebGLRenderer requires a valid WebGL canvas element.');
    }

    this.canvas = canvas;
    this.quoteCanvas = quoteCanvas || null;
    this.quoteCtx = this.quoteCanvas ? this.quoteCanvas.getContext('2d') : null;
    this.roseGeo = roseGeo || { count: 0 };
    this.languages = Array.isArray(languages) ? languages : [];
    this.callbacks = callbacks || {};

    this._timeSec = 0;
    this._ambientSec = 0;
    this._speed = 1.0;
    this._playing = false;
    this._completedNotified = false;
    this._destroyed = false;

    this._embedded = Boolean(this.callbacks.embedded);
    this._wheelEngaged = !this._embedded;
    this._onInteractNotified = false;
    this._userInteracted = false;

    this._orbitYaw = 0;
    this._orbitPitch = 0;
    this._zoomFactor = 1.0;
    this._dragging = false;
    this._lastPointer = null;
    this._pinchDist = 0;
    this._activePointers = new Map();

    this._width = 450;
    this._height = 560;
    this._dpr = 1;
    this._rafId = null;
    this._lastTs = 0;

    this._gl = null;
    this._isWebGL2 = false;
    this._instExt = null;
    this._roseProg = null;
    this._occluderProg = null;
    this._starProg = null;
    this._atlasTex = null;
    this._buffers = {};
    this._occluderIndexCount = 0;

    this._initWebGL();
    this._bindEvents();
    this.resize();
  }

  RoseWebGLRenderer.prototype._initWebGL = function () {
    var attrs = {
      alpha: false,
      antialias: true,
      depth: true,
      preserveDrawingBuffer: true
    };
    var gl = this.canvas.getContext('webgl2', attrs);
    var isWebGL2 = Boolean(gl);
    if (!gl) {
      gl = this.canvas.getContext('webgl', attrs) || this.canvas.getContext('experimental-webgl', attrs);
    }
    if (!gl) {
      throw new Error('WebGL is not supported in this browser.');
    }

    var instExt = null;
    if (!isWebGL2) {
      instExt = gl.getExtension('ANGLE_instanced_arrays');
      if (!instExt) {
        throw new Error('ANGLE_instanced_arrays is required for WebGL1 instanced rendering.');
      }
    }

    this._gl = gl;
    this._isWebGL2 = isWebGL2;
    this._instExt = instExt;

    this._roseProg = createProgram(gl, VERTEX_SHADER_SRC, FRAGMENT_SHADER_SRC);
    this._occluderProg = createProgram(gl, OCCLUDER_VERTEX_SRC, OCCLUDER_FRAGMENT_SRC);
    this._starProg = createProgram(gl, STAR_VERTEX_SRC, STAR_FRAGMENT_SRC);

    this._cacheLocations();
    this._uploadAtlas();
    this._uploadGeometry();
    this._uploadOccluder();
    this._uploadStars();

    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  };

  RoseWebGLRenderer.prototype._cacheLocations = function () {
    var gl = this._gl;
    var rp = this._roseProg;
    this._rLoc = {
      aCorner: gl.getAttribLocation(rp, 'aCorner'),
      aStartPos: gl.getAttribLocation(rp, 'aStartPos'),
      aBudPos: gl.getAttribLocation(rp, 'aBudPos'),
      aBloomPos: gl.getAttribLocation(rp, 'aBloomPos'),
      aBudRight: gl.getAttribLocation(rp, 'aBudRight'),
      aBudUp: gl.getAttribLocation(rp, 'aBudUp'),
      aBloomRight: gl.getAttribLocation(rp, 'aBloomRight'),
      aBloomUp: gl.getAttribLocation(rp, 'aBloomUp'),
      aColor: gl.getAttribLocation(rp, 'aColor'),
      aMeta: gl.getAttribLocation(rp, 'aMeta'),
      uViewProj: gl.getUniformLocation(rp, 'uViewProj'),
      uCamRight: gl.getUniformLocation(rp, 'uCamRight'),
      uCamUp: gl.getUniformLocation(rp, 'uCamUp'),
      uTimeSec: gl.getUniformLocation(rp, 'uTimeSec'),
      uAmbientSec: gl.getUniformLocation(rp, 'uAmbientSec'),
      uAtlasCols: gl.getUniformLocation(rp, 'uAtlasCols'),
      uAtlasRows: gl.getUniformLocation(rp, 'uAtlasRows'),
      uQuoteDim: gl.getUniformLocation(rp, 'uQuoteDim'),
      uDepthPass: gl.getUniformLocation(rp, 'uDepthPass'),
      uAtlas: gl.getUniformLocation(rp, 'uAtlas')
    };

    var op = this._occluderProg;
    this._oLoc = {
      aPos: gl.getAttribLocation(op, 'aPos'),
      uViewProj: gl.getUniformLocation(op, 'uViewProj'),
      uScale: gl.getUniformLocation(op, 'uScale')
    };

    var sp = this._starProg;
    this._sLoc = {
      aPos: gl.getAttribLocation(sp, 'aPos'),
      aStarMeta: gl.getAttribLocation(sp, 'aStarMeta'),
      uViewProj: gl.getUniformLocation(sp, 'uViewProj'),
      uTime: gl.getUniformLocation(sp, 'uTime'),
      uDpr: gl.getUniformLocation(sp, 'uDpr')
    };
  };

  RoseWebGLRenderer.prototype._uploadAtlas = function () {
    var gl = this._gl;
    var atlasCanvas = buildFontAtlasCanvas(this.languages);
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);

    var aniso =
      gl.getExtension('EXT_texture_filter_anisotropic') ||
      gl.getExtension('MOZ_EXT_texture_filter_anisotropic') ||
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    if (aniso) {
      var maxAniso = Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4);
      gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
    }

    this._atlasTex = tex;
  };

  RoseWebGLRenderer.prototype._createBuffer = function (data) {
    var gl = this._gl;
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  };

  RoseWebGLRenderer.prototype._uploadGeometry = function () {
    var g = this.roseGeo;
    var quadVerts = new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]);

    this._buffers.quad = this._createBuffer(quadVerts);
    this._buffers.startPos = this._createBuffer(g.startPos || new Float32Array(0));
    this._buffers.budPos = this._createBuffer(g.budPos || new Float32Array(0));
    this._buffers.bloomPos = this._createBuffer(g.bloomPos || new Float32Array(0));
    this._buffers.budRight = this._createBuffer(g.budRight || new Float32Array(0));
    this._buffers.budUp = this._createBuffer(g.budUp || new Float32Array(0));
    this._buffers.bloomRight = this._createBuffer(g.bloomRight || new Float32Array(0));
    this._buffers.bloomUp = this._createBuffer(g.bloomUp || new Float32Array(0));
    this._buffers.color = this._createBuffer(g.color || new Float32Array(0));
    this._buffers.meta = this._createBuffer(g.meta || new Float32Array(0));
  };

  RoseWebGLRenderer.prototype._uploadOccluder = function () {
    var occ = this.roseGeo && this.roseGeo.depthOccluder;
    if (!occ || !occ.indices || !occ.indices.length) {
      this._occluderIndexCount = 0;
      return;
    }
    var gl = this._gl;
    this._buffers.occPos = this._createBuffer(occ.bloomPos);
    var ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, occ.indices, gl.STATIC_DRAW);
    this._buffers.occIndices = ib;
    this._occluderIndexCount = occ.indices.length;
  };

  RoseWebGLRenderer.prototype._uploadStars = function () {
    var pos = new Float32Array(STAR_COUNT * 3);
    var meta = new Float32Array(STAR_COUNT * 4);
    for (var i = 0; i < STAR_COUNT; i++) {
      var theta = hash(i * 4 + 1) * Math.PI * 2;
      var phi = Math.acos(2 * hash(i * 4 + 2) - 1);
      var r = 3.6 + hash(i * 4 + 3) * 8.0;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) - 0.3;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      meta[i * 4] = 1.1 + hash(i * 6 + 1) * 2.2;
      meta[i * 4 + 1] = hash(i * 6 + 2) * Math.PI * 2;
      meta[i * 4 + 2] = 0.8 + hash(i * 6 + 3) * 1.8;
      meta[i * 4 + 3] = hash(i * 6 + 4);
    }
    this._buffers.starPos = this._createBuffer(pos);
    this._buffers.starMeta = this._createBuffer(meta);
  };

  RoseWebGLRenderer.prototype._bindAttrib = function (loc, buf, size, divisor) {
    if (loc < 0 || !buf) return;
    var gl = this._gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    if (this._isWebGL2) {
      gl.vertexAttribDivisor(loc, divisor);
    } else if (this._instExt) {
      this._instExt.vertexAttribDivisorANGLE(loc, divisor);
    }
  };

  RoseWebGLRenderer.prototype._resetDivisors = function (locs) {
    for (var i = 0; i < locs.length; i++) {
      var loc = locs[i];
      if (loc < 0) continue;
      if (this._isWebGL2) {
        this._gl.vertexAttribDivisor(loc, 0);
      } else if (this._instExt) {
        this._instExt.vertexAttribDivisorANGLE(loc, 0);
      }
      this._gl.disableVertexAttribArray(loc);
    }
  };

  RoseWebGLRenderer.prototype._bindEvents = function () {
    var self = this;

    this._onPointerDown = function (e) {
      if (self._destroyed) return;
      if (self._embedded) {
        self._wheelEngaged = true;
      }
      self._activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (self._activePointers.size === 1) {
        self._dragging = true;
        self._lastPointer = { x: e.clientX, y: e.clientY };
        self.canvas.style.cursor = 'grabbing';
      } else if (self._activePointers.size === 2) {
        self._dragging = false;
        self._pinchDist = self._getPinchDistance();
      }
      if (typeof self.canvas.setPointerCapture === 'function') {
        try {
          self.canvas.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
    };

    this._onPointerMove = function (e) {
      if (self._destroyed || !self._activePointers.has(e.pointerId)) return;
      self._activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (self._activePointers.size === 2) {
        var newDist = self._getPinchDistance();
        if (self._pinchDist > 0 && newDist > 0) {
          self._zoomFactor = clamp(self._zoomFactor * (self._pinchDist / newDist), 0.35, 2.5);
          self._pinchDist = newDist;
          self._notifyInteract();
          if (!self._playing) self._render();
        }
        return;
      }

      if (!self._dragging || !self._lastPointer) return;
      var dx = e.clientX - self._lastPointer.x;
      var dy = e.clientY - self._lastPointer.y;
      self._lastPointer = { x: e.clientX, y: e.clientY };

      self._orbitYaw -= dx * 0.0075;
      self._orbitPitch = clamp(self._orbitPitch + dy * 0.006, -1.25, 1.25);
      self._notifyInteract();
      if (!self._playing) self._render();
    };

    this._onPointerUp = function (e) {
      if (self._destroyed) return;
      self._activePointers.delete(e.pointerId);
      if (self._activePointers.size < 2) {
        self._pinchDist = 0;
      }
      if (self._activePointers.size === 0) {
        self._dragging = false;
        self._lastPointer = null;
        self.canvas.style.cursor = 'grab';
      }
    };

    this._onPointerLeave = function () {
      if (self._embedded && !self._dragging) {
        self._wheelEngaged = false;
      }
    };

    this._onWheel = function (e) {
      if (self._destroyed) return;
      if (self._embedded && !e.ctrlKey && !self._wheelEngaged) {
        return;
      }
      e.preventDefault();
      var delta = clamp(e.deltaY, -120, 120);
      self._zoomFactor = clamp(self._zoomFactor * (1 + delta * 0.0012), 0.35, 2.5);
      self._notifyInteract();
      if (!self._playing) self._render();
    };

    this._onContextLost = function (e) {
      e.preventDefault();
      self._playing = false;
      self._stopLoop();
      if (typeof self.callbacks.onContextLost === 'function') {
        self.callbacks.onContextLost(e);
      }
    };

    this._onWindowResize = function () {
      if (!self._destroyed) self.resize();
    };

    this.canvas.style.cursor = 'grab';
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);

    if (typeof global.addEventListener === 'function') {
      global.addEventListener('resize', this._onWindowResize);
    }

    if (typeof global.ResizeObserver === 'function') {
      var target = this.canvas.parentElement || this.canvas;
      this._resizeObserver = new global.ResizeObserver(function () {
        if (!self._destroyed) self.resize();
      });
      this._resizeObserver.observe(target);
    }
  };

  RoseWebGLRenderer.prototype._notifyInteract = function () {
    this._userInteracted = true;
    if (!this._onInteractNotified) {
      this._onInteractNotified = true;
      if (typeof this.callbacks.onInteract === 'function') {
        this.callbacks.onInteract();
      }
    }
  };

  RoseWebGLRenderer.prototype._getPinchDistance = function () {
    var pts = Array.from(this._activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  };

  RoseWebGLRenderer.prototype._computeSentenceCount = function (t) {
    var total = this.roseGeo.count || 7600;
    if (t <= 0) return Math.round(total * 0.05);
    if (t < 6.0) return Math.round(lerp(total * 0.05, total * 0.96, Math.pow(smoothstep(t / 6.0), 0.85)));
    if (t < 10.0) return Math.round(lerp(total * 0.96, total, smoothstep((t - 6.0) / 4.0)));
    return total;
  };

  RoseWebGLRenderer.prototype._computeActivePhase = function (t) {
    if (t < 2.4) return 'stem';
    if (t < 6.0) return 'bud';
    return 'bloom';
  };

  RoseWebGLRenderer.prototype._emitFrame = function () {
    if (typeof this.callbacks.onFrame === 'function') {
      var clampedT = clamp(this._timeSec, 0, DURATION_SEC);
      this.callbacks.onFrame({
        timeSec: clampedT,
        progress: clampedT / DURATION_SEC,
        sentenceCount: this._computeSentenceCount(clampedT),
        activePhase: this._computeActivePhase(clampedT),
        isComplete: clampedT >= DURATION_SEC
      });
    }
  };

  RoseWebGLRenderer.prototype._drawQuotes = function () {
    var ctx = this.quoteCtx;
    var qc = this.quoteCanvas;
    if (!ctx || !qc) return;
    ctx.save();
    ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    ctx.clearRect(0, 0, this._width, this._height);
    ctx.restore();
  };

  RoseWebGLRenderer.prototype._drawWordInstanced = function (count) {
    if (this._isWebGL2) {
      this._gl.drawArraysInstanced(this._gl.TRIANGLE_STRIP, 0, 4, count);
    } else {
      this._instExt.drawArraysInstancedANGLE(this._gl.TRIANGLE_STRIP, 0, 4, count);
    }
  };

  RoseWebGLRenderer.prototype._render = function () {
    var gl = this._gl;
    if (!gl || this._destroyed) return;

    var t = clamp(this._timeSec, 0, DURATION_SEC);
    var rawPose = getCameraPoseForTime(t);
    var pose = applyOrbitOffset(rawPose, this._orbitYaw, this._orbitPitch, this._zoomFactor);

    var aspect = Math.max(0.2, this._width / Math.max(1, this._height));
    var fovDeg = aspect < 1.0 ? pose.fov * clamp(Math.pow(1.0 / aspect, 0.34), 1.0, 1.28) : pose.fov;
    var proj = createPerspectiveMatrix((fovDeg * Math.PI) / 180, aspect, 0.05, 60.0);
    var cam = createLookAtMatrix(pose.eye, pose.target, [0, 1, 0]);
    var viewProj = multiplyMat4(proj, cam.view);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.colorMask(true, true, true, true);
    gl.depthMask(true);
    gl.clearColor(0.071, 0.039, 0.063, 1.0);
    gl.clearDepth(1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Pass 1: Background stars (no depth test)
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this._starProg);
    this._bindAttrib(this._sLoc.aPos, this._buffers.starPos, 3, 0);
    this._bindAttrib(this._sLoc.aStarMeta, this._buffers.starMeta, 4, 0);
    gl.uniformMatrix4fv(this._sLoc.uViewProj, false, viewProj);
    gl.uniform1f(this._sLoc.uTime, this._ambientSec);
    gl.uniform1f(this._sLoc.uDpr, this._dpr);
    gl.drawArrays(gl.POINTS, 0, STAR_COUNT);
    this._resetDivisors([this._sLoc.aPos, this._sLoc.aStarMeta]);

    // Pass 2: 100% Pure-Typography Two-Pass Alpha-Cutout Hardware Z-Buffer
    // Pass 2A.0: invisible depth-only inset seed-dome occluder (colorMask OFF, zero painted pixels)
    // Blocks green stem/leaves peeking through transparent gaps between brown seed words from the front,
    // while BACK-face culling leaves the rear calyx 100% visible when orbiting behind.
    if (this._occluderIndexCount > 0 && this._occluderProg && this._buffers.occIndices && t >= 6.4) {
      var occScale = smoothstep((t - 6.4) / 1.8);
      if (occScale > 0.05) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(true);
        gl.colorMask(false, false, false, false);
        gl.disable(gl.BLEND);
        gl.enable(gl.CULL_FACE);
        gl.frontFace(gl.CCW);
        gl.cullFace(gl.BACK);

        gl.useProgram(this._occluderProg);
        this._bindAttrib(this._oLoc.aPos, this._buffers.occPos, 3, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._buffers.occIndices);
        gl.uniformMatrix4fv(this._oLoc.uViewProj, false, viewProj);
        gl.uniform1f(this._oLoc.uScale, occScale);
        gl.drawElements(gl.TRIANGLES, this._occluderIndexCount, gl.UNSIGNED_SHORT, 0);
        this._resetDivisors([this._oLoc.aPos]);
        gl.disable(gl.CULL_FACE);
      }
    }

    var count = this.roseGeo.count || 0;
    if (count > 0) {
      gl.useProgram(this._roseProg);
      this._bindAttrib(this._rLoc.aCorner, this._buffers.quad, 2, 0);
      this._bindAttrib(this._rLoc.aStartPos, this._buffers.startPos, 3, 1);
      this._bindAttrib(this._rLoc.aBudPos, this._buffers.budPos, 3, 1);
      this._bindAttrib(this._rLoc.aBloomPos, this._buffers.bloomPos, 3, 1);
      this._bindAttrib(this._rLoc.aBudRight, this._buffers.budRight, 3, 1);
      this._bindAttrib(this._rLoc.aBudUp, this._buffers.budUp, 3, 1);
      this._bindAttrib(this._rLoc.aBloomRight, this._buffers.bloomRight, 3, 1);
      this._bindAttrib(this._rLoc.aBloomUp, this._buffers.bloomUp, 3, 1);
      this._bindAttrib(this._rLoc.aColor, this._buffers.color, 3, 1);
      this._bindAttrib(this._rLoc.aMeta, this._buffers.meta, 4, 1);

      gl.uniformMatrix4fv(this._rLoc.uViewProj, false, viewProj);
      gl.uniform3fv(this._rLoc.uCamRight, cam.right);
      gl.uniform3fv(this._rLoc.uCamUp, cam.up);
      gl.uniform1f(this._rLoc.uTimeSec, t);
      gl.uniform1f(this._rLoc.uAmbientSec, this._ambientSec);
      gl.uniform1f(this._rLoc.uAtlasCols, ATLAS_COLS);
      gl.uniform1f(this._rLoc.uAtlasRows, ATLAS_ROWS);
      gl.uniform1f(this._rLoc.uQuoteDim, 1.0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this._atlasTex);
      gl.uniform1i(this._rLoc.uAtlas, 0);

      // Pass 2A: Word Depth Pre-Pass (colorMask off, depthMask on, tex.a >= 0.42)
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.colorMask(false, false, false, false);
      gl.disable(gl.BLEND);
      gl.uniform1f(this._rLoc.uDepthPass, 1.0);
      this._drawWordInstanced(count);

      // Pass 2B: Word Smooth Color Pass (colorMask on, depthMask off, silky anti-aliased blend)
      gl.colorMask(true, true, true, true);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(this._rLoc.uDepthPass, 0.0);
      this._drawWordInstanced(count);

      this._resetDivisors([
        this._rLoc.aCorner, this._rLoc.aStartPos,
        this._rLoc.aBudPos, this._rLoc.aBloomPos,
        this._rLoc.aBudRight, this._rLoc.aBudUp,
        this._rLoc.aBloomRight, this._rLoc.aBloomUp,
        this._rLoc.aColor, this._rLoc.aMeta
      ]);
    }

    this._drawQuotes();
  };

  RoseWebGLRenderer.prototype._startLoop = function () {
    if (this._rafId !== null || this._destroyed) return;
    var self = this;
    this._lastTs = performance.now();

    function tick(ts) {
      if (self._destroyed || !self._playing) {
        self._rafId = null;
        return;
      }

      var dt = clamp((ts - self._lastTs) * 0.001, 0, 0.05);
      self._lastTs = ts;
      self._ambientSec += dt;

      if (self._timeSec < DURATION_SEC) {
        self._timeSec = Math.min(DURATION_SEC, self._timeSec + dt * self._speed);
        self._emitFrame();
        if (self._timeSec >= DURATION_SEC && !self._completedNotified) {
          self._completedNotified = true;
        }
      } else if (!self._dragging && !self._userInteracted) {
        self._orbitYaw = Math.sin((self._ambientSec - DURATION_SEC) * 0.45) * 0.26;
      }

      self._render();
      self._rafId = global.requestAnimationFrame(tick);
    }

    this._rafId = global.requestAnimationFrame(tick);
  };

  RoseWebGLRenderer.prototype._stopLoop = function () {
    if (this._rafId !== null) {
      global.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  };

  RoseWebGLRenderer.prototype.play = function () {
    if (this._destroyed) return;
    this._playing = true;
    this._startLoop();
  };

  RoseWebGLRenderer.prototype.pause = function () {
    this._playing = false;
    this._stopLoop();
    this._render();
  };

  RoseWebGLRenderer.prototype.replay = function () {
    if (this._destroyed) return;
    this._timeSec = 0;
    this._ambientSec = 0;
    this._completedNotified = false;
    this.resetCamera();
    this._playing = true;
    this._emitFrame();
    this._render();
    this._startLoop();
  };

  RoseWebGLRenderer.prototype.setTime = function (sec) {
    if (this._destroyed) return;
    var next = clamp(typeof sec === 'number' && isFinite(sec) ? sec : 0, 0, DURATION_SEC);
    this._timeSec = next;
    this._ambientSec = next;
    this._completedNotified = next >= DURATION_SEC;
    this._emitFrame();
    this._render();
  };

  RoseWebGLRenderer.prototype.getTime = function () {
    return this._timeSec;
  };

  RoseWebGLRenderer.prototype.setSpeed = function (mult) {
    if (typeof mult === 'number' && isFinite(mult) && mult > 0) {
      this._speed = clamp(mult, 0.1, 8);
    }
  };

  RoseWebGLRenderer.prototype.isPlaying = function () {
    return this._playing;
  };

  RoseWebGLRenderer.prototype.resetCamera = function () {
    this._orbitYaw = 0;
    this._orbitPitch = 0;
    this._zoomFactor = 1.0;
    if (!this._playing) this._render();
  };

  RoseWebGLRenderer.prototype.resize = function () {
    if (this._destroyed) return;
    var host = this.canvas.parentElement || this.canvas;
    var rect = this.canvas.getBoundingClientRect();
    var cssW = rect.width || (host ? host.clientWidth : 0) || global.innerWidth || 450;
    var cssH = rect.height || (host ? host.clientHeight : 0) || global.innerHeight || 560;

    if (cssW < 10) cssW = 320;
    if (cssH < 10) cssH = 320;

    var dpr = clamp(global.devicePixelRatio || 1, 1, 2.25);
    var pxW = Math.round(cssW * dpr);
    var pxH = Math.round(cssH * dpr);

    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
    if (this.quoteCanvas && (this.quoteCanvas.width !== pxW || this.quoteCanvas.height !== pxH)) {
      this.quoteCanvas.width = pxW;
      this.quoteCanvas.height = pxH;
    }

    this._width = cssW;
    this._height = cssH;
    this._dpr = dpr;
    this._render();
  };

  RoseWebGLRenderer.prototype.destroy = function () {
    if (this._destroyed) return;
    this._destroyed = true;
    this._playing = false;
    this._stopLoop();

    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
    if (typeof global.removeEventListener === 'function') {
      global.removeEventListener('resize', this._onWindowResize);
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }

    var gl = this._gl;
    if (gl) {
      if (this._atlasTex) gl.deleteTexture(this._atlasTex);
      if (this._roseProg) gl.deleteProgram(this._roseProg);
      if (this._occluderProg) gl.deleteProgram(this._occluderProg);
      if (this._starProg) gl.deleteProgram(this._starProg);
      for (var k in this._buffers) {
        if (Object.prototype.hasOwnProperty.call(this._buffers, k) && this._buffers[k]) {
          gl.deleteBuffer(this._buffers[k]);
        }
      }
    }
    this._buffers = {};
    this._activePointers.clear();
  };

  global.RosaLove = global.RosaLove || {};
  global.RosaLove.RoseWebGLRenderer = RoseWebGLRenderer;
  global.RosaLove.SHADER_PREVIEW_CODE = SHADER_PREVIEW_CODE;
})(typeof window !== 'undefined' ? window : globalThis);
