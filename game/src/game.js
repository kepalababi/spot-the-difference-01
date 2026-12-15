// Twinlight Atelier — game logic.
//
// Two canvases, one painter: the left panel is the painting as the artist
// left it, the right panel is its twin with seven quiet lies switched on.
// Click either panel where they disagree. Finds ring themselves in gold on
// BOTH panels (so the eye can verify), misses cost points and seconds, and
// the counter in the header always says how many lies are still hiding.

import { SCENES, W, H } from './scenes.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const cvL = $('cv-left'), cvR = $('cv-right');
const ctxL = cvL.getContext('2d'), ctxR = cvR.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  level: 0,
  found: new Set(),
  foundOrder: [],
  misses: 0,
  hints: 0,
  score: 0,
  seconds: 0,
  running: false,
  solved: new Set(),
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],       // {x, y, side, until}
  cursor: { x: W / 2, y: H / 2, side: 'left', visible: false },
  lastTick: performance.now(),
};

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

// --- level flow ------------------------------------------------------------
function loadLevel(i, { keepMessage = false } = {}) {
  state.level = i;
  state.found = new Set();
  state.foundOrder = [];
  state.misses = 0;
  state.hints = 0;
  state.score = 0;
  state.seconds = 0;
  state.running = true;
  state.hintId = null;
  state.wrongMarks = [];
  $('overlay').hidden = true;
  $('scene-title').textContent = `${i + 1}. ${scene().title}`;
  $('scene-blurb').textContent = scene().blurb;
  if (!keepMessage) setMessage(`Seven differences hide in “${scene().title}”. Click either painting.`);
  document.querySelectorAll('#levels button').forEach((b, j) => {
    b.classList.toggle('active', j === i);
    b.classList.toggle('done', state.solved.has(j));
  });
  syncHud();
}

function setMessage(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

function syncHud() {
  $('hud-found').textContent = `${state.found.size} / ${scene().diffs.length}`;
  $('hud-remain').textContent = String(remaining());
  $('hud-time').textContent = fmtTime(state.seconds);
  $('hud-score').textContent = String(state.score);
  $('hud-miss').textContent = String(state.misses);
}

// --- marking ---------------------------------------------------------------
function mark(x, y, side) {
  if (!state.running) return;
  const hit = scene().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.foundOrder.push(hit.id);
    state.score += 100;
    if (state.hintId === hit.id) state.hintId = null;
    sfx.found(state.found.size);
    if (remaining() === 0) { completeLevel(); }
    else setMessage(`Found — ${hit.label}. ${remaining()} still hiding.`);
  } else {
    // Clicking an already-found ring is not a miss; anything else is.
    const already = scene().diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { setMessage('That one is already ringed. Keep hunting.'); return; }
    state.misses += 1;
    state.score = Math.max(0, state.score - 25);
    state.seconds += 5;
    state.wrongMarks.push({ x, y, side, until: performance.now() + 900 });
    sfx.wrong();
    setMessage('No — the twins agree there. −25 points, +5 seconds.', true);
  }
  syncHud();
}

function completeLevel() {
  state.running = false;
  state.solved.add(state.level);
  const timeBonus = Math.max(0, 300 - Math.floor(state.seconds) * 2);
  state.score += timeBonus;
  sfx.complete();
  const stars = state.misses === 0 && state.hints === 0 ? 3
    : state.misses <= 3 && state.hints <= 1 ? 2 : 1;
  $('ov-title').textContent = `“${scene().title}” solved`;
  $('ov-body').textContent =
    `All seven lies found in ${fmtTime(state.seconds)} with ${state.misses} ` +
    `miss${state.misses === 1 ? '' : 'es'} and ${state.hints} hint${state.hints === 1 ? '' : 's'}. ` +
    `Time bonus +${timeBonus} — painting score ${state.score}.`;
  $('ov-stars').innerHTML =
    '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  const allDone = state.solved.size === SCENES.length;
  $('ov-next').textContent = allDone ? 'Hang them all again ↺'
    : state.level === SCENES.length - 1 ? 'Back to the first painting →'
    : 'Next painting →';
  $('overlay').hidden = false;
  setMessage('Every lie ringed. The twin confesses.');
  document.querySelectorAll('#levels button').forEach((b, j) =>
    b.classList.toggle('done', state.solved.has(j)));
  syncHud();
}

function useHint() {
  if (!state.running || remaining() === 0) return;
  const pool = scene().diffs.filter((d) => !state.found.has(d.id));
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  state.hints += 1;
  state.score = Math.max(0, state.score - 40);
  sfx.hint();
  setMessage('The gold pulse marks a lie. −40 points.');
  syncHud();
}

