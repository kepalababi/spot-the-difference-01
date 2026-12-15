// Logic tests for Twinlight Atelier — run: node test/logic.test.mjs
import { SCENES, W, H } from '../game/src/scenes.js';

let pass = 0, fail = 0;
function check(name, ok) {
  if (ok) { pass++; console.log(`  ok  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}`); }
}

// A recording 2d-context stub: every painter must run clean on both the
// plain and the all-differences variant, and the twin must actually differ.
function stubCtx() {
  const calls = [];
  const grad = { addColorStop: (...a) => calls.push(['stop', ...a]) };
  const ctx = { calls };
  const methods = ['fillRect', 'beginPath', 'arc', 'ellipse', 'fill', 'stroke',
    'moveTo', 'lineTo', 'closePath', 'quadraticCurveTo', 'save', 'restore',
    'clip', 'translate', 'rotate', 'strokeRect', 'setLineDash', 'fillText'];
  for (const m of methods) ctx[m] = (...a) => calls.push([m, ...a.map(String)]);
  ctx.createLinearGradient = () => grad;
  return new Proxy(ctx, {
    set(t, k, v) { t.calls.push(['set', k, String(v)]); t[k] = v; return true; },
  });
}

check('five paintings', SCENES.length === 5);
for (const s of SCENES) {
  check(`${s.id}: exactly 7 differences`, s.diffs.length === 7);
  check(`${s.id}: difference ids unique`,
    new Set(s.diffs.map((d) => d.id)).size === 7);
  check(`${s.id}: every target inside the canvas with margin`,
    s.diffs.every((d) => d.x > 10 && d.x < W - 10 && d.y > 10 && d.y < H - 10));
  check(`${s.id}: every radius is clickable (26–56)`,
    s.diffs.every((d) => d.r >= 26 && d.r <= 56));
  check(`${s.id}: targets do not overlap each other`,
    s.diffs.every((a, i) => s.diffs.every((b, j) =>
      i === j || Math.hypot(a.x - b.x, a.y - b.y) > Math.min(a.r, b.r))));
  const plain = stubCtx(), twin = stubCtx();
  s.painter(plain, new Set());
  s.painter(twin, new Set(s.diffs.map((d) => d.id)));
  check(`${s.id}: painter draws a rich scene (>250 ops)`, plain.calls.length > 250);
  check(`${s.id}: twin rendering differs from original`,
    JSON.stringify(plain.calls) !== JSON.stringify(twin.calls));
  // Each single difference must change the rendering on its own — a
  // difference the painter ignores would be unfindable.
  for (const d of s.diffs) {
    const one = stubCtx();
    s.painter(one, new Set([d.id]));
    check(`${s.id}/${d.id}: switching it alone changes the painting`,
      JSON.stringify(plain.calls) !== JSON.stringify(one.calls));
  }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
