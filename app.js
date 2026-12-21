/* ============================================================================
   Yash Parmar — Interactive Scroll-Choreographed Portfolio
   ============================================================================ */

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const easeOutBounce = (t) => {
  if (t < 1 / 2.75) return 7.5625 * t * t;
  if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
  if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
  return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
};
const rand = (a, b) => a + Math.random() * (b - a);
const damp = (dt, lambda) => 1 - Math.exp(-dt * lambda);

function el(tag, cls, parent, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  if (parent) parent.appendChild(n);
  return n;
}

function img(src, cls, parent, alt = '') {
  const n = el('img', cls, parent);
  n.src = src;
  n.alt = alt;
  n.draggable = false;
  n.decoding = 'async';
  return n;
}

function hexToRgb(hex) {
  const v = parseInt(hex.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

const isInteractive = (target) => !!target?.closest?.('a, button, [data-press], select, summary, .press');
const isEditable = (target) => !!target?.closest?.('textarea, input, [contenteditable]');

function capturePointer(node, id) {
  try {
    node.setPointerCapture(id);
  } catch {}
}

/* ---------- Inline SVG Stickers for About Section ---------- */
const STICKER_SVGS = {
  laptop:
    '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M1 19h22"/></svg>',
  sparkle:
    '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/></svg>',
  camera:
    '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
  headphones:
    '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4" height="6" rx="1.6"/><rect x="17" y="13.5" width="4" height="6" rx="1.6"/></svg>',
  coffee:
    '<svg viewBox="0 0 24 24"><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 10h2.2a2.8 2.8 0 0 1 0 5.6H16"/><path d="M7.5 4.5v2M11 3.5v3"/></svg>',
  pen:
    '<svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>',
  palette:
    '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a1 1 0 0 1-1-1 1 1 0 0 1 1-1h2a7 7 0 0 0 7-7c0-2.2-4-4-9-4z"/><circle cx="8" cy="10" r=".9" fill="currentColor"/><circle cx="11" cy="7.5" r=".9" fill="currentColor"/><circle cx="15" cy="8.5" r=".9" fill="currentColor"/></svg>',
  megaphone:
    '<svg viewBox="0 0 24 24"><path d="M3 11l14-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/><path d="M17 8.5a4 4 0 0 1 0 7"/></svg>',
  package:
    '<svg viewBox="0 0 24 24"><path d="M12 2l8.5 4.8v10.4L12 22l-8.5-4.8V6.8L12 2z"/><path d="M12 12l8.5-5.2M12 12v10M12 12L3.5 6.8"/><path d="M7.8 4.4l8.4 4.8"/></svg>',
};

const ICON_UI = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.6v14.8L19.2 12z"/></svg>',
  cam: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".9" class="f"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg>',
};

/* ---------- Global State & Timeline ---------- */
const state = {
  data: null,
  vw: innerWidth,
  vh: innerHeight,
  unit: innerHeight,
  phone: false,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  touch: matchMedia('(hover: none)').matches,
  t: 0,
  target: 0,
  time: 0,
  dpr: Math.min(2, devicePixelRatio || 1),
  pointer: {
    x: innerWidth / 2,
    y: innerHeight / 2,
    nx: 0.5,
    ny: 0.5,
    lastMove: 0,
    type: 'mouse',
    down: false,
  },
  tilt: null,
  sound: true,
  jam: false,
  ready: false,
};

const T = {
  zoomStart: 0.22,
  zoomEnd: 1.3,
  clipEnd: 1.55,
  fillStart: 1.6,
  fillEnd: 4.3,
  aboutOutStart: 4.35,
  aboutOutEnd: 5.75,
  tvOnStart: 5.75,
  tvStart: 6.3,
  tvOffStart: 8.7,
  tvOffEnd: 9.4,
  projOnStart: 9.4,
  projOnEnd: 10.1,
  slidesStart: 10.1,
  slidesEnd: 13.3,
  projOffStart: 13.3,
  projOffEnd: 13.9,
  hiStart: 13.9,
  hiFillEnd: 15.0,
  end: 15.4,
};

const SECTIONS = [
  { n: '01', name: 'home', id: 'home', at: 0, from: 0 },
  { n: '02', name: 'about me', id: 'about', at: 1.62, from: 0.95 },
  { n: '03', name: 'design reels', id: 'highlights', at: 6.45, from: 5.6 },
  { n: '04', name: "things i've built", id: 'built', at: 10.25, from: 9.3 },
  { n: '05', name: 'say hi', id: 'say-hi', at: T.end, from: 13.6 },
];

const shared = {
  lineTarget: { x: 0, y: 0, w: 0, h: 4 },
  tvDot: { x: 0, y: 0 },
};

const listeners = {};
const on = (evt, fn) => (listeners[evt] ||= []).push(fn);
const emit = (evt, ...args) => (listeners[evt] || []).forEach((fn) => fn(...args));

function currentSectionIndex(t) {
  let idx = 0;
  for (let i = 0; i < SECTIONS.length; i++) {
    if (t >= SECTIONS[i].from) idx = i;
  }
  return idx;
}

function goToSection(target) {
  const sec = typeof target === 'number' ? SECTIONS[target] : SECTIONS.find((s) => s.id === target);
  if (sec) window.scrollTo({ top: sec.at * state.unit, behavior: 'instant' });
}

/* ---------- Web Audio Synth Engine (Clicks, Pops, Shutter, Lo-Fi Loop) ---------- */
const audio = {
  ctx: null,
  master: null,
  noise: null,
};

const bgMusic = new Audio('assets/audio/bg-music.mp3');
bgMusic.loop = true;
bgMusic.preload = 'auto';
bgMusic.volume = 0.28;

function ensureAudio() {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.85;
  audio.master.connect(audio.ctx.destination);
  audio.noise = audio.ctx.createBuffer(1, audio.ctx.sampleRate * 2, audio.ctx.sampleRate);
  const ch = audio.noise.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  return audio.ctx;
}

function env(dur, peak) {
  const ctx = audio.ctx;
  const g = ctx.createGain();
  const now = ctx.currentTime;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(peak, now + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  g.connect(audio.master);
  return g;
}

function sfxClick() {
  if (!state.sound) return;
  const ctx = ensureAudio();
  const o = ctx.createOscillator();
  o.type = 'square';
  o.frequency.value = 2100;
  o.connect(env(0.024, 0.035));
  o.start();
  o.stop(ctx.currentTime + 0.03);
}

function sfxShutter(pitch = 135) {
  if (!state.sound) return;
  const ctx = ensureAudio();
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(pitch * 1.65, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(pitch, ctx.currentTime + 0.08);
  o.connect(env(0.14, 0.2));
  o.start();
  o.stop(ctx.currentTime + 0.16);
  sfxNoise(0.03, 2800, 0.07, 'highpass');
}

function sfxPop() {
  if (!state.sound) return;
  const ctx = ensureAudio();
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(520, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.065);
  o.connect(env(0.11, 0.1));
  o.start();
  o.stop(ctx.currentTime + 0.12);
}

function sfxNoise(dur, freq, peak, type = 'highpass') {
  if (!state.sound) return;
  const ctx = ensureAudio();
  const src = ctx.createBufferSource();
  src.buffer = audio.noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  src.connect(f);
  f.connect(env(dur, peak));
  src.start(ctx.currentTime, Math.random());
  src.stop(ctx.currentTime + dur + 0.02);
}

let unlockAttached = false;
function unlockAudioOnGesture(e) {
  if (!state.sound) {
    detachAudioUnlock();
    return;
  }
  if (e?.target?.closest?.('.knob, .pl-wheel')) return;
  ensureAudio().resume().catch(() => {});
  bgMusic.volume = state.jam ? 0.55 : 0.28;
  bgMusic.play().then(detachAudioUnlock).catch(() => {});
}

function attachAudioUnlock() {
  if (unlockAttached) return;
  unlockAttached = true;
  document.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
  document.addEventListener('keydown', unlockAudioOnGesture, { passive: true });
}

function detachAudioUnlock() {
  if (!unlockAttached) return;
  unlockAttached = false;
  document.removeEventListener('pointerdown', unlockAudioOnGesture);
  document.removeEventListener('keydown', unlockAudioOnGesture);
}

function setSound(onFlag) {
  state.sound = onFlag;
  if (onFlag) {
    ensureAudio().resume().catch(() => {});
    bgMusic.volume = state.jam ? 0.55 : 0.28;
    bgMusic.play().then(detachAudioUnlock).catch(attachAudioUnlock);
  } else {
    detachAudioUnlock();
    bgMusic.pause();
  }
  emit('sound', onFlag);
}

/* ---------- Character Frame Rig (turn_00..turn_44, center = 15) ---------- */
const FRAME_COUNT = 45;
let FRAME_LEFT_START = 10;
let FRAME_CENTER = 23;
let FRAME_RIGHT_END = 36;
const frameUrl = (i) => `assets/frames/turn_${String(i).padStart(2, '0')}.webp`;
const frameUrls = Array.from({ length: FRAME_COUNT }, (_, i) => frameUrl(i));

const look = {
  i: FRAME_CENTER,
  pos: FRAME_CENTER,
  step: 0,
  glance: null,
  nextGlance: 0,
  get url() {
    return frameUrl(this.i);
  },
};

function nxToFrame(nx) {
  // Piecewise linear: 0 -> leftStart, 0.5 -> center (open eyes), 1.0 -> rightEnd
  const clamped = clamp(nx);
  if (clamped <= 0.5) {
    return lerp(FRAME_LEFT_START, FRAME_CENTER, clamped / 0.5);
  }
  return lerp(FRAME_CENTER, FRAME_RIGHT_END, (clamped - 0.5) / 0.5);
}

function updateLook(dt) {
  const now = state.time;
  const idle = now - state.pointer.lastMove > 3.2;
  let nx = state.pointer.nx;

  if (state.tilt && state.pointer.type === 'touch') {
    nx = state.tilt.nx;
  }

  if (!state.ready) {
    nx = 0.5;
  } else if (idle) {
    if (!look.nextGlance) look.nextGlance = now + rand(1.4, 2.5);
    if (look.glance && now > look.glance.until) {
      look.glance = null;
      look.nextGlance = now + rand(2.6, 4.8);
    }
    if (!look.glance && now > look.nextGlance) {
      look.glance = {
        x: Math.random() < 0.5 ? rand(0.08, 0.22) : rand(0.78, 0.92),
        until: now + rand(1.1, 1.9),
      };
    }
    nx = look.glance ? look.glance.x : 0.5;
  } else {
    look.glance = null;
    look.nextGlance = now + rand(1.4, 2.5);
  }

  const targetFrame = nxToFrame(nx);
  look.pos += (targetFrame - look.pos) * damp(dt, idle ? 3.5 : 8.5);
  const rounded = Math.round(clamp(look.pos, 0, FRAME_COUNT - 1));
  look.step -= dt;
  if (rounded !== look.i && look.step <= 0) {
    look.i += Math.sign(rounded - look.i);
    look.step = 1 / 72;
    emit('look');
  }
}

let gyroAsked = false;
function enableGyro() {
  if (gyroAsked) return;
  gyroAsked = true;
  const DOE = window.DeviceOrientationEvent;
  const attach = () =>
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      state.tilt = { nx: clamp((e.gamma + 24) / 48), ny: clamp((e.beta - 20) / 50) };
      state.pointer.lastMove = performance.now() / 1000;
    });
  if (DOE && typeof DOE.requestPermission === 'function') {
    DOE.requestPermission().then((res) => res === 'granted' && attach()).catch(() => {});
  } else if (DOE) {
    attach();
  }
}

/* ---------- Custom Blended Dot Cursor ---------- */
const cursor = {
  dot: null,
  x: -100,
  y: -100,
  shown: false,
  over: false,
  overText: false,
  enabled: false,
};

function initCursor() {
  cursor.enabled = !state.reduced && !state.touch;
  cursor.dot = el('div', 'c-dot', document.body);
  cursor.dot.setAttribute('aria-hidden', 'true');

  const onMove = (e) => {
    state.pointer.type = e.pointerType;
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.nx = e.clientX / state.vw;
    state.pointer.ny = e.clientY / state.vh;
    state.pointer.lastMove = performance.now() / 1000;
    if (e.pointerType === 'mouse') {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.shown = true;
      cursor.over = isInteractive(e.target);
      cursor.overText = isEditable(e.target);
    } else {
      cursor.shown = false;
    }
  };

  addEventListener('pointermove', onMove, { passive: true });
  addEventListener(
    'pointerdown',
    (e) => {
      onMove(e);
      state.pointer.down = true;
      cursor.dot.classList.add('down');
    },
    { passive: true },
  );
  addEventListener(
    'pointerup',
    () => {
      state.pointer.down = false;
      cursor.dot.classList.remove('down');
    },
    { passive: true },
  );
  document.addEventListener('mouseleave', () => (cursor.shown = false));
  addEventListener('blur', () => (cursor.shown = false));

  if (cursor.enabled) {
    document.documentElement.classList.add('cc');
  } else {
    cursor.dot.style.display = 'none';
  }
}

function updateCursor() {
  if (!cursor.enabled) return;
  const visible = cursor.shown && !cursor.overText;
  cursor.dot.style.opacity = visible ? '1' : '0';
  cursor.dot.classList.toggle('hover', cursor.over);
  cursor.dot.style.transform = `translate(${cursor.x}px, ${cursor.y}px)`;
}

/* ---------- Layer 2: About Stage (inside laptop screen) ---------- */
const about = {
  stage: null,
  room: null,
  para: null,
  fx: null,
  floor: null,
  toks: [],
  icons: [],
  avatars: [],
  lit: -1,
  N: 0,
  startLit: 4,
  fontPx: 40,
  paraTop: 0,
  drops: [],
  dropRects: null,
  outDone: false,
  flying: new Map(),
};

function registerAvatar(node) {
  about.avatars.push(node);
  node.style.backgroundImage = `url("${look.url}")`;
}

function syncAvatars() {
  const bg = `url("${look.url}")`;
  for (const node of about.avatars) {
    node.style.backgroundImage = bg;
  }
}

function initAbout(stageEl, fxEl) {
  const data = state.data.about;
  about.stage = stageEl;
  about.fx = fxEl;

  // Warm sunlit fallback gradient + real room photography on top
  el('div', 'room-fallback', stageEl);
  about.room = img('assets/objects/about-room.jpg', 'room', stageEl, '');
  about.room.onerror = () => (about.room.style.display = 'none');

  about.para = el('p', 'para', stageEl);
  about.para.setAttribute('aria-label', data.blurb.text);

  const tokens = data.blurb.tokens;
  about.N = tokens.length;
  about.startLit = data.fill.startLit;
  stageEl.style.setProperty('--pale', data.fill.pale);
  stageEl.style.setProperty('--ink', data.fill.ink);

  const makeToken = (idx) => {
    const tok = tokens[idx];
    if (tok.icon) {
      const wrap = el('span', 'ic press');
      wrap.dataset.i = String(idx);
      wrap.setAttribute('role', 'button');
      wrap.setAttribute('aria-label', tok.caption || 'interactive sticker');
      let inner;
      const isAvatar = tok.icon === 'avatar';
      if (isAvatar) {
        inner = el('span', 'avatar', wrap);
        registerAvatar(inner);
      } else {
        inner = el('span', 'sticker', wrap, STICKER_SVGS[tok.icon] || STICKER_SVGS.sparkle);
      }
      about.icons.push({
        i: idx,
        el: wrap,
        inner,
        caption: tok.caption || '',
        links: tok.links || [],
        avatar: isAvatar,
      });
      wrap.addEventListener('click', () => launchSticker(about.icons.find((item) => item.i === idx)));
      return wrap;
    }
    const word = el('span', 'w' + (tok.style ? ' ' + tok.style : ''));
    word.dataset.i = String(idx);
    word.textContent = tok.word;
    return word;
  };

  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    let node;
    const startIdx = i;
    if (!tok.icon && tokens[i + 1]?.icon) {
      node = el('span', 'nw');
      node.append(makeToken(i), ' ', makeToken(i + 1));
      let j = i + 2;
      while (tokens[j]?.noSpaceBefore) {
        node.append(makeToken(j++));
      }
      i = j;
    } else {
      node = makeToken(i);
      i++;
    }
    if (startIdx > 0 && !tokens[startIdx].noSpaceBefore) about.para.append(' ');
    about.para.append(node);
  }

  about.toks = Array.from(about.para.querySelectorAll('[data-i]')).sort((a, b) => +a.dataset.i - +b.dataset.i);
  about.floor = el('div', 'floorline', fxEl);

  for (const item of about.icons) {
    const clone = item.el.cloneNode(true);
    clone.className = 'drop';
    clone.removeAttribute('role');
    if (item.avatar) about.avatars.push(clone.querySelector('.avatar'));
    fxEl.appendChild(clone);
    about.drops.push({
      el: clone,
      spin: rand(-70, 70),
      jitter: rand(-30, 30),
    });
  }

  syncAvatars();
}

