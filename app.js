(() => {
  'use strict';

  const canvas = document.getElementById('cinema');
  const intro = document.getElementById('intro');
  const skipButton = document.getElementById('skip-intro');
  const count = document.getElementById('intro-count');
  const status = document.getElementById('intro-status');
  const meter = document.getElementById('intro-meter');
  const pulseLens = document.getElementById('pulse-lens');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    start: performance.now(),
    duration: 3550,
    progress: reduceMotion ? 1 : 0,
    completed: reduceMotion,
    pulseTriggered: false,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    scroll: 0,
    visible: true,
  };

  function finishIntro() {
    if (state.completed) return;
    state.completed = true;
    state.progress = 1;
    document.body.classList.remove('is-intro');
    document.body.classList.add('is-ready');
    intro.classList.add('is-hidden');
    intro.setAttribute('aria-hidden', 'true');
  }

  if (reduceMotion) {
    document.body.classList.remove('is-intro');
    document.body.classList.add('is-ready');
    intro.classList.add('is-hidden');
  }

  skipButton.addEventListener('click', finishIntro);
  document.querySelector('.skip-link').addEventListener('click', finishIntro);

  window.addEventListener('pointermove', (event) => {
    state.targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
    state.targetMouseY = -((event.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  window.addEventListener('scroll', () => {
    state.scroll = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    state.visible = document.visibilityState === 'visible';
  });

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: true,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });

  if (!gl) {
    canvas.style.background = 'radial-gradient(circle at 67% 38%, #433558 0%, #161322 28%, #050507 72%)';
    window.setTimeout(finishIntro, reduceMotion ? 0 : 2500);
    return;
  }

  const fullVertex = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main() {
      vUv = aPosition * .5 + .5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const fullFragment = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform float uIntro;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + 1.0), f.x), f.y);
    }
    float fbm(vec2 p) {
      float value = 0.0, amp = .5;
      mat2 r = mat2(.80, .60, -.60, .80);
      for (int i = 0; i < 5; i++) {
        value += noise(p) * amp;
        p = r * p * 2.02 + 10.3;
        amp *= .5;
      }
      return value;
    }
    float easeOutExpo(float x) { return x >= 1.0 ? 1.0 : 1.0 - pow(2.0, -10.0 * x); }

    void main() {
      vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / uResolution.y;
      float hero = smoothstep(.72, .96, uIntro);
      float pulse = exp(-pow((uIntro - .535) / .018, 2.0));
      float diveIn = smoothstep(.565, .705, uIntro);
      float diveOut = smoothstep(.735, .875, uIntro);
      float dive = diveIn * (1.0 - diveOut);

      float radius = length(uv);
      vec2 dir = normalize(uv + vec2(.0001));
      uv *= 1.0 + radius * radius * dive * .22;
      uv += dir * sin(radius * 34.0 - uTime * 19.0) * pulse * .008;

      vec3 col = vec3(.006, .006, .010);
      vec2 p1 = uv - vec2(.68 + sin(uTime * .07) * .07, .10);
      vec2 p2 = uv - vec2(-.30, -.38 + cos(uTime * .08) * .05);
      vec2 p3 = uv - vec2(.02, .58);
      col += vec3(.30, .20, .47) * exp(-dot(p1, p1) * 1.22) * hero;
      col += vec3(.07, .27, .46) * exp(-dot(p2, p2) * 1.72) * hero;
      col += vec3(.48, .20, .34) * exp(-dot(p3, p3) * 2.55) * hero * .48;
      col += vec3(.075, .055, .115) * fbm(uv * 1.15 + vec2(uTime * .010, -uTime * .008)) * hero;

      float diagonal = exp(-pow(abs(uv.y + uv.x * .20 - .01), 2.0) * 72.0);
      col += vec3(.26, .19, .40) * diagonal * hero * .34;

      float streaks = pow(max(0.0, sin(atan(uv.y, uv.x) * 18.0 + radius * 17.0 - uTime * 7.0)), 18.0);
      col += vec3(.44, .35, .76) * streaks * dive * exp(-radius * .82) * .62;

      col += pulse * vec3(1.15, 1.02, 1.36) * exp(-radius * radius * 2.0) * 1.5;
      col += dive * vec3(.34, .28, .58) * exp(-abs(radius - .42) * 15.0) * .35;

      float gridX = smoothstep(.992, 1.0, cos((uv.x + uTime * .0015) * 28.0));
      float gridY = smoothstep(.995, 1.0, cos((uv.y - uTime * .001) * 24.0));
      col += (gridX + gridY) * vec3(.018, .017, .032) * hero;

      float vignette = 1.0 - smoothstep(.35, 1.75, length(uv * .64));
      col *= mix(.47, 1.0, vignette);
      col = vec3(1.0) - exp(-col * 1.08);
      col += (hash21(gl_FragCoord.xy + uTime * 55.0) - .5) * .014;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const logoVertex = `
    precision highp float;
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute float aPiece;
    uniform mat4 uViewProjection;
    uniform float uTime;
    uniform float uIntro;
    uniform vec2 uMouse;
    uniform float uScroll;
    uniform float uAspect;
    uniform float uTrail;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying float vPiece;
    varying float vPulse;
    varying float vDive;
    varying float vHero;

    float hash11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
    float easeInOut(float x) { return x < .5 ? 4.0*x*x*x : 1.0 - pow(-2.0*x + 2.0, 3.0) / 2.0; }
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    vec3 rotateXYZ(vec3 p, vec3 r) { p.yz = rot(r.x) * p.yz; p.xz = rot(r.y) * p.xz; p.xy = rot(r.z) * p.xy; return p; }

    void main() {
      float assembly = easeInOut(smoothstep(.045, .365, uIntro));
      float compress = smoothstep(.405, .495, uIntro) * (1.0 - smoothstep(.495, .535, uIntro));
      float pulse = exp(-pow((uIntro - .535) / .018, 2.0));
      float diveIn = smoothstep(.565, .705, uIntro);
      float diveOut = smoothstep(.735, .875, uIntro);
      float dive = diveIn * (1.0 - diveOut);
      float hero = smoothstep(.82, .97, uIntro);

      float ringPiece = step(aPiece, 4.5);
      float sequence = ringPiece > .5 ? aPiece : (aPiece - 10.0) + 4.0;
      float angle = sequence * 1.31 + .45;
      vec3 approach = vec3(cos(angle) * 2.05, sin(angle) * 1.55, mix(-2.9, 2.4, hash11(sequence + 7.0)));
      vec3 pieceRot = vec3(
        (hash11(sequence + 11.0) - .5) * 1.45,
        (hash11(sequence + 17.0) - .5) * 1.75,
        (hash11(sequence + 23.0) - .5) * 1.25
      );

      vec3 p = rotateXYZ(aPosition, pieceRot * (1.0 - assembly)) + approach * (1.0 - assembly);
      vec3 n = rotateXYZ(aNormal, pieceRot * (1.0 - assembly));

      float centerPiece = step(9.5, aPiece);
      p.z -= centerPiece * compress * .12;
      p.xy *= 1.0 - compress * .035;

      vec3 introRotation = vec3(mix(.46, -.05, assembly), mix(-.92, .14, assembly), mix(-.22, .015, assembly));
      vec3 heroRotation = vec3(-.24 + uMouse.y * .07, .54 + uTime * .045 + uMouse.x * .10, -.09 + sin(uTime * .18) * .026);
      vec3 rotation = mix(introRotation, heroRotation, hero);

      float landscape = step(1.0, uAspect);
      vec3 heroPosition = vec3(mix(.52, 1.22, landscape), .05 + uMouse.y * .07, -.12);
      vec3 position = mix(vec3(0.0, .02, 0.0), heroPosition, hero);

      float introScale = mix(.64, 1.0, assembly) * (1.0 - compress * .085 + pulse * .035);
      float heroScale = mix(1.02, 1.42, landscape) * (1.0 - uScroll * .15);
      float scale = mix(introScale, heroScale, hero);
      scale *= 1.0 + dive * uTrail * .13;

      p = rotateXYZ(p, rotation) * scale + position;
      n = normalize(rotateXYZ(n, rotation));
      p.z -= dive * uTrail * .16;

      vWorld = p;
      vNormal = n;
      vPiece = aPiece;
      vPulse = pulse;
      vDive = dive;
      vHero = hero;
      gl_Position = uViewProjection * vec4(p, 1.0);
    }
  `;

  const logoFragment = `
    precision highp float;
    uniform vec3 uCamera;
    uniform float uTime;
    uniform float uIntro;
    uniform float uTrail;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying float vPiece;
    varying float vPulse;
    varying float vDive;
    varying float vHero;

    float sat(float x) { return clamp(x, 0.0, 1.0); }
    vec3 environment(vec3 d) {
      vec3 c = vec3(.018, .016, .028);
      c += vec3(.31, .23, .48) * pow(sat(1.0 - abs(d.y)), 2.5);
      c += vec3(.10, .34, .57) * pow(sat(d.x * .5 + .5), 3.8);
      c += vec3(.54, .23, .39) * pow(sat(-d.x * .5 + .5), 5.0) * .60;
      c += vec3(.94, .91, 1.0) * pow(sat(d.y * .5 + .5), 13.0) * .52;
      c += pow(.5 + .5 * sin(d.x * 8.0 + d.y * 7.0 + uTime * .16), 20.0) * vec3(.23, .18, .32);
      return c;
    }

    void main() {
      vec3 n = normalize(vNormal);
      vec3 viewDir = normalize(uCamera - vWorld);
      float ndv = sat(dot(n, viewDir));
      float fres = pow(1.0 - ndv, 3.0);
      vec3 ref = reflect(-viewDir, n);
      float pieceTone = .83 + .17 * sin(vPiece * 2.37 + .4);
      vec3 material = mix(vec3(.024, .021, .034), environment(ref), .79) * pieceTone;

      vec3 key = normalize(vec3(-.65, .88, 1.0));
      vec3 fill = normalize(vec3(.82, -.15, .55));
      material += pow(sat(dot(n, key)), 1.3) * vec3(.84, .77, 1.0) * .46;
      material += pow(sat(dot(n, fill)), 2.2) * vec3(.24, .50, .82) * .30;
      material += fres * vec3(.76, .68, 1.0) * 1.58;
      material += vPulse * vec3(3.0, 2.75, 3.5) * (.52 + fres * 1.6);
      material += vHero * vec3(.10, .08, .16) * (1.0 - ndv);
      material = vec3(1.0) - exp(-material * 1.22);

      float introVisible = 1.0 - smoothstep(.69, .805, uIntro);
      float heroVisible = smoothstep(.835, .965, uIntro);
      float baseAlpha = max(introVisible, heroVisible);
      if (uTrail > .5) {
        float trailAlpha = vDive * (1.0 - uTrail * .20) * .13;
        gl_FragColor = vec4(vec3(.60, .50, 1.0) * (fres + .18), trailAlpha);
      } else {
        gl_FragColor = vec4(material, baseAlpha);
      }
    }
  `;

  const panelVertex = `
    precision highp float;
    attribute vec3 aPosition;
    attribute vec2 aUv;
    attribute float aPanel;
    uniform mat4 uViewProjection;
    uniform float uTime;
    uniform float uIntro;
    uniform vec2 uMouse;
    uniform float uScroll;
    uniform float uAspect;
    varying vec2 vUv;
    varying float vPanel;
    varying float vReveal;

    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    vec3 rotateXYZ(vec3 p, vec3 r) { p.yz = rot(r.x) * p.yz; p.xz = rot(r.y) * p.xz; p.xy = rot(r.z) * p.xy; return p; }

    void main() {
      float reveal = smoothstep(.76, .96, uIntro);
      float landscape = step(1.0, uAspect);
      vec3 p = aPosition;
      vec3 position;
      vec3 rotation;
      vec2 scale;

      if (aPanel < .5) {
        position = vec3(mix(.10, .38, landscape), .48, -1.08);
        rotation = vec3(-.06, -.44 + uMouse.x * .035, .08);
        scale = vec2(mix(1.32, 1.75, landscape), mix(.80, 1.00, landscape));
      } else if (aPanel < 1.5) {
        position = vec3(mix(-.42, -.20, landscape), -.62 - uScroll * .08, -.58);
        rotation = vec3(.05, .34 + uMouse.x * .025, -.105);
        scale = vec2(mix(.88, 1.25, landscape), mix(.56, .74, landscape));
      } else {
        position = vec3(mix(.70, 1.62, landscape), -.42 + uScroll * .06, -.82);
        rotation = vec3(-.04, -.30, .12);
        scale = vec2(mix(.78, 1.02, landscape), mix(.47, .61, landscape));
      }

      p.xy *= scale;
      p = rotateXYZ(p, rotation);
      p += position;
      p.z -= (1.0 - reveal) * 5.0;
      p.xy *= mix(.45, 1.0, reveal);

      vUv = aUv;
      vPanel = aPanel;
      vReveal = reveal;
      gl_Position = uViewProjection * vec4(p, 1.0);
    }
  `;

  const panelFragment = `
    precision highp float;
    uniform float uTime;
    varying vec2 vUv;
    varying float vPanel;
    varying float vReveal;

    float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float roundedBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

    void main() {
      vec2 uv = vUv;
      vec2 p = uv * 2.0 - 1.0;
      float mask = 1.0 - smoothstep(-.005, .018, roundedBox(p, vec2(.985, .975), .035));
      float edge = 1.0 - smoothstep(.0, .012, abs(roundedBox(p, vec2(.97, .955), .035)));
      vec3 col = vec3(.018, .017, .026);

      if (vPanel < .5) {
        float orb = exp(-dot(p - vec2(.36, .02), p - vec2(.36, .02)) * 2.3);
        float glow = exp(-dot(p - vec2(-.30, -.35), p - vec2(-.30, -.35)) * 2.0);
        col += vec3(.37, .25, .56) * orb;
        col += vec3(.10, .37, .58) * glow;
        col += vec3(.47, .20, .34) * exp(-dot(p - vec2(.02, .72), p - vec2(.02, .72)) * 4.0) * .45;
        float ribbon = exp(-pow(abs(p.y + p.x * .24 + sin(p.x * 4.0 + uTime * .25) * .08), 2.0) * 85.0);
        col += vec3(.68, .57, .92) * ribbon * .32;
        float bars = smoothstep(.95, 1.0, cos((uv.y + .03) * 49.0)) * smoothstep(.12, .88, uv.x);
        col += bars * vec3(.035, .032, .055);
      } else if (vPanel < 1.5) {
        float product = exp(-dot(p - vec2(-.12, .02), p - vec2(-.12, .02)) * 3.1);
        col += vec3(.38, .25, .39) * product;
        col += vec3(.30, .22, .54) * exp(-dot(p - vec2(.62, -.40), p - vec2(.62, -.40)) * 3.6);
        float horizon = exp(-pow(abs(p.y + .37), 2.0) * 240.0);
        col += vec3(.82, .72, .88) * horizon * .16;
        float columns = smoothstep(.985, 1.0, cos((uv.x + .02) * 30.0));
        col += columns * vec3(.022, .021, .034);
      } else {
        float core = exp(-dot(p, p) * 2.4);
        col += vec3(.10, .30, .52) * core;
        col += vec3(.38, .27, .60) * exp(-dot(p - vec2(-.5, .5), p - vec2(-.5, .5)) * 4.0);
        float ring = exp(-pow(abs(length(p * vec2(1.0, .72)) - .58), 2.0) * 115.0);
        col += vec3(.66, .59, .92) * ring * .30;
        float scan = exp(-pow(abs(p.y - sin(uTime * .45) * .34), 2.0) * 150.0);
        col += vec3(.25, .42, .68) * scan * .18;
      }

      col += edge * vec3(.42, .38, .56) * .34;
      col += (hash21(gl_FragCoord.xy + uTime * 27.0) - .5) * .012;
      float alpha = mask * vReveal * .90;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed';
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function createProgram(vertexSource, fragmentSource) {
    const vertex = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragment = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program) || 'Program link failed';
      gl.deleteProgram(program);
      throw new Error(message);
    }
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return program;
  }

  let backgroundProgram, logoProgram, panelProgram;
  try {
    backgroundProgram = createProgram(fullVertex, fullFragment);
    logoProgram = createProgram(logoVertex, logoFragment);
    panelProgram = createProgram(panelVertex, panelFragment);
  } catch (error) {
    console.error(error);
    canvas.style.background = 'radial-gradient(circle at 67% 38%, #433558 0%, #161322 28%, #050507 72%)';
    window.setTimeout(finishIntro, reduceMotion ? 0 : 2500);
    return;
  }

  function normalFrom(a, b, c) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    return [nx / length, ny / length, nz / length];
  }

  function addTriangle(store, a, b, c, piece, normal = normalFrom(a, b, c)) {
    const base = store.positions.length / 3;
    for (const p of [a, b, c]) {
      store.positions.push(p[0], p[1], p[2]);
      store.normals.push(normal[0], normal[1], normal[2]);
      store.pieces.push(piece);
    }
    store.indices.push(base, base + 1, base + 2);
  }

  function addQuad(store, a, b, c, d, piece, normal = normalFrom(a, b, c)) {
    const base = store.positions.length / 3;
    for (const p of [a, b, c, d]) {
      store.positions.push(p[0], p[1], p[2]);
      store.normals.push(normal[0], normal[1], normal[2]);
      store.pieces.push(piece);
    }
    store.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  function superPoint(theta, rx, ry, power = 3.35) {
    const c = Math.cos(theta), s = Math.sin(theta);
    const exponent = 2 / power;
    return [
      rx * Math.sign(c || 1) * Math.pow(Math.abs(c), exponent),
      ry * Math.sign(s || 1) * Math.pow(Math.abs(s), exponent),
    ];
  }

  function ringPoint(theta, outer, layer, z) {
    const bevel = layer === 0 || layer === 3 ? .045 : 0;
    const rx = outer ? .97 - bevel : .585 + bevel;
    const ry = outer ? .84 - bevel : .495 + bevel;
    const p = superPoint(theta, rx, ry, outer ? 3.45 : 3.05);
    return [p[0], p[1], z];
  }

  function addRingSegment(store, piece, start, end, steps = 18) {
    const z = [-.16, -.105, .105, .16];
    for (let i = 0; i < steps; i++) {
      const a0 = start + (end - start) * (i / steps);
      const a1 = start + (end - start) * ((i + 1) / steps);
      const outer = z.map((depth, layer) => [ringPoint(a0, true, layer, depth), ringPoint(a1, true, layer, depth)]);
      const inner = z.map((depth, layer) => [ringPoint(a0, false, layer, depth), ringPoint(a1, false, layer, depth)]);

      addQuad(store, outer[0][0], inner[0][0], inner[0][1], outer[0][1], piece, [0, 0, -1]);
      addQuad(store, outer[3][0], outer[3][1], inner[3][1], inner[3][0], piece, [0, 0, 1]);
      for (let layer = 0; layer < 3; layer++) {
        addQuad(store, outer[layer][0], outer[layer][1], outer[layer + 1][1], outer[layer + 1][0], piece);
        addQuad(store, inner[layer][0], inner[layer + 1][0], inner[layer + 1][1], inner[layer][1], piece);
      }
    }

    for (const angle of [start, end]) {
      for (let layer = 0; layer < 3; layer++) {
        const o0 = ringPoint(angle, true, layer, z[layer]);
        const o1 = ringPoint(angle, true, layer + 1, z[layer + 1]);
        const i0 = ringPoint(angle, false, layer, z[layer]);
        const i1 = ringPoint(angle, false, layer + 1, z[layer + 1]);
        if (angle === start) addQuad(store, o0, o1, i1, i0, piece);
        else addQuad(store, o0, i0, i1, o1, piece);
      }
    }
  }

  function addChamferedBox(store, piece, cx, cy, cz, width, height, depth, chamfer) {
    const hw = width / 2, hh = height / 2, hd = depth / 2;
    const outline = [
      [-hw + chamfer, -hh], [hw - chamfer, -hh], [hw, -hh + chamfer], [hw, hh - chamfer],
      [hw - chamfer, hh], [-hw + chamfer, hh], [-hw, hh - chamfer], [-hw, -hh + chamfer],
    ];
    const frontCenter = [cx, cy, cz + hd];
    const backCenter = [cx, cy, cz - hd];
    for (let i = 0; i < outline.length; i++) {
      const j = (i + 1) % outline.length;
      const fi = [cx + outline[i][0], cy + outline[i][1], cz + hd];
      const fj = [cx + outline[j][0], cy + outline[j][1], cz + hd];
      const bi = [cx + outline[i][0], cy + outline[i][1], cz - hd];
      const bj = [cx + outline[j][0], cy + outline[j][1], cz - hd];
      addTriangle(store, frontCenter, fi, fj, piece, [0, 0, 1]);
      addTriangle(store, backCenter, bj, bi, piece, [0, 0, -1]);
      addQuad(store, bi, bj, fj, fi, piece);
    }
  }

  function createLogoGeometry() {
    const store = { positions: [], normals: [], pieces: [], indices: [] };
    const gap = .036;
    for (let piece = 0; piece < 4; piece++) {
      const start = -Math.PI / 2 + piece * Math.PI / 2 + gap;
      const end = -Math.PI / 2 + (piece + 1) * Math.PI / 2 - gap;
      addRingSegment(store, piece, start, end, 19);
    }
    addChamferedBox(store, 10, .075, 0, .015, .175, 1.02, .30, .035);
    addChamferedBox(store, 11, .075, .578, .015, .42, .105, .31, .028);
    addChamferedBox(store, 12, .075, -.578, .015, .42, .105, .31, .028);
    return store;
  }

  function createPanelGeometry() {
    const positions = [], uvs = [], panels = [], indices = [];
    for (let panel = 0; panel < 3; panel++) {
      const base = positions.length / 3;
      positions.push(-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      panels.push(panel, panel, panel, panel);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    return { positions, uvs, panels, indices };
  }

  function createBuffer(data, target = gl.ARRAY_BUFFER) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buffer;
  }

  const fullscreenBuffer = createBuffer(new Float32Array([-1, -1, 3, -1, -1, 3]));

  const logoGeometry = createLogoGeometry();
  const logoPositionBuffer = createBuffer(new Float32Array(logoGeometry.positions));
  const logoNormalBuffer = createBuffer(new Float32Array(logoGeometry.normals));
  const logoPieceBuffer = createBuffer(new Float32Array(logoGeometry.pieces));
  const logoIndexArray = new Uint16Array(logoGeometry.indices);
  const logoIndexBuffer = createBuffer(logoIndexArray, gl.ELEMENT_ARRAY_BUFFER);

  const panelGeometry = createPanelGeometry();
  const panelPositionBuffer = createBuffer(new Float32Array(panelGeometry.positions));
  const panelUvBuffer = createBuffer(new Float32Array(panelGeometry.uvs));
  const panelIdBuffer = createBuffer(new Float32Array(panelGeometry.panels));
  const panelIndexArray = new Uint16Array(panelGeometry.indices);
  const panelIndexBuffer = createBuffer(panelIndexArray, gl.ELEMENT_ARRAY_BUFFER);

  const bgLocations = {
    position: gl.getAttribLocation(backgroundProgram, 'aPosition'),
    resolution: gl.getUniformLocation(backgroundProgram, 'uResolution'),
    time: gl.getUniformLocation(backgroundProgram, 'uTime'),
    intro: gl.getUniformLocation(backgroundProgram, 'uIntro'),
  };

  const logoLocations = {
    position: gl.getAttribLocation(logoProgram, 'aPosition'),
    normal: gl.getAttribLocation(logoProgram, 'aNormal'),
    piece: gl.getAttribLocation(logoProgram, 'aPiece'),
    viewProjection: gl.getUniformLocation(logoProgram, 'uViewProjection'),
    camera: gl.getUniformLocation(logoProgram, 'uCamera'),
    time: gl.getUniformLocation(logoProgram, 'uTime'),
    intro: gl.getUniformLocation(logoProgram, 'uIntro'),
    mouse: gl.getUniformLocation(logoProgram, 'uMouse'),
    scroll: gl.getUniformLocation(logoProgram, 'uScroll'),
    aspect: gl.getUniformLocation(logoProgram, 'uAspect'),
    trail: gl.getUniformLocation(logoProgram, 'uTrail'),
  };

  const panelLocations = {
    position: gl.getAttribLocation(panelProgram, 'aPosition'),
    uv: gl.getAttribLocation(panelProgram, 'aUv'),
    panel: gl.getAttribLocation(panelProgram, 'aPanel'),
    viewProjection: gl.getUniformLocation(panelProgram, 'uViewProjection'),
    time: gl.getUniformLocation(panelProgram, 'uTime'),
    intro: gl.getUniformLocation(panelProgram, 'uIntro'),
    mouse: gl.getUniformLocation(panelProgram, 'uMouse'),
    scroll: gl.getUniformLocation(panelProgram, 'uScroll'),
    aspect: gl.getUniformLocation(panelProgram, 'uAspect'),
  };

  function perspective(out, fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = 2 * far * near * nf; out[15] = 0;
    return out;
  }
  function normalize(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function subtract(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function lookAt(out, eye, center, up) {
    const z = normalize(subtract(eye, center));
    const x = normalize(cross(up, z));
    const y = cross(z, x);
    out[0] = x[0]; out[1] = y[0]; out[2] = z[0]; out[3] = 0;
    out[4] = x[1]; out[5] = y[1]; out[6] = z[1]; out[7] = 0;
    out[8] = x[2]; out[9] = y[2]; out[10] = z[2]; out[11] = 0;
    out[12] = -dot(x, eye); out[13] = -dot(y, eye); out[14] = -dot(z, eye); out[15] = 1;
    return out;
  }
  function multiply(out, a, b) {
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  const projection = new Float32Array(16);
  const view = new Float32Array(16);
  const viewProjection = new Float32Array(16);
  let width = 0, height = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.18 : 1.5);
    width = Math.max(1, Math.floor(window.innerWidth * dpr));
    height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  function updateIntro(now) {
    if (state.completed) return;
    state.progress = Math.min(1, (now - state.start) / state.duration);
    count.textContent = String(Math.round(state.progress * 100)).padStart(3, '0');
    meter.style.transform = `scaleX(${state.progress})`;
    if (state.progress < .34) status.textContent = 'ASSEMBLING FORM';
    else if (state.progress < .45) status.textContent = 'FORM LOCKED';
    else if (state.progress < .56) status.textContent = 'CHARGING LIGHT';
    else if (state.progress < .82) status.textContent = 'ENTERING PORTFOLIO';
    else status.textContent = 'OSAMA IBRAHIM';
    if (state.progress > .515 && !state.pulseTriggered) {
      state.pulseTriggered = true;
      pulseLens.classList.add('is-active');
    }
    if (state.progress >= 1) finishIntro();
  }

  function bindAttribute(location, buffer, size) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }

  let last = 0;
  function render(now) {
    requestAnimationFrame(render);
    if (!state.visible) return;
    const targetFrame = window.innerWidth < 760 ? 24 : 16;
    if (now - last < targetFrame) return;
    last = now;

    updateIntro(now);
    state.mouseX += (state.targetMouseX - state.mouseX) * .045;
    state.mouseY += (state.targetMouseY - state.mouseY) * .045;
    resize();

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(backgroundProgram);
    bindAttribute(bgLocations.position, fullscreenBuffer, 2);
    gl.uniform2f(bgLocations.resolution, width, height);
    gl.uniform1f(bgLocations.time, now * .001);
    gl.uniform1f(bgLocations.intro, state.progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const diveIn = Math.max(0, Math.min(1, (state.progress - .565) / .14));
    const diveOut = Math.max(0, Math.min(1, (state.progress - .735) / .14));
    const dive = diveIn * (1 - diveOut);
    const cameraZ = 5.25 - dive * 3.72;
    const camera = [state.mouseX * .10, state.mouseY * .08, cameraZ];
    perspective(projection, Math.PI / 3.08, width / height, .025, 80);
    lookAt(view, camera, [0, 0, 0], [0, 1, 0]);
    multiply(viewProjection, projection, view);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.useProgram(panelProgram);
    bindAttribute(panelLocations.position, panelPositionBuffer, 3);
    bindAttribute(panelLocations.uv, panelUvBuffer, 2);
    bindAttribute(panelLocations.panel, panelIdBuffer, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, panelIndexBuffer);
    gl.uniformMatrix4fv(panelLocations.viewProjection, false, viewProjection);
    gl.uniform1f(panelLocations.time, now * .001);
    gl.uniform1f(panelLocations.intro, state.progress);
    gl.uniform2f(panelLocations.mouse, state.mouseX, state.mouseY);
    gl.uniform1f(panelLocations.scroll, state.scroll);
    gl.uniform1f(panelLocations.aspect, width / height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawElements(gl.TRIANGLES, panelIndexArray.length, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true);

    gl.useProgram(logoProgram);
    bindAttribute(logoLocations.position, logoPositionBuffer, 3);
    bindAttribute(logoLocations.normal, logoNormalBuffer, 3);
    bindAttribute(logoLocations.piece, logoPieceBuffer, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, logoIndexBuffer);
    gl.uniformMatrix4fv(logoLocations.viewProjection, false, viewProjection);
    gl.uniform3f(logoLocations.camera, camera[0], camera[1], camera[2]);
    gl.uniform1f(logoLocations.time, now * .001);
    gl.uniform1f(logoLocations.intro, state.progress);
    gl.uniform2f(logoLocations.mouse, state.mouseX, state.mouseY);
    gl.uniform1f(logoLocations.scroll, state.scroll);
    gl.uniform1f(logoLocations.aspect, width / height);

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(true);
    gl.uniform1f(logoLocations.trail, 0);
    gl.drawElements(gl.TRIANGLES, logoIndexArray.length, gl.UNSIGNED_SHORT, 0);

    if (dive > .01) {
      gl.depthMask(false);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      for (let trail = 1; trail <= 3; trail++) {
        gl.uniform1f(logoLocations.trail, trail);
        gl.drawElements(gl.TRIANGLES, logoIndexArray.length, gl.UNSIGNED_SHORT, 0);
      }
      gl.depthMask(true);
    }

    gl.disable(gl.BLEND);
  }

  requestAnimationFrame(render);
})();