// --- rendering -------------------------------------------------------------
function drawPanel(ctx, side, now) {
  const diffs = side === 'right' ? new Set(scene().diffs.map((d) => d.id)) : new Set();
  scene().painter(ctx, diffs);

  // Found rings on both panels, numbered in the order they fell.
  state.foundOrder.forEach((id, i) => {
    const d = scene().diffs.find((x) => x.id === id);
    const pulse = 1 + Math.sin(now / 320 + i) * 0.05;
    ctx.strokeStyle = '#e9b44c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r - 6) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(23,19,31,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, (d.r - 6) * pulse + 3.4, 0, Math.PI * 2); ctx.stroke();
    const bx = d.x + (d.r - 6) * 0.72, by = d.y - (d.r - 6) * 0.72;
    ctx.fillStyle = '#e9b44c';
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1f08';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), bx, by + 0.5);
  });

  // Hint pulse.
  if (state.hintId && now < state.hintUntil) {
    const d = scene().diffs.find((x) => x.id === state.hintId);
    const t = (now % 900) / 900;
    ctx.strokeStyle = `rgba(233,180,76,${1 - t})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, 14 + t * (d.r + 16), 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#e9b44c'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 4, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Wrong-click crosses.
  for (const m of state.wrongMarks) {
    if (m.side !== side || now > m.until) continue;
    const a = Math.max(0, (m.until - now) / 900);
    ctx.strokeStyle = `rgba(231,111,138,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }

  // Keyboard magnifier.
  const cur = state.cursor;
  if (cur.visible && cur.side === side) {
    ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cur.x, cur.y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cur.x - 36, cur.y); ctx.lineTo(cur.x - 14, cur.y);
    ctx.moveTo(cur.x + 14, cur.y); ctx.lineTo(cur.x + 36, cur.y);
    ctx.moveTo(cur.x, cur.y - 36); ctx.lineTo(cur.x, cur.y - 14);
    ctx.moveTo(cur.x, cur.y + 14); ctx.lineTo(cur.x, cur.y + 36);
    ctx.stroke();
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath(); ctx.arc(cur.x, cur.y, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.running && !shotMode) {
    state.seconds += dt;
    $('hud-time').textContent = fmtTime(state.seconds);
  }
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  drawPanel(ctxL, 'left', now);
  drawPanel(ctxR, 'right', now);
  requestAnimationFrame(frame);
}

// --- input -----------------------------------------------------------------
function canvasPoint(ev, canvas) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}
for (const [canvas, side] of [[cvL, 'left'], [cvR, 'right']]) {
  canvas.addEventListener('pointerdown', (ev) => {
    const p = canvasPoint(ev, canvas);
    state.cursor = { ...p, side, visible: false };
    mark(p.x, p.y, side);
  });
}

window.addEventListener('keydown', (ev) => {
  const cur = state.cursor;
  const step = ev.shiftKey ? 4 : 16;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[ev.key]) {
    cur.x = Math.max(0, Math.min(W, cur.x + moves[ev.key][0]));
    cur.y = Math.max(0, Math.min(H, cur.y + moves[ev.key][1]));
    cur.visible = true;
    ev.preventDefault();
  } else if (ev.key === 'Enter' || ev.key === ' ') {
    if (document.activeElement?.tagName !== 'BUTTON') {
      cur.visible = true;
      mark(cur.x, cur.y, cur.side);
      ev.preventDefault();
    }
  } else if (ev.key === 'Tab') {
    cur.side = cur.side === 'left' ? 'right' : 'left';
    cur.visible = true;
    ev.preventDefault();
  } else if (ev.key === 'h' || ev.key === 'H') useHint();
  else if (ev.key === 'r' || ev.key === 'R') { sfx.click(); loadLevel(state.level); }
  else if (ev.key === 'm' || ev.key === 'M') toggleSound();
  else if (/^[1-5]$/.test(ev.key)) { sfx.click(); loadLevel(Number(ev.key) - 1); }
});

function toggleSound() {
  const muted = sfx.toggleMute();
  $('btn-sound').innerHTML = muted ? '♪ Sound off <span class="key">M</span>'
                                   : '♪ Sound on <span class="key">M</span>';
}
$('btn-hint').addEventListener('click', useHint);
$('btn-restart').addEventListener('click', () => { sfx.click(); loadLevel(state.level); });
$('btn-sound').addEventListener('click', toggleSound);
$('ov-next').addEventListener('click', () => {
  sfx.click();
  if (state.solved.size === SCENES.length) state.solved.clear();
  loadLevel((state.level + 1) % SCENES.length);
});

// Level tabs.
const nav = $('levels');
SCENES.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = `${i + 1} · ${s.title}`;
  b.addEventListener('click', () => { sfx.click(); loadLevel(i); });
  nav.appendChild(b);
});

// --- boot / screenshot poses ----------------------------------------------
// ?shot=harbor|market|library|glasshouse|station stages a mid-game frame:
// three lies already ringed, four still hiding, counter showing the rest.
const SHOTS = {
  harbor:   { level: 0, found: ['lamp', 'sail', 'barrel'], seconds: 74, score: 300, misses: 1 },
  market:   { level: 1, found: ['awning', 'lantern', 'cat'], seconds: 96, score: 275, misses: 1 },
  library:  { level: 2, found: ['moon', 'clock', 'lampshade'], seconds: 121, score: 260, misses: 0 },
  glasshouse: { level: 3, found: ['can', 'flower', 'bird'], seconds: 88, score: 300, misses: 0 },
  station:  { level: 4, found: ['star', 'window', 'suitcase'], seconds: 103, score: 275, misses: 1 },
};
if (shotMode && SHOTS[shotMode]) {
  const pose = SHOTS[shotMode];
  loadLevel(pose.level, { keepMessage: true });
  for (const id of pose.found) { state.found.add(id); state.foundOrder.push(id); }
  state.seconds = pose.seconds;
  state.score = pose.score;
  state.misses = pose.misses;
  setMessage(`Found — ${scene().diffs.find((d) => d.id === pose.found[2]).label}. ${remaining()} still hiding.`);
  syncHud();
} else {
  loadLevel(0);
}
requestAnimationFrame(frame);