function layoutAbout() {
  const { vw, vh, phone } = state;
  about.stage.style.width = `${vw}px`;
  about.stage.style.height = `${vh}px`;

  const padX = phone ? vw * 0.075 : vw * 0.088;
  about.para.style.left = `${padX}px`;
  about.para.style.width = `${vw - padX * 2}px`;

  const topPad = phone ? Math.max(vh * 0.09, 72) : 0;
  const botLimit = phone ? vh - Math.max(175, vh * 0.21) : vh;
  const maxH = phone ? botLimit - topPad : vh * 0.72;

  let lo = 14;
  let hi = (phone ? 0.082 : 0.052) * vw;
  for (let k = 0; k < 14; k++) {
    const mid = (lo + hi) / 2;
    about.para.style.fontSize = `${mid}px`;
    if (about.para.offsetHeight <= maxH) lo = mid;
    else hi = mid;
  }
  about.fontPx = lo;
  about.para.style.fontSize = `${lo}px`;
  const h = about.para.offsetHeight;
  about.paraTop = phone ? topPad + (botLimit - topPad - h) / 2 : (vh - h) / 2 + vh * 0.01;
  about.para.style.top = `${about.paraTop}px`;
  about.dropRects = null;
  return about.paraTop;
}

function rectOf(item) {
  const r = item.el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function launchSticker(item) {
  if (!about.para.classList.contains('live') || about.flying.has(item.i)) return;
  const box = rectOf(item);
  const cap = el('div', 'caption', about.fx, item.caption);
  cap.style.fontSize = `${Math.max(19, about.fontPx * 0.52)}px`;
  cap.style.left = `${box.x + box.w / 2}px`;
  cap.style.top = `${box.y + box.h * 0.45}px`;

  const holdMs = item.links.length ? 4600 : 2100;
  if (item.links.length) {
    const linksWrap = el('span', 'cap-links', cap);
    for (const lnk of item.links) {
      const a = el('a', '', linksWrap, `${lnk.label} ↗`);
      if (lnk.url.startsWith('#')) {
        a.href = lnk.url;
        a.addEventListener('click', (e) => {
          e.preventDefault();
          goToSection(lnk.url.slice(1));
        });
      } else {
        a.href = lnk.url;
        a.target = '_blank';
        a.rel = 'noopener';
      }
    }
  }
  cap.dataset.until = String(performance.now() + holdMs);
  sfxNoise(0.18, 2200, 0.1, 'bandpass');

  if (state.reduced) {
    setTimeout(() => cap.classList.add('out'), holdMs);
    setTimeout(() => cap.remove(), holdMs + 600);
    return;
  }

  sfxPop();
  const flyEl = item.el.cloneNode(true);
  flyEl.className = 'fly';
  flyEl.removeAttribute('role');
  if (item.avatar) about.avatars.push(flyEl.querySelector('.avatar'));
  flyEl.style.width = `${box.w}px`;
  flyEl.style.height = `${box.h}px`;
  about.fx.appendChild(flyEl);
  item.el.classList.add('gone');

  about.flying.set(item.i, {
    ic: item,
    c: flyEl,
    cap,
    x: box.x + box.w / 2,
    y: box.y + box.h / 2,
    vx: rand(-210, 210),
    vy: -rand(500, 660),
    rot: 0,
    vr: rand(-380, 380),
    w: box.w,
    h: box.h,
    age: 0,
    returning: false,
  });
}

function stepFlyingStickers(dt) {
  const floorY = state.vh * (state.phone ? 0.88 : 0.86);
  for (const [key, s] of about.flying) {
    s.age += dt;
    if (!s.returning) {
      s.vy += 2050 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vr * dt;

      const bottom = floorY - s.h / 2;
      if (s.y > bottom) {
        s.y = bottom;
        s.vy = Math.abs(s.vy) > 90 ? -s.vy * 0.42 : 0;
        s.vx *= 0.72;
        s.vr *= 0.55;
        if (Math.abs(s.vy) > 65) sfxPop();
      }
      if (s.x < s.w / 2 || s.x > state.vw - s.w / 2) {
        s.vx = -s.vx * 0.6;
        s.x = clamp(s.x, s.w / 2, state.vw - s.w / 2);
      }
      if (s.y >= bottom - 0.5) {
        s.rot += (Math.round(s.rot / 360) * 360 - s.rot) * Math.min(1, dt * 5);
      }
      if (s.age > 1.35) {
        s.returning = true;
        returnSticker(key);
      }
    }
    s.c.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px) rotate(${s.rot}deg)`;
  }
}

function returnSticker(key) {
  const s = about.flying.get(key);
  if (!s) return;
  const home = rectOf(s.ic);
  s.c.style.transition = 'transform 0.48s cubic-bezier(0.3, 1.45, 0.45, 1)';
  s.c.style.transform = `translate(${home.x}px, ${home.y}px) rotate(0deg)`;

  const wait = Math.max(0, Number(s.cap.dataset.until || 0) - performance.now());
  setTimeout(() => s.cap.classList.add('out'), wait);
  setTimeout(() => s.cap.remove(), wait + 750);
  setTimeout(() => {
    about.flying.delete(key);
    s.ic.el.classList.remove('gone');
    s.ic.el.classList.add('pop');
    setTimeout(() => s.ic.el.classList.remove('pop'), 420);
    s.c.remove();
    sfxPop();
  }, 480);
}

function clearFlyingStickers() {
  for (const [key, s] of about.flying) {
    s.c.remove();
    s.cap.remove();
    s.ic.el.classList.remove('gone');
    about.flying.delete(key);
  }
}

function updateAbout(t, dt) {
  const p = seg(t, T.fillStart, T.fillEnd);
  const litCount = Math.floor(about.startLit + (about.N - about.startLit) * p + (p >= 1 ? 1 : 0));
  if (litCount !== about.lit) {
    about.lit = litCount;
    for (let i = 0; i < about.toks.length; i++) {
      about.toks[i].classList.toggle('on', i < litCount);
    }
  }
  about.para.classList.toggle('live', t > T.zoomEnd - 0.05 && t < T.aboutOutStart + 0.05);
  stepFlyingStickers(dt);

  const out = seg(t, T.aboutOutStart, T.aboutOutEnd);
  const active = out > 0 && out < 1;
  const { vw, vh } = state;

  if (out > 0 && about.flying.size) clearFlyingStickers();

  if (out <= 0) {
    about.outDone = false;
    about.dropRects = null;
    for (const d of about.drops) d.el.style.opacity = '0';
    for (const ic of about.icons) ic.el.classList.remove('hop');
    about.floor.style.opacity = '0';
    about.para.style.opacity = '';
    about.para.style.transform = '';
    if (about.room) about.room.style.opacity = '';
    return;
  }

  if (out >= 1) {
    if (!about.outDone) {
      about.outDone = true;
      for (const d of about.drops) d.el.style.opacity = '0';
      about.floor.style.opacity = '0';
    }
    return;
  }

  about.outDone = false;
  if (!about.dropRects) {
    about.dropRects = about.icons.map(rectOf);
  }

  const baseLineY = vh * (state.phone ? 0.86 : 0.84);
  const target = shared.lineTarget;
  const targetY = target.y + target.h * 0.5;
  const dropPhase = easeInOutQuad(seg(out, 0.42, 0.78));
  const widthPhase = easeInOutQuad(seg(out, 0.55, 0.85));
  const lineY = lerp(baseLineY, targetY, dropPhase);
  const lineX = lerp(0, target.x, widthPhase);
  const lineRight = lerp(vw, target.x + target.w, widthPhase);

  about.floor.style.opacity = String(seg(out, 0.2, 0.32) * (1 - seg(out, 0.9, 1)));
  about.floor.style.transform = `translate(${lineX}px, ${lineY}px)`;
  about.floor.style.width = `${lineRight - lineX}px`;

  const fadeText = seg(out, 0.28, 0.55);
  about.para.style.opacity = String(1 - fadeText);
  about.para.style.transform = `translateY(${-fadeText * vh * 0.05}px)`;
  if (about.room) about.room.style.opacity = String(1 - seg(out, 0.38, 0.66));

  about.icons.forEach((ic, idx) => {
    const drop = about.drops[idx];
    const r = about.dropRects[idx];
    const k = seg(out, 0.015 * idx, 0.015 * idx + 0.3);
    ic.el.classList.toggle('hop', k > 0);
    drop.el.style.opacity = k > 0 && active ? '1' : '0';
    if (k <= 0) return;

    drop.el.style.width = `${r.w}px`;
    drop.el.style.height = `${r.h}px`;

    const midX = r.x + r.w / 2 + drop.jitter;
    let x = lerp(r.x + r.w / 2, midX, k);
    let y;
    let rot = drop.spin * k;
    const landY = baseLineY - r.h / 2;

    if (k < 0.18) {
      y = r.y + r.h / 2 - 34 * easeOutCubic(k / 0.18);
    } else {
      y = lerp(r.y + r.h / 2 - 34, landY, easeOutBounce((k - 0.18) / 0.82));
    }
    if (out > 0.42) y = lineY - r.h / 2;

    const sweep = seg(out, 0.5, 0.8);
    let alpha = 1;
    if (sweep > 0) {
      const dir = midX < vw / 2 ? -1 : 1;
      const edgeX = dir < 0 ? lineX - r.w * 0.6 : lineRight + r.w * 0.6;
      x = lerp(midX, edgeX, easeInCubic(Math.min(1, sweep * 1.6)));
      const fall = Math.max(0, sweep * 1.6 - 0.75);
      y += fall * fall * vh * 0.9;
      rot += dir * fall * 260;
      alpha = 1 - seg(sweep, 0.75, 1);
    }
    drop.el.style.opacity = String(active ? alpha : 0);
    drop.el.style.transform = `translate(${x - r.w / 2}px, ${y - r.h / 2}px) rotate(${rot}deg)`;
  });
}

/* ---------- Layer 1: Hero (Yash Character + Laptop Screen Zoom) ---------- */
const hero = {
  layer: null,
  world: null,
  frames: null,
  video: null,
  mode: 'video',
  modeBtn: null,
  framesLoaded: false,
  imgs: [],
  curImg: null,
  stage: null,
  head: null,
  hit: null,
  screenHint: null,
  cue: null,
  notesLayer: null,
  noteTimer: null,
  rect: {},
  s0: 1,
  scx: 0,
  scy: 0,
  ax: 0,
  ay: 0,
  clip: [0, 0, 0, 0],
};

function ensureFramesLoaded() {
  if (hero.framesLoaded) return;
  hero.framesLoaded = true;
  frameUrls.forEach((url) => {
    const im = img(url, 'frame', hero.frames);
    im.style.opacity = '0';
    im.decode?.().catch(() => {});
    hero.imgs.push(im);
  });
  showFrame(look.i);
}

function setHeroMode(nextMode) {
  hero.mode = nextMode;
  if (nextMode === 'video') {
    if (hero.video) {
      hero.video.style.display = 'block';
      hero.video.play().catch(() => {});
    }
    hero.imgs.forEach((im) => (im.style.display = 'none'));
    if (hero.modeBtn) hero.modeBtn.textContent = 'follow cursor';
  } else {
    ensureFramesLoaded();
    if (hero.video) {
      hero.video.pause();
      hero.video.style.display = 'none';
    }
    hero.imgs.forEach((im) => (im.style.display = 'block'));
    showFrame(look.i);
    if (hero.modeBtn) hero.modeBtn.textContent = 'hd video';
  }
  sfxClick();
}

function setJam() {
  state.jam = false;
  if (hero.layer) hero.layer.classList.remove('jamming');
  if (hero.noteTimer) {
    clearInterval(hero.noteTimer);
    hero.noteTimer = null;
  }
}

function initHero(layerEl, fxEl) {
  hero.layer = layerEl;
  hero.world = el('div', 'world', layerEl);
  hero.frames = el('div', 'frames', hero.world);

  // Primary crystal-clear 1920x1080 hero video
  const vid = el('video', 'hero-video', hero.frames);
  vid.src = 'assets/hero.mp4';
  vid.autoplay = true;
  vid.loop = true;
  vid.muted = true;
  vid.playsInline = true;
  vid.preload = 'auto';
  vid.setAttribute('playsinline', '');
  vid.setAttribute('muted', '');
  vid.setAttribute('autoplay', '');
  vid.setAttribute('loop', '');
  vid.poster = frameUrl(FRAME_CENTER);
  vid.addEventListener('loadeddata', () => {
    sampleVideoBg(vid);
    vid.play().catch(() => {});
  });
  hero.video = vid;

  hero.stage = el('div', 'about-stage', hero.world);
  initAbout(hero.stage, fxEl);

  const site = state.data.site;
  hero.head = el(
    'div',
    'headline',
    hero.world,
    `<span class="mono">${site.handle} · ${site.location}</span><h1></h1>`,
  );
  // Format the headline across 3 clean balanced lines on desktop without changing data.json
  const h1 = hero.head.querySelector('h1');
  h1.innerHTML = site.headline
    .replace(' visuals ', ' visuals<br>')
    .replace(' creative ', ' creative<br>');

  on('look', () => {
    if (hero.mode === 'frames') showFrame(look.i);
    syncAvatars();
  });
}

function showFrame(idx) {
  const next = hero.imgs[idx];
  if (!next || next === hero.curImg) return;
  const prev = hero.curImg;
  hero.curImg = next;
  next.style.opacity = '1';
  if (prev) prev.style.opacity = '0';
}

function setBox(node, box) {
  node.style.left = `${box.x}px`;
  node.style.top = `${box.y}px`;
  node.style.width = `${box.w}px`;
  node.style.height = `${box.h}px`;
}

function layoutHero() {
  const { vw, vh, phone } = state;
  const geom = state.data.geometry.heroFrames;
  const aspect = geom.width / geom.height; // 1280 / 720 = 1.7778

  let w;
  let h;
  if (!phone) {
    // Fill viewport height seamlessly while ensuring character sits cleanly in center-bottom
    h = vh * 1.02;
    w = h * aspect;
    if (w < vw * 0.92) {
      w = vw * 0.92;
      h = w / aspect;
    }
  } else {
    hero.head.style.width = `${vw * 0.86}px`;
    hero.head.style.left = `${vw * 0.07}px`;
    hero.head.style.top = `${Math.max(vh * 0.1, 78)}px`;
    hero.head.style.textAlign = 'center';
    const headBottom = hero.head.offsetTop + hero.head.offsetHeight;
    const availH = vh - headBottom - 8;
    h = Math.min(availH * 1.06, vh * 0.64);
    w = h * aspect;
  }

  const box = { x: (vw - w) / 2, y: vh - h, w, h };
  hero.rect = box;
  setBox(hero.frames, box);

  // Exact pixel-measured laptop inner screen quad
  const q = geom.screenQuad;
  const sx0 = box.x + q.topLeft[0] * w;
  const sx1 = box.x + q.topRight[0] * w;
  const sy0 = box.y + q.topLeft[1] * h;
  const sy1 = box.y + q.bottomLeft[1] * h;
  const sw = sx1 - sx0;
  const sh = sy1 - sy0;
  hero.scx = (sx0 + sx1) / 2;
  hero.scy = (sy0 + sy1) / 2;

  const paraTop = layoutAbout();
  if (!phone) {
    hero.s0 = Math.max(sw / vw, sh / vh);
    hero.ax = vw / 2;
    hero.ay = vh / 2;
  } else {
    hero.s0 = sw / vw;
    const projH = sh / hero.s0;
    hero.ax = vw / 2;
    hero.ay = clamp(paraTop - projH * 0.08 + projH / 2, projH / 2, vh - projH / 2);
  }

  const tx = hero.scx - hero.s0 * hero.ax;
  const ty = hero.scy - hero.s0 * hero.ay;
  hero.stage.style.transform = `translate(${tx}px, ${ty}px) scale(${hero.s0})`;

  // Slight negative inset keeps the About stage strictly inside the laptop bezel
  const pad = -0.5 / hero.s0;
  const cLeft = (sx0 - tx) / hero.s0 - pad;
  const cTop = (sy0 - ty) / hero.s0 - pad;
  const cRight = (sx1 - tx) / hero.s0 + pad;
  const cBot = (sy1 - ty) / hero.s0 + pad;
  hero.clip = [Math.max(0, cTop), Math.max(0, vw - cRight), Math.max(0, vh - cBot), Math.max(0, cLeft)];

  // Headline sits cleanly in the warm open left space beside Yash (3 crisp lines)
  if (!phone) {
    const hw = clamp(vw * 0.27, 290, 420);
    hero.head.style.width = `${hw}px`;
    hero.head.style.left = `${Math.max(vw * 0.044, 34)}px`;
    hero.head.style.top = `${vh * 0.36}px`;
    hero.head.style.textAlign = 'left';
  }
}

function updateHero(t, dt) {
  const active = t < T.aboutOutEnd + 0.02;
  hero.layer.classList.toggle('on', active);
  hero.layer.classList.toggle('live', t < T.zoomStart + 0.14);

  if (!active) {
    updateAbout(t, dt);
    return;
  }

  if (state.jam && t > T.zoomStart + 0.15) setJam(false);

  // Smooth zoom straight INTO Yash's laptop screen
  const z = easeInOutCubic(seg(t, T.zoomStart, T.zoomEnd));
  const scale = Math.exp(Math.log(1 / hero.s0) * z);
  const cx = lerp(hero.scx, hero.ax, z);
  const cy = lerp(hero.scy, hero.ay, z);
  const tx = cx - scale * hero.scx;
  const ty = cy - scale * hero.scy;
  hero.world.style.transform = z > 0 ? `translate(${tx}px, ${ty}px) scale(${scale})` : '';

  const unclip = easeInOutCubic(seg(t, T.zoomEnd, T.clipEnd));
  const ins = hero.clip.map((val) => val * (1 - unclip));
  const cornerR = ((4 / hero.s0) * (1 - unclip)).toFixed(2);
  hero.stage.style.clipPath =
    unclip >= 1
      ? 'none'
      : `inset(${ins[0]}px ${ins[1]}px ${ins[2]}px ${ins[3]}px round ${cornerR}px ${cornerR}px 0px 0px)`;

  const hideFrames = t > T.clipEnd;
  hero.frames.style.opacity = String(1 - unclip);
  hero.frames.style.visibility = hideFrames ? 'hidden' : '';
  if (hero.video && hero.mode === 'video') {
    if (hideFrames && !hero.video.paused) hero.video.pause();
    else if (!hideFrames && hero.video.paused) hero.video.play().catch(() => {});
  }
  // Show a subtle 10% peek of the second page inside the laptop screen at rest, fading smoothly to 100% as you scroll
  hero.stage.style.opacity = String(0.1 + 0.9 * seg(t, 0.04, 0.34));

  hero.head.style.opacity = String(1 - seg(t, T.zoomStart, T.zoomStart + 0.32));

  updateAbout(t, dt);
}

/* ---------- Layer 3: Black Aesthetic Continuous Snake Reels ---------- */
const REEL_MOTIFS = [
  '<div class="motif-ring"></div>',
  '<div class="motif-type">Aa</div>',
  '<div class="motif-bars"><i></i><i></i><i></i><i></i></div>',
  '<div class="motif-arch"></div>',
  '<div class="motif-grid"><i></i><i></i><i></i><i></i></div>',
];

const LIGHT_THEMES = new Set(['sand', 'clay', 'lilac']);

const ICON_CHEV_L = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
const ICON_CHEV_R = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';

const pv = {
  layer: null,
  top: null,
  stage: null,
  titleEl: null,
  glow: null,
  cards: [],
  reels: [],
  cardW: 240,
  cardH: 320,
  stride: 180,
  loopW: 1600,
  offset: 0,
  waveT: 0.25,
  wasVisible: false,
  floorY: 0,
  scrollT: 0,
  modal: null,
  modalIdx: -1,
  musicDucked: false,
};

function buildReelPoster(reel, idx) {
  const num = String(idx + 1).padStart(2, '0');
  const theme = reel.theme || 'espresso';
  const isLight = LIGHT_THEMES.has(theme);
  const motif = REEL_MOTIFS[idx % REEL_MOTIFS.length];
  return `
    <div class="rg-poster rg-theme-${theme}${isLight ? ' light' : ''}">
      <div class="rg-poster-top">
        <span>${num}</span>
        <span>${reel.tag || 'design'}</span>
      </div>
      <div class="rg-poster-art">
        <div class="rg-poster-motif">${motif}</div>
      </div>
      <div class="rg-poster-foot">
        <span class="rg-poster-word">${reel.title}</span>
        <span class="rg-poster-year">${reel.year || '2026'}</span>
      </div>
    </div>
  `;
}

function buildReelMedia(reel, idx, autoPlay = false) {
  if (reel.video) {
    const posterAttr = reel.poster ? ` poster="${reel.poster}"` : '';
    const autoAttr = autoPlay ? ' autoplay' : '';
    return `<video class="rg-media" src="${reel.video}"${posterAttr} muted loop playsinline${autoAttr} preload="metadata"></video>`;
  }
  if (reel.poster) {
    return `<img class="rg-media" src="${reel.poster}" alt="${reel.title}" loading="lazy" decoding="async" />`;
  }
  return buildReelPoster(reel, idx);
}

function ensureReelModal() {
  if (pv.modal) return pv.modal;
  const modal = el('div', 'rg-modal', document.body);
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');

  const closeBtn = el('button', 'rg-modal-close', modal, '&times;');
  closeBtn.setAttribute('aria-label', 'Close reel preview');

  const sidePrev = el('button', 'rg-side-btn rg-side-prev', modal, ICON_CHEV_L);
  sidePrev.type = 'button';
  sidePrev.setAttribute('aria-label', 'Previous reel');

  const sideNext = el('button', 'rg-side-btn rg-side-next', modal, ICON_CHEV_R);
  sideNext.type = 'button';
  sideNext.setAttribute('aria-label', 'Next reel');

  const shell = el('div', 'rg-modal-shell', modal);
  const stage = el('div', 'rg-modal-stage', shell);
  const info = el('div', 'rg-modal-info', shell);
  const kicker = el('div', 'rg-modal-kicker', info);
  const title = el('h3', 'rg-modal-title', info);
  const caption = el('p', 'rg-modal-caption', info);
  const notes = el('p', 'rg-modal-notes', info);
  const actions = el('div', 'rg-modal-actions', info);
  const extLink = el('a', 'rg-modal-link', actions, 'watch on instagram ↗');
  extLink.target = '_blank';
  extLink.rel = 'noopener';
  const nav = el('div', 'rg-modal-nav', actions);
  const prev = el('button', '', nav, ICON_CHEV_L);
  prev.setAttribute('aria-label', 'Previous reel');
  const next = el('button', '', nav, ICON_CHEV_R);
  next.setAttribute('aria-label', 'Next reel');

  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    const v = stage.querySelector('video');
    if (v) v.pause();
    stage.innerHTML = '';
    if (pv.musicDucked) {
      pv.musicDucked = false;
      bgMusic.volume = state.jam ? 0.55 : 0.28;
    }
    pv.modalIdx = -1;
  };

  const step = (delta) => {
    if (!pv.reels.length) return;
    const nextIdx = (pv.modalIdx + delta + pv.reels.length) % pv.reels.length;
    openReelModal(nextIdx);
    sfxClick();
  };

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  sidePrev.addEventListener('click', () => step(-1));
  sideNext.addEventListener('click', () => step(1));
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });

  pv.modal = { root: modal, stage, kicker, title, caption, notes, extLink, close };
  return pv.modal;
}

function openReelModal(idx) {
  const reel = pv.reels[idx];
  if (!reel) return;
  const m = ensureReelModal();
  pv.modalIdx = idx;

  const num = String(idx + 1).padStart(2, '0');
  m.kicker.textContent = `${num} · ${reel.tag || 'design'} · ${reel.year || '2026'}`;
  m.title.textContent = reel.title;
  m.caption.textContent = reel.caption || '';
  m.notes.textContent = reel.notes || '';
  m.notes.style.display = reel.notes ? '' : 'none';

  const href = reel.url || state.data.showcase.instagram || '';
  if (href) {
    m.extLink.href = href;
    m.extLink.style.display = 'inline-flex';
  } else {
    m.extLink.style.display = 'none';
  }

  if (reel.video) {
    const posterAttr = reel.poster ? ` poster="${reel.poster}"` : '';
    m.stage.innerHTML = `<video src="${reel.video}"${posterAttr} controls autoplay loop playsinline></video>`;
    if (!pv.musicDucked) {
      pv.musicDucked = true;
      bgMusic.volume = 0.08;
    }
  } else {
    m.stage.innerHTML = buildReelMedia(reel, idx, false);
    if (pv.musicDucked) {
      pv.musicDucked = false;
      bgMusic.volume = state.jam ? 0.55 : 0.28;
    }
  }

  m.root.classList.add('open');
  m.root.setAttribute('aria-hidden', 'false');
}

function rebuildSnakeCards() {
  if (!pv.stage || !pv.reels.length) return;
  pv.stage.innerHTML = '';
  pv.cards = [];

  const minNeeded = Math.max(pv.reels.length, Math.ceil((state.vw + pv.cardW * 3) / pv.stride) + 1);
  // Keep count a clean multiple of reel count when possible for smooth repeating order
  const repeats = Math.max(1, Math.ceil(minNeeded / pv.reels.length));
  const totalCards = repeats * pv.reels.length;
  pv.loopW = totalCards * pv.stride;

  for (let i = 0; i < totalCards; i++) {
    const reelIdx = i % pv.reels.length;
    const reel = pv.reels[reelIdx];
    const card = el('button', 'snk-card hit', pv.stage, buildReelMedia(reel, reelIdx, true));
    card.type = 'button';
    card.style.width = `${pv.cardW}px`;
    card.style.height = `${pv.cardH}px`;
    card.setAttribute('aria-label', `Open reel: ${reel.title}`);
    card.addEventListener('click', () => {
      openReelModal(reelIdx);
      sfxPop();
    });
    pv.cards.push({ el: card, video: card.querySelector('video'), idx: i });
  }
}

function initShowcase(layerEl) {
  pv.layer = layerEl;
  const data = state.data.showcase;
  pv.reels = data.reels || [];

  // Minimal floating top bar
  pv.top = el('div', 'snk-top', layerEl);
  el(
    'div',
    '',
    pv.top,
    `03 · ${data.kicker || 'design reels'} · <a class="hit" href="${data.instagram || 'https://instagram.com/yash_parmar_01'}" target="_blank" rel="noopener">${data.handle}</a>`,
  );
  const topR = el('div', 'snk-top-right', pv.top);
  el('span', 'snk-hint', topR, 'click any reel to open');
  el('span', '', topR, `${String(pv.reels.length).padStart(2, '0')} reels`);

  // Continuous overlapping snake ribbon stage
  pv.stage = el('div', 'snk-stage', layerEl);

  // Subtle glow bar bridging into Slide Projector
  pv.glow = el('div', 'pv-glow', layerEl);
}

function layoutShowcase() {
  const { vw, vh, phone } = state;
  pv.cardW = Math.round(phone ? clamp(vw * 0.44, 155, 225) : clamp(vw * 0.165, 195, 290));
  pv.cardH = Math.round((pv.cardW * 4) / 3);
  // Slight overlap (~27%) creates the sculptural flowing snake deck
  pv.stride = Math.round(pv.cardW * (phone ? 0.72 : 0.73));
  rebuildSnakeCards();

  pv.floorY = phone ? vh - 120 : vh - 56;
  shared.lineTarget = { x: 0, y: pv.floorY - 1, w: vw, h: 2 };
  shared.tvDot = { x: vw / 2, y: pv.floorY };
}

function updateShowcase(t, dt) {
  pv.scrollT = t;
  const visible = t >= T.tvOnStart - 0.25 && t <= T.tvOffEnd;
  pv.layer.classList.toggle('on', visible);
  pv.layer.classList.toggle('live', t >= T.tvStart - 0.2 && t <= T.tvOffStart + 0.1);

  if (visible !== pv.wasVisible) {
    pv.wasVisible = visible;
    pv.cards.forEach(({ video }) => {
      if (!video) return;
      if (visible) video.play().catch(() => {});
      else video.pause();
    });
  }

  if (!visible) return;

  const { vw, vh, phone } = state;
  const stepDt = Math.min(dt || 1 / 60, 0.05);

  // Slow continuous motion without requiring hover
  if (!state.reduced) {
    const speed = phone ? 30 : 42;
    pv.offset = (pv.offset + stepDt * speed) % pv.loopW;
    pv.waveT += stepDt * 0.26;
  }

  const out = seg(t, T.tvOffStart, T.tvOffStart + 0.24);
  const enter = easeOutCubic(seg(t, T.tvOnStart, T.tvOnStart + 0.55));
  const titleIn = easeOutCubic(seg(t, T.tvOnStart + 0.08, T.tvOnStart + 0.55));

  pv.top.style.opacity = String(titleIn * (1 - out));
  pv.top.style.transform = `translateY(${(1 - titleIn) * -12 - out * 10}px)`;

  // Snake S-curve geometry centered horizontally & vertically across viewport
  const yBase = vh * 0.5;
  const ampY = phone ? vh * 0.085 : vh * 0.13;
  const freq = (Math.PI * 1.92) / Math.max(vw, 320);
  const leftBleed = Math.max(pv.cardW * 1.2, (pv.loopW - vw) * 0.5);

  for (let i = 0; i < pv.cards.length; i++) {
    const c = pv.cards[i];
    // Seamless wrap left-to-right evenly centered around viewport
    let rawX = (i * pv.stride - pv.offset) % pv.loopW;
    if (rawX < 0) rawX += pv.loopW;
    const x = rawX - leftBleed;

    // Off-screen optimization
    const onScreen = x > -pv.cardW * 1.4 && x < vw + pv.cardW * 0.6;
    if (!onScreen) {
      c.el.style.visibility = 'hidden';
      continue;
    }
    c.el.style.visibility = 'visible';

    const cx = x + pv.cardW * 0.5;
    const phase = (cx - vw * 0.5) * freq + pv.waveT;
    const yWave = Math.sin(phase) * ampY;
    const dyDx = Math.cos(phase) * ampY * freq;
    const rotDeg = clamp(Math.atan(dyDx) * (180 / Math.PI) * 0.85, -16, 16);

    const enterY = (1 - enter) * 44;
    const exitY = -out * 36;
    const y = yBase + yWave - pv.cardH * 0.5 + enterY + exitY;

    c.el.style.zIndex = String(Math.round(20 + cx / 14));
    c.el.style.opacity = String(enter * (1 - out));
    c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(2)}deg)`;
  }

  // Subtle transition hairline bridging into Layer 4 (Slide Projector)
  const dotBack = seg(t, T.tvOffStart + 0.08, T.tvOffStart + 0.2);
  const dotCollapse = easeInOutCubic(seg(t, T.tvOffStart + 0.18, T.tvOffStart + 0.4));
  const dotDone = t >= T.tvOffStart + 0.42;
  const gw = lerp(vw, 9, dotCollapse);
  pv.glow.style.width = `${gw}px`;
  pv.glow.style.height = `${lerp(2, 9, dotCollapse)}px`;
  pv.glow.style.transform = `translate(${(vw - gw) / 2}px, ${pv.floorY - lerp(1, 4.5, dotCollapse)}px)`;
  pv.glow.style.opacity = dotDone ? '0' : String(dotBack);
}

/* ---------- Layer 4: Slide Projector Showcase ---------- */
const proj = {
  layer: null,
  beam: null,
  bx: null,
  dot: null,
  btn: null,
  wall: null,
  slides: [],
  cap: null,
  count: null,
  title: null,
  line: null,
  links: null,
  hint: null,
  list: [],
  shown: -1,
  manual: null,
  manualT: 0,
  since: 9,
  jolt: 0,
  lens: { x: 0, y: 0 },
  lensRatio: { x: 0.675, y: 0.435 },
  aspect: 1.4555,
  wallR: { x: 0, y: 0, w: 0, h: 0 },
  motes: [],
  live: false,
};

function buildSlideVisual(item, idx) {
  const num = String(idx + 1).padStart(2, '0');
  let art = '';
  if (idx === 0) {
    art = `<img src="${frameUrl(FRAME_CENTER)}" alt="" style="width:100%;height:100%;object-fit:cover"/>`;
  } else if (idx === 1) {
    art = `<div style="padding:14%;text-align:left;font-family:var(--serif);font-style:italic;font-size:clamp(15px,2.1vw,28px);line-height:1.1;color:#2f2729">“Playful craft meets clean engineering.”</div>`;
  } else if (idx === 2) {
    art = `<div style="display:flex;align-items:flex-end;gap:10%;height:68%;width:72%"><i style="flex:1;height:100%;border-radius:6px 6px 0 0;background:linear-gradient(#f5dfe7,#b9a8c4)"></i><i style="flex:1;height:78%;border-radius:6px 6px 0 0;background:linear-gradient(#d8e9fa,#98b3c9)"></i><i style="flex:1;height:62%;border-radius:6px 6px 0 0;background:linear-gradient(#ddf7eb,#8ebdab)"></i></div>`;
  } else {
    art = `<div style="font-family:var(--hand);font-weight:600;font-size:clamp(20px,2.6vw,34px);color:#2d3454;transform:rotate(-6deg)">Wish you were here! ✉</div>`;
  }

  return `
    <div class="slide-mock theme-${item.theme || 'warm'}">
      <div class="sm-top">
        <span>${item.tag || 'PROJECT'} · ${item.year || '2026'}</span>
        <span class="sm-dots"><i></i><i></i><i></i></span>
      </div>
      <div class="sm-hero">
        <div>
          <div class="mono" style="font-size:10px;letter-spacing:.14em;opacity:.6;margin-bottom:.6em">SLIDE ${num}</div>
          <h4>${item.title}</h4>
          <p>${item.line}</p>
        </div>
        <div class="sm-card">${art}</div>
      </div>
    </div>
  `;
}

function buildFallbackProjectorSvg() {
  return `<svg viewBox="0 0 360 270" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="170" cy="246" rx="130" ry="14" fill="rgba(0,0,0,.45)"/>
    <rect x="44" y="122" width="218" height="110" rx="16" fill="#2c292e" stroke="#4f4951" stroke-width="2"/>
    <rect x="64" y="138" width="142" height="78" rx="8" fill="#efe4d3" opacity=".92"/>
    <circle cx="135" cy="177" r="24" fill="#262228" opacity=".16"/>
    <rect x="256" y="134" width="52" height="44" rx="8" fill="#1e1b20" stroke="#5b545e" stroke-width="2"/>
    <circle cx="308" cy="156" r="24" fill="#161419" stroke="#857c88" stroke-width="3"/>
    <circle cx="308" cy="156" r="14" fill="#fff5e6" opacity=".9"/>
    <circle cx="152" cy="84" r="46" fill="#242126" stroke="#625b65" stroke-width="2.5"/>
    <circle cx="152" cy="84" r="32" fill="#151317" stroke="#474149" stroke-width="2"/>
    <circle cx="152" cy="84" r="11" fill="#e7dac7"/>
    <rect x="210" y="96" width="26" height="28" rx="4" fill="#3a353c"/>
  </svg>`;
}

function initProjector(layerEl) {
  proj.layer = layerEl;
  proj.list = state.data.built.embeds;

  proj.beam = el('canvas', 'proj-beam', layerEl);
  proj.bx = proj.beam.getContext('2d');

  proj.wall = el('div', 'proj-wall', layerEl);
  proj.list.forEach((item, idx) => {
    const slide = el('a', 'proj-slide hit', proj.wall, buildSlideVisual(item, idx));
    slide.href = item.url;
    slide.setAttribute('aria-label', `open ${item.title}`);
    slide.addEventListener('click', (e) => {
      if (item.url.startsWith('#')) {
        e.preventDefault();
        goToSection(item.url.slice(1));
      }
    });
    slide.style.opacity = idx === 0 ? '1' : '0';
    proj.slides.push(slide);
  });

  proj.cap = el('div', 'proj-cap', layerEl);
  proj.count = el('div', 'pj-count mono', proj.cap);
  proj.title = el('h3', 'pj-title', proj.cap);
  proj.line = el('p', 'pj-line', proj.cap);
  proj.links = el('div', 'pj-links mono', proj.cap);

  proj.btn = el('button', 'proj hit', layerEl);
  proj.btn.setAttribute('aria-label', 'next slide');
  const pImg = img('assets/objects/slide-projector.png', '', proj.btn, 'Slide projector');
  pImg.onerror = () => {
    proj.btn.innerHTML = buildFallbackProjectorSvg();
    proj.lensRatio = { x: 0.86, y: 0.57 };
  };
  proj.btn.addEventListener('click', () => stepSlide(1));

  proj.hint = el('div', 'proj-hint mono', layerEl, 'click the projector for the next slide');
  proj.dot = el('div', 'proj-dot', layerEl);

  for (let i = 0; i < 70; i++) {
    proj.motes.push({ u: Math.random(), v: Math.random(), s: rand(0.15, 1), sp: rand(0.01, 0.04), ph: rand(0, 6.28) });
  }

  addEventListener('keydown', (e) => {
    if (!proj.live) return;
    if (e.key === 'ArrowRight') stepSlide(1);
    if (e.key === 'ArrowLeft') stepSlide(-1);
  });
}

function stepSlide(delta) {
  const n = proj.list.length;
  proj.manual = ((((proj.manual ?? proj.shown) + delta) % n) + n) % n;
  proj.manualT = state.t;
}

function setCaption(idx) {
  const item = proj.list[idx];
  proj.count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(proj.list.length).padStart(2, '0')}`;
  proj.title.textContent = item.title;
  proj.line.textContent = item.line;
  proj.links.innerHTML = '';
  for (const lnk of item.links || []) {
    const a = el('a', 'hit', proj.links, `${lnk.label} ↗`);
    a.href = lnk.url;
    if (lnk.url.startsWith('#')) {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        goToSection(lnk.url.slice(1));
      });
    } else {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }
}

function layoutProjector() {
  const { vw, vh, phone } = state;
  const WALL_AR = 1.6;
  proj.hint.textContent =
    state.pointer.type === 'touch' || phone
      ? 'tap the projector for the next slide'
      : 'click the projector for the next slide';

  let pw;
  let ph;
  let px;
  let py;
  let wall;

  if (phone) {
    pw = vw * 0.44;
    ph = pw / proj.aspect;
    px = vw * 0.04;
    const topPad = Math.max(vh * 0.1, 70);
    Object.assign(proj.cap.style, { left: `${vw * 0.07}px`, width: `${vw * 0.86}px`, textAlign: 'left' });
    proj.cap.style.setProperty('--title', `${vw * 0.085}px`);
    let maxCapH = 0;
    for (let i = 0; i < proj.list.length; i++) {
      setCaption(i);
      maxCapH = Math.max(maxCapH, proj.cap.offsetHeight);
    }
    if (proj.shown >= 0) setCaption(proj.shown);
    py = vh - ph - Math.max(vh * 0.12, 92);
    let ww = vw * 0.9;
    const avail = py - 14 - maxCapH - vh * 0.035 - topPad;
    if (avail < ww / WALL_AR) ww = Math.max(180, avail * WALL_AR);
    wall = { x: (vw - ww) / 2, y: topPad, w: ww, h: ww / WALL_AR };
    proj.cap.style.top = `${wall.y + wall.h + vh * 0.03}px`;
    Object.assign(proj.hint.style, { left: `${px}px`, top: `${py + ph + 6}px`, width: `${vw - px - 120}px`, whiteSpace: 'normal' });
  } else {
    pw = clamp(vw * 0.21, 190, 340);
    ph = pw / proj.aspect;
    px = vw * 0.045;
    py = vh - ph - vh * 0.065;
    const leftBound = Math.max(vw * 0.3, px + pw * 0.95);
    const maxWallW = vw - Math.max(120, vw * 0.085) - leftBound;
    const ww = Math.min(maxWallW, vh * 0.64 * WALL_AR);
    wall = { x: leftBound + (maxWallW - ww) / 2, y: vh * 0.11, w: ww, h: ww / WALL_AR };
    Object.assign(proj.cap.style, { left: `${vw * 0.05}px`, top: `${vh * 0.12}px`, width: `${Math.min(vw * 0.22, leftBound - vw * 0.08)}px`, textAlign: 'left' });
    proj.cap.style.setProperty('--title', `${clamp(vw * 0.032, 26, 52)}px`);
    Object.assign(proj.hint.style, { left: `${px}px`, top: `${py - 28}px`, width: '', whiteSpace: '' });
  }

  proj.wallR = wall;
  proj.lens = { x: px + proj.lensRatio.x * pw, y: py + proj.lensRatio.y * ph };
  Object.assign(proj.btn.style, { left: `${px}px`, top: `${py}px`, width: `${pw}px`, height: `${ph}px` });
  Object.assign(proj.wall.style, {
    left: `${wall.x}px`,
    top: `${wall.y}px`,
    width: `${wall.w}px`,
    height: `${wall.h}px`,
    transformOrigin: `${proj.lens.x - wall.x}px ${proj.lens.y - wall.y}px`,
  });

  proj.beam.width = Math.round(vw / 3);
  proj.beam.height = Math.round(vh / 3);
}

function convexHull(pts) {
  const s = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo = [];
  for (const p of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  const hi = [];
  for (const p of s.slice().reverse()) {
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop();
    hi.push(p);
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

function drawBeam(k, flicker) {
  const ctx = proj.bx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, proj.beam.width, proj.beam.height);
  if (k <= 0.001) return;
  ctx.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);

  const l = proj.lens;
  const w = proj.wallR;
  const lerpPt = (x, y) => ({ x: l.x + (x - l.x) * k, y: l.y + (y - l.y) * k });
  const corners = [
    lerpPt(w.x, w.y),
    lerpPt(w.x + w.w, w.y),
    lerpPt(w.x + w.w, w.y + w.h),
    lerpPt(w.x, w.y + w.h),
  ];
  const poly = convexHull([l, ...corners]);
  const mx = (corners[0].x + corners[2].x) / 2;
  const my = (corners[0].y + corners[2].y) / 2;

  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createLinearGradient(l.x, l.y, mx, my);
  grad.addColorStop(0, `rgba(255,247,238,${0.36 * flicker})`);
  grad.addColorStop(0.28, `rgba(255,242,232,${0.14 * flicker})`);
  grad.addColorStop(1, `rgba(255,236,228,${0.05 * flicker})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  poly.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (const m of proj.motes) {
    m.v = (m.v + m.sp * 0.016) % 1;
    const tx = w.x + w.w * m.u + Math.sin(state.time * 0.3 + m.ph) * 20;
    const ty = w.y + w.h * m.v;
    const px = l.x + (tx - l.x) * m.s * k;
    const py = l.y + (ty - l.y) * m.s * k;
    const tw = 0.5 + 0.5 * Math.sin(state.time * 1.7 + m.ph * 3);
    ctx.fillStyle = `rgba(255,250,244,${(0.25 + 0.55 * tw) * (1 - m.s * 0.5) * flicker})`;
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 60);
  glow.addColorStop(0, `rgba(255,250,240,${0.92 * Math.min(1, k * 3)})`);
  glow.addColorStop(0.25, `rgba(255,236,220,${0.32 * Math.min(1, k * 3)})`);
  glow.addColorStop(1, 'rgba(255,230,220,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(l.x - 60, l.y - 60, 120, 120);
}

function updateProjector(t, dt) {
  const onScreen = t >= T.tvOffStart + 0.3 && t <= T.projOffEnd + 0.05;
  proj.layer.classList.toggle('on', onScreen);
  proj.live = t >= T.projOnEnd - 0.25 && t <= T.projOffStart + 0.1;
  proj.layer.classList.toggle('live', proj.live);

  if (!onScreen) {
    drawBeam(0, 0);
    proj.dot.style.opacity = '0';
    return;
  }

  const arcT = seg(t, T.tvOffStart + 0.42, T.projOnStart + 0.3);
  const arcK = easeInOutCubic(arcT);
  const dx = lerp(shared.tvDot.x, proj.lens.x, arcK);
  const dy = lerp(shared.tvDot.y, proj.lens.y, arcK) - Math.sin(arcK * Math.PI) * state.vh * 0.06;
  proj.dot.style.transform = `translate(${dx}px, ${dy}px)`;
  proj.dot.style.opacity = arcT > 0 && arcT < 1 ? '1' : '0';

  const pIn = easeOutCubic(seg(t, T.projOnStart - 0.25, T.projOnStart + 0.3));
  const pOut = easeInOutCubic(seg(t, T.projOffStart + 0.05, T.projOffStart + 0.4));
  proj.jolt = Math.max(0, proj.jolt - dt * 6);
  proj.btn.style.opacity = String(pIn * (1 - pOut));
  proj.btn.style.transform = `translateY(${(1 - pIn) * 18 + Math.sin(proj.jolt * 20) * proj.jolt * 3}px)`;

  proj.hint.style.opacity = String(
    seg(t, T.projOnEnd - 0.1, T.projOnEnd + 0.2) * (1 - seg(t, T.projOffStart - 0.2, T.projOffStart)) * 0.72,
  );

  const beamK = easeInOutCubic(seg(t, T.projOnStart + 0.25, T.projOnEnd)) * (1 - easeInOutCubic(seg(t, T.projOffStart, T.projOffStart + 0.35)));
  const flicker = 0.96 + 0.04 * Math.random();
  drawBeam(beamK, flicker);

  proj.wall.style.transform = `scale(${Math.max(0.001, beamK)})`;
  proj.wall.style.opacity = String(seg(beamK, 0.35, 1) * (0.97 + 0.03 * flicker));
  proj.cap.style.opacity = String(seg(beamK, 0.7, 1) * seg(proj.since, 0.1, 0.35));

  if (proj.manual != null && Math.abs(t - proj.manualT) > 0.05) proj.manual = null;
  const scrollSlide = Math.min(proj.list.length - 1, Math.floor(seg(t, T.slidesStart, T.slidesEnd) * proj.list.length));
  const nextSlide = proj.manual ?? scrollSlide;
  if (nextSlide !== proj.shown) {
    const first = proj.shown < 0;
    proj.shown = nextSlide;
    proj.since = first ? 9 : 0;
    if (!first && beamK > 0.5) {
      sfxShutter(120);
      proj.jolt = 1;
    }
    if (first) setCaption(nextSlide);
  }
  proj.since += dt;
  if (proj.since >= 0.12 && proj.title.textContent !== proj.list[proj.shown].title) {
    setCaption(proj.shown);
  }

  const swapBlank = proj.since < 0.12;
  const slideIn = easeOutCubic(seg(proj.since, 0.12, 0.5));
  proj.slides.forEach((s, idx) => {
    const isCur = idx === proj.shown && !swapBlank;
    s.style.opacity = isCur ? String(0.35 + 0.65 * slideIn) : '0';
    s.style.filter = isCur && slideIn < 1 ? `blur(${(1 - slideIn) * 6}px)` : '';
    s.style.transform = isCur ? `translateY(${(1 - slideIn) * -2}%)` : '';
    s.style.pointerEvents = isCur && proj.live ? 'auto' : 'none';
  });
}

/* ---------- Layer 5: Contact & Interactive Postcard Modal ---------- */
const hi = {
  layer: null,
  kicker: null,
  para: null,
  foot: null,
  toks: [],
  lit: -1,
  modal: null,
  stamped: false,
};

function initPostcard() {
  const modal = el('div', 'pc-modal', document.body);
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Write Yash a postcard');

  const card = el('div', 'pc-card', modal);

  // Left half: header + ruled handwritten note area
  const left = el('div', 'pc-left', card);
  el('div', 'pc-head mono', left, '<span>POST CARD</span><span>PAR AVION</span>');
  const note = el('textarea', 'pc-note', left);
  note.placeholder = 'dear yash,\n\nwrite a quick note, idea,\nor just say hi...';

  // Exact structural vertical divider (never misaligns)
  el('div', 'pc-divider', card);

  // Right half: perforated stamp + postmark + ruled address lines
  const right = el('div', 'pc-right', card);
  const stampWrap = el('div', 'pc-stamp-zone', right);
  const mark = el(
    'div',
    'pc-mark',
    stampWrap,
    '<svg viewBox="0 0 110 72" aria-hidden="true">' +
      '<circle cx="36" cy="36" r="28" />' +
      '<circle cx="36" cy="36" r="22" stroke-width="1" opacity="0.55" />' +
      '<path d="M68 24q8-5 16 0t16 0M68 36q8-5 16 0t16 0M68 48q8-5 16 0t16 0" stroke-width="1.3" opacity="0.65" />' +
      '<text x="36" y="33" text-anchor="middle">SENT</text>' +
      '<text x="36" y="45" text-anchor="middle" class="sm">2026</text>' +
      '</svg>',
  );
  const stampBtn = el(
    'button',
    'pc-stamp-btn press',
    stampWrap,
    '<span class="st-ico">+</span><span class="st-lbl">PLACE<br>STAMP</span>',
  );
  stampBtn.type = 'button';

  const addrBox = el('div', 'pc-addr-box', right);
  el('div', 'pc-addr-row', addrBox, `<span class="pc-label mono">TO</span><span class="pc-val mono-sm">${state.data.site.name}</span>`);
  el('div', 'pc-addr-row', addrBox, `<span class="pc-label mono">MAIL</span><span class="pc-val mono-sm">${state.data.hi.email}</span>`);
  el('div', 'pc-addr-row', addrBox, `<span class="pc-label mono">IG</span><span class="pc-val mono-sm">${state.data.hi.handle}</span>`);

  const sentMsg = el('div', 'pc-sent', modal, '');
  const actions = el('div', 'pc-actions', modal);
  const closeBtn = el('button', 'pc-btn press', actions, 'close');
  closeBtn.type = 'button';
  const mailBtn = el('button', 'pc-btn primary press', actions, 'send postcard');
  mailBtn.type = 'button';

  const applyStamp = () => {
    hi.stamped = true;
    stampBtn.classList.add('stamped');
    stampBtn.innerHTML = '<span class="st-ico">✦</span><span class="st-lbl">AIRMAIL<br>INDIA</span>';
    mark.classList.add('on');
    sfxPop();
  };

  stampBtn.addEventListener('click', applyStamp);

  mailBtn.addEventListener('click', () => {
    if (!hi.stamped) applyStamp();
    const text = note.value.trim();
    sfxShutter(190);
    modal.classList.add('mailed');
    sentMsg.textContent = text ? 'stamped & ready — opening your email app…' : 'stamped! write a note or close anytime.';
    setTimeout(() => {
      if (text) {
        location.href = `mailto:${state.data.hi.email}?subject=${encodeURIComponent('Postcard from portfolio')}&body=${encodeURIComponent(text)}`;
      }
      setTimeout(() => {
        modal.classList.remove('open', 'mailed');
        sentMsg.textContent = '';
        note.value = '';
        hi.stamped = false;
        stampBtn.classList.remove('stamped');
        stampBtn.innerHTML = '<span class="st-ico">+</span><span class="st-lbl">PLACE<br>STAMP</span>';
        mark.classList.remove('on');
      }, 900);
    }, 520);
  });

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('open');
    sfxClick();
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) modal.classList.remove('open');
  });
  hi.modal = modal;
}

function initContact(layerEl) {
  hi.layer = layerEl;
  const data = state.data.hi;
  const site = state.data.site;

  const words = (str) => str.split(' ').map((w) => ({ word: w }));
  const tokens = [
    { avatar: true },
    ...words('want to make something together?'),
    { word: 'knock', action: 'postcard', style: 'italic' },
    { word: 'on', action: 'postcard', style: 'italic' },
    { word: 'my', action: 'postcard', style: 'italic' },
    { word: 'door', action: 'postcard', style: 'italic' },
    { word: ',', noSpaceBefore: true },
    ...words('email me at'),
    { word: data.email, href: `mailto:${data.email}`, style: 'mono' },
    ...words('or say hi on instagram,'),
    { word: data.handle, href: data.instagram, style: 'italic' },
    { word: '.', noSpaceBefore: true },
  ];

  hi.para = el('p', 'para contact-para', layerEl);
  hi.para.setAttribute('aria-label', data.text);

  tokens.forEach((tok, idx) => {
    if (idx > 0 && !tok.noSpaceBefore) hi.para.append(' ');
    let node;
    if (tok.avatar) {
      node = el('span', 'ic', hi.para);
      registerAvatar(el('span', 'avatar', node));
    } else if (tok.action === 'postcard') {
      const btn = el('button', `w hit link ${tok.style || ''}`, hi.para, tok.word);
      btn.addEventListener('click', () => {
        hi.modal.classList.add('open');
        sfxPop();
      });
      node = btn;
    } else if (tok.href) {
      const a = el('a', `w hit link ${tok.style || ''}`, hi.para, tok.word);
      a.href = tok.href;
      if (tok.href.startsWith('http')) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      node = a;
    } else {
      node = el('span', 'w' + (tok.style ? ' ' + tok.style : ''), hi.para, tok.word);
    }
    hi.toks.push(node);
  });

  hi.foot = el('div', 'contact-foot mono', layerEl, `${site.name.toLowerCase()} · ${site.location.toLowerCase()} · 2026`);
  initPostcard();
}

function layoutContact() {
  const { vw, vh, phone } = state;
  const padX = phone ? vw * 0.075 : vw * 0.085;
  hi.para.style.left = `${padX}px`;
  hi.para.style.width = `${vw - padX * 2}px`;

  const topPad = phone ? Math.max(vh * 0.09, 70) : 0;
  const botLimit = phone ? vh - Math.max(175, vh * 0.2) : vh;
  const maxH = phone ? botLimit - topPad : vh * 0.62;

  let lo = 14;
  let hiSize = (phone ? 0.085 : 0.054) * vw;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hiSize) / 2;
    hi.para.style.fontSize = `${mid}px`;
    if (hi.para.offsetHeight <= maxH) lo = mid;
    else hiSize = mid;
  }
  hi.para.style.fontSize = `${lo}px`;
  const h = hi.para.offsetHeight;
  hi.para.style.top = `${phone ? topPad + (botLimit - topPad - h) / 2 : (vh - h) / 2 - vh * 0.02}px`;

  Object.assign(hi.foot.style, {
    left: `${padX}px`,
    bottom: `${phone ? Math.max(24, vh * 0.03) : vh * 0.05}px`,
    maxWidth: phone ? `${vw - padX - 124}px` : '',
  });
}

function updateContact(t) {
  const onScreen = t >= T.projOffEnd - 0.15;
  hi.layer.classList.toggle('on', onScreen);
  hi.layer.classList.toggle('live', t >= T.hiStart - 0.1);
  if (!onScreen) return;

  const alpha = seg(t, T.projOffEnd - 0.15, T.hiStart + 0.15);
  hi.layer.style.opacity = String(alpha);
  hi.para.style.transform = `translateY(${(1 - alpha) * 24}px)`;

  const fill = seg(t, T.hiStart, T.hiFillEnd);
  const lit = Math.floor(1 + (hi.toks.length - 1) * fill + (fill >= 1 ? 1 : 0));
  if (lit !== hi.lit) {
    hi.lit = lit;
    hi.toks.forEach((node, idx) => node.classList.toggle('on', idx < lit));
  }
  hi.foot.style.opacity = String(seg(t, T.hiFillEnd - 0.2, T.hiFillEnd + 0.15) * 0.8);
}

/* ---------- Persistent Brushed-Aluminum Click-Wheel Player ---------- */
const player = { root: null, screen: null, list: false, hi: 0, shown: -1, w: 132 };

function initPlayer() {
  const geom = state.data.geometry.musicPlayer;
  player.root = el('nav', 'player', document.body);
  player.root.setAttribute('aria-label', 'sections navigation');
  img('assets/objects/music-player.jpg', 'pl-img', player.root, '');

  player.screen = el('div', 'pl-screen mono', player.root);
  Object.assign(player.screen.style, {
    left: `${geom.screen.x * 100}%`,
    top: `${geom.screen.y * 100}%`,
    width: `${geom.screen.w * 100}%`,
    height: `${geom.screen.h * 100}%`,
  });

  const wheel = el('div', 'pl-wheel hit', player.root);
  wheel.setAttribute('role', 'slider');
  wheel.setAttribute('aria-label', 'click wheel: drag or click to navigate sections');
  wheel.tabIndex = 0;

  const centre = el('button', 'pl-centre hit', player.root);
  centre.setAttribute('aria-label', 'open section menu');

  const placeCircle = (node, cx, cy, r) =>
    Object.assign(node.style, {
      left: `${(cx - r) * 100}%`,
      top: `calc(${cy * 100}% - var(--pw) * ${r})`,
      width: `${r * 200}%`,
    });
  placeCircle(wheel, geom.wheel.cx, geom.wheel.cy, geom.wheel.r);
  placeCircle(centre, geom.centreButton.cx, geom.centreButton.cy, geom.centreButton.r);

  let drag = null;
  const angleOf = (e) => {
    const r = wheel.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  wheel.addEventListener('pointerdown', (e) => {
    drag = { a: angleOf(e), acc: 0, moved: false };
    capturePointer(wheel, e.pointerId);
  });
  wheel.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const a = angleOf(e);
    let d = a - drag.a;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    drag.a = a;
    drag.acc += d;
    if (Math.abs(drag.acc) > 8) drag.moved = true;
    while (Math.abs(drag.acc) >= 42) {
      const dir = Math.sign(drag.acc);
      drag.acc -= dir * 42;
      stepNav(dir);
    }
  });
  wheel.addEventListener('pointerup', (e) => {
    if (drag && !drag.moved) {
      const r = wheel.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.abs(dy) > Math.abs(dx)) {
        if (dy < 0) toggleMenu();
        else setSound(!state.sound);
      } else {
        stepNav(dx > 0 ? 1 : -1);
      }
    }
    drag = null;
  });
  wheel.addEventListener('pointercancel', () => (drag = null));
  wheel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') stepNav(1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') stepNav(-1);
    else if (e.key === 'Enter') pressCentre();
    else return;
    e.preventDefault();
  });

  centre.addEventListener('click', pressCentre);
  player.screen.addEventListener('click', (e) => {
    const row = e.target.closest('[data-go]');
    if (!row) return;
    goToSection(+row.dataset.go);
    player.list = false;
    player.shown = -1;
    sfxClick();
  });
}

function toggleMenu() {
  player.list = !player.list;
  player.hi = currentSectionIndex(state.t);
  player.shown = -1;
  sfxClick();
}

function pressCentre() {
  sfxClick();
  if (player.list) {
    goToSection(player.hi);
    player.list = false;
    player.shown = -1;
  } else {
    toggleMenu();
  }
}

function stepNav(delta) {
  sfxClick();
  if (player.list) {
    player.hi = (player.hi + delta + SECTIONS.length) % SECTIONS.length;
    player.shown = -1;
    return;
  }
  const cur = currentSectionIndex(state.target);
  goToSection(clamp(cur + delta, 0, SECTIONS.length - 1));
}

function layoutPlayer() {
  const aspect = state.data.geometry.musicPlayer.aspect || 1.7252;
  player.w = state.phone ? 98 : 132;
  player.root.style.width = `${player.w}px`;
  player.root.style.height = `${player.w * aspect}px`;
  player.root.style.setProperty('--pw', `${player.w}px`);
}

function updatePlayer(t) {
  const secIdx = currentSectionIndex(t);
  const key = player.list ? 100 + player.hi : secIdx;
  if (key === player.shown) return;
  player.shown = key;

  if (player.list) {
    const indices = [-1, 0, 1].map((d) => (player.hi + d + SECTIONS.length) % SECTIONS.length);
    player.screen.innerHTML = indices
      .map(
        (i, pos) =>
          `<div class="pl-row${pos === 1 ? ' sel' : ''}" data-go="${i}"><span class="pl-n">${SECTIONS[i].n}</span> ${SECTIONS[i].name}</div>`,
      )
      .join('');
    player.screen.classList.add('listing');
  } else {
    const sec = SECTIONS[secIdx];
    player.screen.innerHTML = `<div class="pl-row now"><span class="pl-n">${sec.n} ·</span> <span>${sec.name}</span></div>`;
    player.screen.classList.remove('listing');
  }
}

/* ---------- Persistent Rotary Sound Knob ---------- */
function initSoundKnob() {
  const btn = el('button', 'knob hit', document.body);
  btn.setAttribute('aria-label', 'toggle sound');
  const dial = img('assets/objects/sound-knob.jpg', 'knob-img', btn, '');
  const label = el('span', 'knob-lab mono', btn, '');

  const syncKnob = (isOn) => {
    btn.setAttribute('aria-pressed', String(isOn));
    btn.classList.toggle('on', isOn);
    label.textContent = isOn ? 'sound on' : 'sound off';
    dial.style.transform = `rotate(${isOn ? 150 : 0}deg)`;
  };

  btn.addEventListener('click', () => {
    setSound(!state.sound);
    sfxShutter(180);
  });

  on('sound', syncKnob);
  syncKnob(state.sound);
}

/* ---------- Dynamic Backdrop Color Timeline ---------- */
let sampledIvory = '#e7dac7';
const BG_STOPS = [
  [0, 'ivory'],
  [T.zoomEnd, 'ivory'],
  [T.clipEnd, '#f4e7d7'],
  [T.aboutOutStart + 0.5, '#f4e7d7'],
  [T.aboutOutEnd - 0.35, '#0c0c0e'],
  [T.tvOffStart, '#0c0c0e'],
  [T.tvOffEnd, '#121113'],
  [T.projOffStart + 0.2, '#121113'],
  [T.projOffEnd + 0.1, 'ivory'],
  [T.end + 1, 'ivory'],
];

function applyIvory(hex) {
  sampledIvory = hex;
  document.documentElement.style.setProperty('--ivory', hex);
  const [r, g, b] = hexToRgb(hex);
  document.documentElement.style.setProperty('--ivory-rgb', `${r}, ${g}, ${b}`);
}

function sampleVideoBg(vid) {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(vid, 20, 12, 60, 40, 0, 0, 8, 8);
    const d = ctx.getImageData(2, 2, 1, 1).data;
    if (d[3] > 200) {
      const hex = '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      applyIvory(hex);
    }
  } catch {}
}

function sampleFrameBg() {
  const im = new Image();
  im.src = frameUrl(FRAME_CENTER);
  im.decode()
    .then(() => {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(im, 20, 12, 60, 40, 0, 0, 8, 8);
      const d = ctx.getImageData(2, 2, 1, 1).data;
      const hex = '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      applyIvory(hex);
    })
    .catch(() => {});
}

function getBgColor(t) {
  const resolve = (c) => (c === 'ivory' ? sampledIvory : c);
  for (let i = 0; i < BG_STOPS.length - 1; i++) {
    const [a, ca] = BG_STOPS[i];
    const [b, cb] = BG_STOPS[i + 1];
    if (t >= a && t <= b) {
      return b > a ? mixHex(resolve(ca), resolve(cb), seg(t, a, b)) : resolve(cb);
    }
  }
  return sampledIvory;
}

/* ---------- Preloader Ring with Iris Reveal ---------- */
function runPreloader(done) {
  const urls = ['assets/objects/about-room.jpg', 'assets/objects/slide-projector.png', 'assets/objects/music-player.jpg', 'assets/objects/sound-knob.jpg'];
  let loaded = 0;
  const total = urls.length + 1; // +1 for hero.mp4
  let vidDone = false;
  const markVid = () => {
    if (!vidDone) {
      vidDone = true;
      loaded++;
    }
  };
  if (hero.video) {
    if (hero.video.readyState >= 2) markVid();
    else {
      hero.video.addEventListener('loadeddata', markVid, { once: true });
      hero.video.addEventListener('error', markVid, { once: true });
    }
  } else markVid();
  setTimeout(markVid, 2500);
  urls.forEach((u) => {
    const im = new Image();
    im.src = u;
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).finally(() => loaded++);
  });

  const pre = document.getElementById('pre');
  const ring = pre.querySelector('.pre-ring');
  const start = performance.now();
  let last = start;
  let prog = 0.03;

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const elapsed = (now - start) / 1000;
    const finished = loaded >= total || elapsed > 6.0;
    const target = Math.min(finished ? 1 : Math.min(0.94, loaded / total), elapsed / 0.65);
    prog += (target - prog) * damp(dt, finished ? 9 : 4);
    if (finished && target >= 1 && prog > 0.992) prog = 1;
    pre.style.setProperty('--p', prog.toFixed(4));
    if (prog >= 1) {
      setTimeout(reveal, 120);
      return;
    }
    requestAnimationFrame(tick);
  };

  const reveal = () => {
    done();
    if (state.reduced) {
      pre.style.transition = 'opacity 0.45s';
      pre.style.opacity = '0';
      setTimeout(() => pre.remove(), 500);
      return;
    }
    const maxR = Math.hypot(state.vw, state.vh) / 2 + 40;
    const startR = 22 * (21 / 24);
    const t0 = performance.now();
    const iris = (now) => {
      const k = clamp((now - t0) / 880);
      const e = easeInOutCubic(k);
      const rad = startR + (maxR - startR) * e * e;
      const mask = `radial-gradient(circle at 50% 50%, transparent ${rad}px, #000 ${rad + 1.5}px)`;
      pre.style.setProperty('-webkit-mask-image', mask);
      pre.style.setProperty('mask-image', mask);
      ring.style.transform = `translate(-50%, -50%) scale(${rad / startR}) rotate(-90deg)`;
      ring.style.opacity = String(1 - clamp((k - 0.15) / 0.6));
      if (k < 1) requestAnimationFrame(iris);
      else pre.remove();
    };
    requestAnimationFrame(iris);
  };

  requestAnimationFrame(tick);
}

/* ---------- Boot & Main Loop ---------- */
const stageEl = document.getElementById('stage');
const scrollSpace = document.getElementById('scroll-space');

function makeLayer(cls, id) {
  const s = el('section', `layer ${cls}`, stageEl);
  if (id) s.id = id;
  return s;
}

function measure() {
  state.vw = stageEl.clientWidth || innerWidth;
  state.vh = stageEl.clientHeight || innerHeight;
  state.unit = state.vh;
  state.phone = state.vw < 760 || state.vw / state.vh < 0.8;
  state.dpr = Math.min(2, devicePixelRatio || 1);
  document.documentElement.classList.toggle('phone', state.phone);
  scrollSpace.style.height = `${(T.end + 1) * state.unit}px`;
}

function layoutAll() {
  layoutHero();
  layoutShowcase();
  layoutProjector();
  layoutContact();
  layoutPlayer();
}

let lastW = innerWidth;
let lastH = innerHeight;
function onResize() {
  const w = stageEl.clientWidth;
  const h = stageEl.clientHeight;
  if (w === lastW && Math.abs(h - lastH) < 120) return;
  lastW = w;
  lastH = h;
  const cur = state.t;
  measure();
  layoutAll();
  window.scrollTo(0, cur * state.unit);
  state.target = state.t = cur;
}

let prevNow = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - prevNow) / 1000);
  prevNow = now;
  state.time = now / 1000;

  state.target = Math.min(T.end, window.scrollY / state.unit);
  const k = state.reduced ? 1 : damp(dt, 6.8);
  state.t += (state.target - state.t) * k;
  if (Math.abs(state.target - state.t) < 0.0004) state.t = state.target;

  const t = state.t;
  const bg = getBgColor(t);
  stageEl.style.backgroundColor = bg;
  document.body.style.backgroundColor = bg;

  updateLook(dt);
  updateHero(t, dt);
  updateShowcase(t, dt);
  updateProjector(t, dt);
  updateContact(t);
  updatePlayer(t);
  updateCursor();

  requestAnimationFrame(loop);
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

async function boot() {
  state.data = await (await fetch('assets/data.json')).json();
  document.title = state.data.site.title;
  FRAME_LEFT_START = state.data.geometry.heroFrames.leftStartIndex ?? 0;
  FRAME_CENTER = state.data.geometry.heroFrames.centerIndex ?? 23;
  FRAME_RIGHT_END = state.data.geometry.heroFrames.rightEndIndex ?? 36;
  look.i = look.pos = FRAME_CENTER;

  measure();
  const layers = {
    hero: makeLayer('l-hero', 'home'),
    highlights: makeLayer('l-vid', 'highlights'),
    built: makeLayer('l-proj', 'built'),
    hi: makeLayer('l-contact', 'say-hi'),
    fx: makeLayer('l-fx on'),
  };

  initHero(layers.hero, layers.fx);
  initShowcase(layers.highlights);
  initProjector(layers.built);
  initContact(layers.hi);
  initPlayer();
  initSoundKnob();
  if (state.sound) {
    bgMusic.volume = state.jam ? 0.55 : 0.28;
    bgMusic.play().then(detachAudioUnlock).catch(attachAudioUnlock);
  }
  initCursor();
  sampleFrameBg();

  await document.fonts.ready;
  layoutAll();
  addEventListener('resize', onResize);

  document.documentElement.classList.add('loading');
  requestAnimationFrame(loop);

  runPreloader(() => {
    state.ready = true;
    document.documentElement.classList.remove('loading');
    const hash = location.hash.slice(1);
    if (hash && SECTIONS.some((s) => s.id === hash)) goToSection(hash);
  });
}

boot();
