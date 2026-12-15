// Twinlight Atelier — the five paintings.
//
// Every scene is drawn twice from the same painter: once plain (the
// original, left) and once with a set of difference ids switched on (the
// twin, right). A difference is a small, deliberate change inside the
// painting — a lamp that burns cyan instead of amber, a gull that never
// arrived, a clock telling a different hour. The coordinates in each
// scene's `diffs` list are where a player's click must land (either panel)
// to claim that difference; the radius is generous because eyes, not
// pixel-hunting, are the skill being tested.
//
// All art is vector shapes drawn in code. No images, no fonts, no network.

export const W = 560;
export const H = 400;

// --- tiny drawing vocabulary ---------------------------------------------
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function circ(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function ring(c, x, y, r, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 13 * s, col);
  ell(c, x - 22 * s, y + 4 * s, 22 * s, 10 * s, col);
  ell(c, x + 24 * s, y + 4 * s, 24 * s, 11 * s, col);
  ell(c, x + 2 * s, y - 8 * s, 22 * s, 12 * s, col);
}
function gull(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y);
  c.quadraticCurveTo(x - 5 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 7 * s, x + 13 * s, y);
  c.stroke();
}
function star(c, x, y, r, col) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y],
           [x + r * 0.28, y + r * 0.28], [x, y + r],
           [x - r * 0.28, y + r * 0.28], [x - r, y],
           [x - r * 0.28, y - r * 0.28]], col);
}
// Deterministic scatter so both panels agree on every speck.
function speck(i, salt) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// --- Scene 1: Harbor at Dawn ---------------------------------------------
function paintHarbor(c, d) {
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, 250, [[0, '#2e4a7a'], [0.55, '#7fa8c9'], [1, '#f6c177']]));
  // sun + halo
  circ(c, 428, 118, 58, 'rgba(255,214,150,0.35)');
  circ(c, 428, 118, 34, d.has('sun') ? '#ffd9a0' : '#ffdf9e');
  cloud(c, 150, 62, 1.0, 'rgba(255,235,220,0.9)');
  cloud(c, 330, 44, 0.75, 'rgba(255,240,228,0.85)');
  cloud(c, 505, 78, 0.6, 'rgba(255,235,220,0.8)');
  // distant headland
  poly(c, [[0, 232], [120, 178], [250, 222], [360, 196], [560, 238], [560, 262], [0, 262]], '#4a6486');
  poly(c, [[0, 246], [160, 208], [330, 240], [560, 252], [560, 270], [0, 270]], '#38506e');
  // sea
  rect(c, 0, 258, W, 142, grad(c, 0, 258, 0, 400, [[0, '#3d7ea6'], [1, '#1d4e6e']]));
  for (let i = 0; i < 46; i++) {
    const x = speck(i, 3) * W, y = 268 + speck(i, 4) * 118;
    line(c, x, y, x + 10 + speck(i, 5) * 22, y, 'rgba(255,230,190,0.35)', 2);
  }
  // sun path on water
  for (let i = 0; i < 9; i++) {
    const y = 272 + i * 14, wdt = 26 + i * 7;
    line(c, 428 - wdt / 2 + (speck(i, 9) - 0.5) * 18, y, 428 + wdt / 2, y, 'rgba(255,205,130,0.55)', 3);
  }
  // lighthouse on its rock
  poly(c, [[28, 300], [118, 300], [104, 262], [44, 262]], '#5b4a52');
  poly(c, [[52, 266], [96, 266], [90, 150], [58, 150]], '#f4ead8');
  poly(c, [[55, 232], [93, 232], [91, 202], [57, 202]], '#c94f4f');
  poly(c, [[57, 176], [91, 176], [90, 150], [58, 150]], '#c94f4f');
  rect(c, 54, 140, 40, 12, '#37404f');
  rect(c, 62, 112, 24, 28, d.has('lamp') ? '#7fe7dc' : '#ffd166');
  line(c, 74, 112, 74, 140, '#37404f', 3);
  poly(c, [[56, 112], [92, 112], [74, 88]], '#37404f');
  circ(c, 74, 84, 4, '#37404f');
  rect(c, 68, 238, 12, 24, '#37404f'); // door
  circ(c, 74, 189, 6, '#ffe9b0');     // porthole
  // keeper's cottage
  rect(c, 128, 224, 74, 44, '#e8dcc4');
  poly(c, [[122, 226], [208, 226], [165, 198]], '#8a4b3a');
  rect(c, 188, 202, 10, 18, '#6e5546');
  rect(c, 140, 238, 16, 16, '#ffd166');
  rect(c, 172, 238, 16, 16, d.has('window') ? '#33475e' : '#ffd166');
  line(c, 148, 238, 148, 254, '#8a6a4a', 2);
  line(c, 180, 238, 180, 254, '#8a6a4a', 2);
  // big sailboat
  line(c, 322, 196, 322, 292, '#4a3628', 4);
  poly(c, [[326, 202], [326, 282], [378, 282]], d.has('sail') ? '#2a9d8f' : '#e76f51');
  poly(c, [[318, 214], [318, 282], [276, 282]], '#f4ead8');
  poly(c, [[322, 196], [344, 202], [322, 210]], d.has('pennant') ? '#f4d35e' : '#c94f4f');
  poly(c, [[268, 290], [386, 290], [366, 312], [288, 312]], '#6e4530');
  rect(c, 268, 286, 118, 6, '#8a5a3b');
  circ(c, 306, 300, 5, '#ffd166'); circ(c, 330, 300, 5, '#ffd166'); circ(c, 354, 300, 5, '#ffd166');
  // little rowboat
  poly(c, [[452, 322], [524, 322], [508, 340], [466, 340]], '#3f6d5a');
  rect(c, 452, 318, 72, 6, '#5a8a72');
  line(c, 488, 318, 488, 286, '#4a3628', 3);
  poly(c, [[490, 290], [490, 316], [516, 316]], '#f4ead8');
  // pier foreground
  poly(c, [[0, 400], [0, 352], [240, 338], [300, 400]], '#7a5a40');
  for (let i = 0; i < 7; i++) line(c, 6 + i * 36, 356 - i * 2, 30 + i * 38, 400, 'rgba(60,40,24,0.5)', 3);
  rect(c, 30, 322, 34, 30, '#a9713f'); line(c, 30, 337, 64, 337, '#7a4e28', 3);
  rect(c, 70, 330, 28, 22, '#8a5a3b'); line(c, 70, 341, 98, 341, '#64401f', 3);
  if (!d.has('barrel')) {
    ell(c, 138, 330, 15, 20, '#9c6b43');
    line(c, 124, 320, 152, 320, '#64401f', 3);
    line(c, 123, 340, 153, 340, '#64401f', 3);
  }
  // coiled rope + lantern post
  ring(c, 196, 356, 14, '#c9a86a', 5); ring(c, 196, 356, 7, '#b08d4f', 4);
  line(c, 232, 352, 232, 300, '#37404f', 5);
  rect(c, 220, 278, 24, 24, '#ffd166'); rect(c, 218, 272, 28, 7, '#37404f');
  // buoy
  if (!d.has('buoy')) {
    poly(c, [[498, 366], [522, 366], [510, 342]], '#e76f51');
    rect(c, 502, 356, 16, 5, '#f4ead8');
    circ(c, 510, 340, 4, '#ffd166');
  } else {
    poly(c, [[498, 366], [522, 366], [510, 342]], '#2a9d8f');
    rect(c, 502, 356, 16, 5, '#f4ead8');
    circ(c, 510, 340, 4, '#ffd166');
  }
  // gulls
  gull(c, 210, 96, 1, '#33475e');
  gull(c, 262, 74, 0.8, '#33475e');
  if (!d.has('gull')) gull(c, 470, 58, 1.1, '#33475e');
  gull(c, 120, 130, 0.7, '#47607c');
}

// --- Scene 2: The Noon Market --------------------------------------------
function awning(c, x, y, w, colA, colB) {
  const n = 6, sw = w / n;
  for (let i = 0; i < n; i++) {
    poly(c, [[x + i * sw, y], [x + (i + 1) * sw, y],
             [x + (i + 1) * sw + 6, y + 26], [x + i * sw + 6, y + 26]],
         i % 2 ? colB : colA);
    circ(c, x + i * sw + sw / 2 + 6, y + 26, sw / 2, i % 2 ? colB : colA);
  }
}
function fruitPile(c, x, y, col, hi) {
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 5 - r; i++) {
      circ(c, x + i * 17 + r * 8, y - r * 13, 9, col);
      circ(c, x + i * 17 + r * 8 - 3, y - r * 13 - 3, 3, hi);
    }
}
function paintMarket(c, d) {
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, 300, [[0, '#8ec9e8'], [1, '#fdf0d5']]));
  circ(c, 512, 48, 26, '#ffdf8e');
  cloud(c, 110, 48, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 330, 36, 0.7, 'rgba(255,255,255,0.9)');
  // rooftops behind
  rect(c, 0, 120, 150, 150, '#e8b48a'); poly(c, [[-8, 122], [158, 122], [75, 84]], '#b5542f');
  rect(c, 400, 108, 160, 162, '#dfa06f'); poly(c, [[392, 110], [568, 110], [480, 68]], '#9c4a2d');
  rect(c, 150, 138, 260, 132, '#f0c491'); poly(c, [[142, 140], [418, 140], [280, 100]], '#c05f36');
  for (const [x, y] of [[36, 150], [92, 150], [36, 204], [92, 204], [436, 140], [492, 140], [436, 196], [492, 196], [196, 164], [338, 164]]) {
    rect(c, x, y, 26, 34, '#5a7a94'); rect(c, x, y, 26, 6, '#47657c');
    line(c, x + 13, y, x + 13, y + 34, '#47657c', 2);
  }
  // bunting across the square
  c.strokeStyle = '#7a4e28'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(10, 96); c.quadraticCurveTo(280, 150, 550, 92); c.stroke();
  const bunt = ['#e76f51', '#f4d35e', '#2a9d8f', '#e88ca0', '#5a8ac9'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = 10 + t * 540, y = 96 + Math.sin(t * Math.PI) * 34 - t * 4;
    poly(c, [[x - 9, y], [x + 9, y], [x, y + 18]], bunt[i % 5]);
  }
  // ground
  rect(c, 0, 306, W, 94, '#d9b380');
  for (let i = 0; i < 26; i++) {
    const x = speck(i, 21) * W, y = 316 + speck(i, 22) * 76;
    ell(c, x, y, 16, 4, 'rgba(160,120,70,0.35)');
  }
  // left stall — fruit
  rect(c, 34, 252, 170, 58, '#8a5a3b');
  rect(c, 28, 244, 182, 12, '#a9713f');
  line(c, 44, 196, 44, 310, '#6e4530', 6); line(c, 194, 196, 194, 310, '#6e4530', 6);
  awning(c, 26, 168, 186, d.has('awning') ? '#2a9d8f' : '#c94f4f', '#f7ead2');
  fruitPile(c, 52, 238, d.has('apples') ? '#f08c2e' : '#d64545', 'rgba(255,255,255,0.55)');
  fruitPile(c, 138, 238, '#7fb069', 'rgba(255,255,255,0.5)');
  // right stall — pottery & bread
  rect(c, 356, 252, 170, 58, '#7a4e2e');
  rect(c, 350, 244, 182, 12, '#96683c');
  line(c, 366, 196, 366, 310, '#5f3c22', 6); line(c, 516, 196, 516, 310, '#5f3c22', 6);
  awning(c, 348, 168, 186, '#e9a13b', '#f7ead2');
  for (let i = 0; i < 4; i++) {
    const x = 376 + i * 40;
    if (d.has('jar') && i === 2) continue;
    ell(c, x, 230, 13, 16, ['#b5654a', '#7a8ba0', '#c98a3d', '#6d8f71'][i]);
    rect(c, x - 6, 208, 12, 8, ['#96503a', '#5f7186', '#a96f2c', '#55755b'][i]);
  }
  for (let i = 0; i < 3; i++) ell(c, 392 + i * 44, 262, 18, 9, '#e3aa5e');
  // centre fountain
  ell(c, 280, 330, 62, 16, '#9db8c4');
  ell(c, 280, 326, 54, 12, '#bfe0ee');
  rect(c, 272, 282, 16, 44, '#8aa5b2');
  ell(c, 280, 282, 26, 8, '#9db8c4');
  circ(c, 280, 262, 7, '#8aa5b2');
  for (const dx of [-16, -8, 0, 8, 16]) {
    c.strokeStyle = 'rgba(140,200,235,0.8)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(280, 264);
    c.quadraticCurveTo(280 + dx * 1.6, 282, 280 + dx * 2.2, 322); c.stroke();
  }
  // hanging lanterns on a pole
  line(c, 280, 306, 280, 190, '#4a3628', 5);
  line(c, 238, 196, 322, 196, '#4a3628', 4);
  for (const [x, id] of [[248, 'lantern'], [280, null], [312, null]]) {
    if (id && d.has(id)) continue;
    line(c, x, 196, x, 208, '#4a3628', 2);
    ell(c, x, 222, 11, 14, '#e76f51');
    line(c, x - 11, 222, x + 11, 222, '#c2543a', 2);
    rect(c, x - 5, 206, 10, 5, '#8a4b3a');
  }
  // market cat on a crate
  rect(c, 238, 348, 44, 34, '#a9713f'); line(c, 238, 365, 282, 365, '#7a4e28', 3);
  ell(c, 260, 338, 17, 12, '#4a4a55');
  circ(c, 276, 328, 10, '#4a4a55');
  poly(c, [[269, 322], [271, 312], [276, 320]], '#4a4a55');
  poly(c, [[278, 320], [284, 312], [285, 322]], '#4a4a55');
  circ(c, 279, 328, 1.8, '#ffd166');
  if (!d.has('cat')) {
    c.strokeStyle = '#4a4a55'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(245, 342); c.quadraticCurveTo(228, 336, 232, 318); c.stroke();
  }
  // bicycle leaning right
  ring(c, 478, 362, 20, '#37404f', 4); ring(c, 530, 362, 20, '#37404f', 4);
  line(c, 478, 362, 502, 330, '#c94f4f', 4);
  line(c, 502, 330, 530, 362, '#c94f4f', 4);
  line(c, 478, 362, 504, 362, '#c94f4f', 4);
  line(c, 502, 330, 500, 320, '#37404f', 4); line(c, 490, 320, 512, 320, '#37404f', 4);
  // sign board
  rect(c, 96, 330, 52, 40, '#f7ead2'); rect(c, 96, 330, 52, 40, 'rgba(0,0,0,0)');
  c.strokeStyle = '#7a4e28'; c.lineWidth = 3; c.strokeRect(96, 330, 52, 40);
  if (d.has('sign')) { circ(c, 122, 350, 11, '#f08c2e'); line(c, 122, 339, 126, 332, '#5a8a3c', 3); }
  else { circ(c, 122, 352, 11, '#d64545'); line(c, 122, 341, 126, 334, '#5a8a3c', 3); }
  line(c, 104, 370, 100, 386, '#7a4e28', 4); line(c, 140, 370, 144, 386, '#7a4e28', 4);
  // parasol over crates, far left
  poly(c, [[6, 300], [66, 300], [36, 268]], d.has('parasol') ? '#5a8ac9' : '#e88ca0');
  line(c, 36, 300, 36, 344, '#6e4530', 4);
  rect(c, 14, 344, 44, 30, '#96683c');
}

// --- Scene 3: The Observatory Library ------------------------------------
function paintLibrary(c, d) {
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, 400, [[0, '#2b2440'], [1, '#3d3157']]));
  // floorboards
  rect(c, 0, 330, W, 70, '#4a3527');
  for (let i = 0; i < 8; i++) line(c, 0, 338 + i * 9, W, 338 + i * 9, 'rgba(30,20,12,0.55)', 2);
  // rug
  ell(c, 280, 368, 170, 26, '#7a3b4f');
  ell(c, 280, 368, 138, 19, '#96506a');
  ell(c, 280, 368, 100, 13, '#7a3b4f');
  // arched window with night sky
  c.save();
  c.beginPath();
  c.moveTo(196, 268); c.lineTo(196, 120);
  c.arc(280, 120, 84, Math.PI, 0);
  c.lineTo(364, 268); c.closePath(); c.clip();
  rect(c, 190, 30, 180, 245, grad(c, 0, 30, 0, 275, [[0, '#101c3f'], [1, '#2c4470']]));
  for (let i = 0; i < 42; i++) {
    const x = 200 + speck(i, 31) * 160, y = 44 + speck(i, 32) * 210;
    if (d.has('star') && i === 7) continue;
    circ(c, x, y, speck(i, 33) * 1.8 + 0.7, 'rgba(255,246,214,0.9)');
  }
  if (d.has('star')) { /* the bright star is gone; keep a faint speck */ circ(c, 232, 84, 1, 'rgba(255,246,214,0.5)'); }
  else star(c, 232, 84, 9, '#ffe9a8');
  // moon: crescent vs full
  if (d.has('moon')) { circ(c, 322, 88, 21, '#f6ecd2'); circ(c, 314, 82, 4, '#e2d3ac'); circ(c, 330, 96, 3, '#e2d3ac'); }
  else {
    circ(c, 322, 88, 21, '#f6ecd2');
    circ(c, 334, 80, 18, '#16264c');
  }
  poly(c, [[190, 268], [250, 216], [320, 252], [370, 226], [370, 275], [190, 275]], '#1a2c4e');
  c.restore();
  c.strokeStyle = '#c9a86a'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(196, 268); c.lineTo(196, 120);
  c.arc(280, 120, 84, Math.PI, 0); c.lineTo(364, 268); c.stroke();
  line(c, 280, 38, 280, 268, '#c9a86a', 4);
  line(c, 196, 176, 364, 176, '#c9a86a', 4);
  rect(c, 186, 266, 188, 10, '#a9874f');
  // bookshelves left + right
  const bookCols = ['#b5542f', '#2a7a8c', '#c9a227', '#6d8f71', '#7a4a7e', '#a63d40', '#3d5a80', '#d08c3a'];
  for (const sx of [22, 428]) {
    rect(c, sx, 66, 110, 266, '#3a2a1e');
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = 84 + shelf * 64;
      rect(c, sx + 6, y + 44, 98, 7, '#5a4230');
      let x = sx + 10;
      for (let b = 0; b < 8; b++) {
        const bw = 9 + speck(shelf * 8 + b, sx) * 5;
        const bh = 34 + speck(b, shelf + sx) * 9;
        const isTarget = sx === 22 && shelf === 1 && b === 4;
        if (!(isTarget && d.has('book'))) {
          rect(c, x, y + 44 - bh, bw, bh, isTarget && d.has('bookcol') ? '#2a9d8f' : bookCols[(b + shelf * 3 + (sx > 100 ? 2 : 0)) % 8]);
          rect(c, x + 1.5, y + 44 - bh + 5, bw - 3, 3, 'rgba(246,236,210,0.75)');
        }
        x += bw + 2.5;
      }
    }
  }
  // clock on the wall between shelf and window (left)
  circ(c, 164, 96, 26, '#f2e6cc'); ring(c, 164, 96, 26, '#a9874f', 5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 164 + Math.sin(a) * 20, 96 - Math.cos(a) * 20,
            164 + Math.sin(a) * 23, 96 - Math.cos(a) * 23, '#5a4632', 2);
  }
  const hourA = (d.has('clock') ? 9.2 : 7.05) * Math.PI / 6;
  const minA = (d.has('clock') ? 12 : 2) * Math.PI / 30;
  line(c, 164, 96, 164 + Math.sin(hourA) * 13, 96 - Math.cos(hourA) * 13, '#3a2c1c', 4);
  line(c, 164, 96, 164 + Math.sin(minA) * 19, 96 - Math.cos(minA) * 19, '#3a2c1c', 3);
  circ(c, 164, 96, 3, '#a63d40');
  // telescope aimed at the window
  line(c, 252, 352, 226, 398, '#6e5546', 6);
  line(c, 252, 352, 278, 398, '#6e5546', 6);
  line(c, 252, 352, 252, 398, '#5a4636', 6);
  c.save(); c.translate(258, 330); c.rotate(-0.62);
  rect(c, -14, -13, 118, 26, '#b08d4f');
  rect(c, 78, -15, 26, 30, d.has('scope') ? '#2a7a8c' : '#8a6a34');
  rect(c, -34, -8, 22, 16, '#6e5546');
  circ(c, 104, 0, 10, '#bfe0ee');
  c.restore();
  // globe on stand (right of window)
  line(c, 398, 330, 398, 368, '#6e5546', 6);
  poly(c, [[378, 372], [418, 372], [408, 360], [388, 360]], '#5a4230');
  circ(c, 398, 306, 30, '#3d7ea6');
  ell(c, 386, 294, 13, 9, '#7fb069', -0.5);
  ell(c, 412, 316, 10, 13, '#7fb069', 0.4);
  if (!d.has('globe')) ell(c, 404, 288, 7, 5, '#8fbf7a', 0.3);
  c.strokeStyle = 'rgba(246,236,210,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.ellipse(398, 306, 30, 11, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(398, 306, 11, 30, 0, 0, Math.PI * 2); c.stroke();
  // reading lamp + armchair (left foreground)
  line(c, 150, 398, 150, 300, '#37404f', 5);
  poly(c, [[126, 300], [174, 300], [162, 262], [138, 262]], d.has('lampshade') ? '#2a9d8f' : '#e9a13b');
  circ(c, 150, 292, 26, 'rgba(255,209,102,0.20)');
  ell(c, 92, 356, 44, 34, '#6d3b4f');
  rect(c, 52, 306, 80, 62, '#7a4459');
  ell(c, 92, 312, 42, 16, '#8a5068');
  rect(c, 46, 340, 20, 40, '#6d3b4f'); rect(c, 118, 340, 20, 40, '#6d3b4f');
  rect(c, 74, 344, 38, 10, '#f2e6cc'); // open book on the chair
  line(c, 93, 344, 93, 354, '#c9b48a', 2);
  // owl on the right shelf top
  ell(c, 482, 52, 15, 18, '#8a6a4a');
  circ(c, 476, 46, 6, '#f2e6cc'); circ(c, 489, 46, 6, '#f2e6cc');
  circ(c, 476, 46, 2.6, '#2b2440'); circ(c, 489, 46, 2.6, '#2b2440');
  poly(c, [[479, 52], [486, 52], [482, 58]], '#e9a13b');
  if (!d.has('owl')) { ell(c, 482, 62, 8, 9, '#a9874f'); }
}

// --- Scene 4: The Glasshouse ---------------------------------------------
function leafy(c, x, y, s, colA, colB) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    ell(c, x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, 17 * s, 7 * s,
        i % 2 ? colA : colB, a);
  }
}
function paintGlasshouse(c, d) {
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, 400, [[0, '#bfe6d8'], [0.6, '#e8f6da'], [1, '#cfe8b8']]));
  // glass panes
  c.strokeStyle = 'rgba(90,140,130,0.55)'; c.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 140, 0); c.lineTo(i * 140, 330); c.stroke(); }
  for (let i = 0; i <= 3; i++) { c.beginPath(); c.moveTo(0, i * 110); c.lineTo(W, i * 110); c.stroke(); }
  poly(c, [[0, 0], [180, 0], [60, 330], [0, 330]], 'rgba(255,255,255,0.20)');
  poly(c, [[330, 0], [430, 0], [300, 330], [240, 330]], 'rgba(255,255,255,0.14)');
  circ(c, 492, 52, 30, 'rgba(255,236,170,0.9)');
  // hanging plants
  for (const [x, len] of [[84, 74], [280, 58], [476, 82]]) {
    line(c, x, 0, x, len, '#5a7a4a', 3);
    poly(c, [[x - 20, len], [x + 20, len], [x + 13, len + 24], [x - 13, len + 24]], '#b5654a');
    leafy(c, x, len - 4, 0.8, '#4a8a4f', '#67ab5e');
    for (let i = 0; i < 4; i++) {
      const vx = x - 18 + i * 12;
      c.strokeStyle = '#4a8a4f'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(vx, len + 18);
      c.quadraticCurveTo(vx + 6, len + 44, vx - 2, len + 62 + (i % 2) * 12); c.stroke();
      ell(c, vx - 2, len + 64 + (i % 2) * 12, 7, 4, '#67ab5e', 0.6);
    }
  }
  // ground + path
  rect(c, 0, 330, W, 70, '#8fbf7a');
  poly(c, [[236, 400], [324, 400], [302, 330], [258, 330]], '#e3d3ae');
  for (let i = 0; i < 5; i++) ell(c, 280, 342 + i * 14, 20 - i * 1.5, 5, '#d3bf96');
  // fountain centre-back
  ell(c, 280, 322, 56, 14, '#a8c8bc');
  ell(c, 280, 318, 47, 10, '#c4e6f2');
  rect(c, 273, 272, 14, 46, '#93b3a4');
  ell(c, 280, 272, 24, 7, '#a8c8bc');
  circ(c, 280, 254, 6, '#93b3a4');
  for (const dx of [-14, -7, 0, 7, 14]) {
    c.strokeStyle = 'rgba(110,190,225,0.85)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(280, 256);
    c.quadraticCurveTo(280 + dx * 1.7, 278, 280 + dx * 2.3, 314); c.stroke();
  }
  if (!d.has('frog')) {
    ell(c, 330, 316, 11, 8, '#5a9a4f');
    circ(c, 324, 309, 4, '#5a9a4f'); circ(c, 336, 309, 4, '#5a9a4f');
    circ(c, 324, 309, 1.8, '#1e3320'); circ(c, 336, 309, 1.8, '#1e3320');
  }
  // big potted plants left & right
  for (const [x, flip] of [[78, 1], [482, -1]]) {
    poly(c, [[x - 34, 330], [x + 34, 330], [x + 26, 382], [x - 26, 382]], '#b5654a');
    rect(c, x - 37, 320, 74, 14, '#96503a');
    if (x < 200 && !d.has('potstripe')) rect(c, x - 30, 352, 60, 8, '#f4d35e');
    if (x < 200 && d.has('potstripe')) rect(c, x - 30, 352, 60, 8, '#2a9d8f');
    line(c, x, 322, x, 252, '#3f7a44', 7);
    leafy(c, x, 238, 1.7, '#3f8a4a', '#5da85e');
    leafy(c, x - 34 * flip, 272, 1.1, '#4a9a52', '#6fbc6a');
    leafy(c, x + 36 * flip, 278, 1.0, '#3f8a4a', '#5da85e');
  }
  // flower bed foreground
  const flowers = ['#e88ca0', '#f4d35e', '#e76f51', '#b388d9', '#f2f2f2', '#e88ca0', '#f4d35e'];
  for (let i = 0; i < 14; i++) {
    const x = 26 + i * 39 + (i % 2) * 8, y = 378 + (i % 3) * 7;
    if (x > 232 && x < 330) continue;
    line(c, x, y + 14, x, y, '#3f7a44', 3);
    const isTarget = i === 3;
    const col = isTarget && d.has('flower') ? '#5a8ac9' : flowers[i % 7];
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5 - Math.PI / 2;
      circ(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, col);
    }
    circ(c, x, y, 3.6, '#f7b731');
  }
  // watering can
  const canCol = d.has('can') ? '#c94f4f' : '#2a9d8f';
  poly(c, [[150, 344], [196, 344], [190, 380], [156, 380]], canCol);
  poly(c, [[150, 352], [118, 330], [126, 322], [152, 340]], canCol);
  ell(c, 120, 326, 9, 6, canCol, -0.7);
  c.strokeStyle = canCol; c.lineWidth = 6;
  c.beginPath(); c.arc(173, 344, 20, Math.PI, 0); c.stroke();
  line(c, 196, 356, 216, 344, canCol, 6);
  // butterfly
  if (!d.has('butterfly')) {
    ell(c, 336, 160, 15, 10, '#e88ca0', -0.6);
    ell(c, 364, 160, 15, 10, '#e88ca0', 0.6);
    ell(c, 340, 178, 11, 8, '#b388d9', 0.5);
    ell(c, 360, 178, 11, 8, '#b388d9', -0.5);
    ell(c, 350, 170, 4, 15, '#4a3a55');
    line(c, 350, 156, 340, 142, '#4a3a55', 2);
    line(c, 350, 156, 360, 142, '#4a3a55', 2);
    circ(c, 339, 141, 2.6, '#4a3a55'); circ(c, 361, 141, 2.6, '#4a3a55');
  }
  // snail on the path edge
  ell(c, 352, 382, 20, 7, '#c9b48a');
  circ(c, 344, 372, 13, '#e08a5a');
  ring(c, 344, 372, 8, '#b5654a', 3); ring(c, 344, 372, 3.5, '#96503a', 2.5);
  line(c, 368, 378, 374, 364, '#c9b48a', 3);
  line(c, 362, 378, 364, 362, '#c9b48a', 3);
  circ(c, 375, 363, 3, '#8a6a4a'); circ(c, 364, 361, 3, '#8a6a4a');
  // lantern hanging right of fountain
  line(c, 392, 110, 392, 140, '#5a4632', 3);
  if (!d.has('lantern')) {
    rect(c, 380, 140, 24, 30, '#ffd166');
    rect(c, 377, 134, 30, 7, '#5a4632');
    rect(c, 377, 169, 30, 6, '#5a4632');
    line(c, 392, 140, 392, 170, '#c9a227', 2);
  }
  // birdhouse left-back
  line(c, 168, 330, 168, 236, '#8a6a4a', 6);
  rect(c, 146, 196, 44, 42, '#e9a13b');
  poly(c, [[140, 198], [196, 198], [168, 172]], '#b5542f');
  circ(c, 168, 214, 9, '#5a3a22');
  line(c, 158, 230, 178, 230, '#8a6a4a', 4);
  if (!d.has('bird')) {
    ell(c, 168, 224, 7, 6, '#5a8ac9');
    circ(c, 174, 218, 4.5, '#5a8ac9');
    poly(c, [[178, 218], [184, 220], [178, 222]], '#f7b731');
  }
}

// --- Scene 5: The Night Station ------------------------------------------
function paintStation(c, d) {
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, 300, [[0, '#141c38'], [0.7, '#2c3a63'], [1, '#4a4a72']]));
  for (let i = 0; i < 70; i++) {
    const x = speck(i, 41) * W, y = speck(i, 42) * 190;
    if (d.has('star') && i === 11) continue;
    circ(c, x, y, speck(i, 43) * 1.6 + 0.6, 'rgba(255,246,214,0.85)');
  }
  if (!d.has('star')) star(c, 96, 62, 10, '#ffe9a8');
  // moon + halo
  circ(c, 486, 66, 44, 'rgba(246,236,210,0.18)');
  circ(c, 486, 66, 27, '#f6ecd2');
  circ(c, 477, 58, 5, '#e2d3ac'); circ(c, 494, 76, 4, '#e2d3ac'); circ(c, 492, 54, 3, '#e2d3ac');
  // station building + clock tower
  rect(c, 330, 150, 230, 130, '#4a3a4f');
  poly(c, [[322, 152], [568, 152], [445, 112]], '#33273a');
  rect(c, 418, 62, 54, 96, '#55445e');
  poly(c, [[412, 64], [478, 64], [445, 26]], '#2b2033');
  circ(c, 445, 104, 21, '#f2e6cc'); ring(c, 445, 104, 21, '#c9a86a', 4);
  const hourA = (d.has('clock') ? 11.55 : 8.9) * Math.PI / 6;
  const minA = (d.has('clock') ? 33 : 54) * Math.PI / 30;
  line(c, 445, 104, 445 + Math.sin(hourA) * 11, 104 - Math.cos(hourA) * 11, '#3a2c1c', 4);
  line(c, 445, 104, 445 + Math.sin(minA) * 16, 104 - Math.cos(minA) * 16, '#3a2c1c', 3);
  circ(c, 445, 104, 2.6, '#a63d40');
  for (const [x, lit] of [[356, 1], [396, 1], [486, 1], [522, 0]]) {
    rect(c, x, 188, 24, 36, lit ? '#ffd166' : '#2c3a55');
    line(c, x + 12, 188, x + 12, 224, '#33273a', 2);
    poly(c, [[x - 3, 188], [x + 27, 188], [x + 12, 174]], '#33273a');
  }
  rect(c, 436, 232, 30, 48, '#33273a');
  circ(c, 451, 222, 9, '#ffd166');
  // platform
  rect(c, 0, 300, W, 100, '#3d3d4d');
  rect(c, 0, 300, W, 10, '#565668');
  for (let i = 0; i < 12; i++) line(c, i * 50, 400, i * 50 + 26, 312, 'rgba(20,20,30,0.5)', 3);
  line(c, 0, 322, W, 322, '#f4d35e', 4);
  // rails hint at bottom
  line(c, 0, 388, W, 388, '#8a93a5', 4);
  // locomotive
  rect(c, 36, 226, 150, 52, '#2f5d50');
  rect(c, 36, 226, 150, 10, d.has('stripe') ? '#f4d35e' : '#c94f4f');
  rect(c, 150, 184, 56, 94, '#35685a');
  rect(c, 142, 176, 72, 12, '#24473d');
  rect(c, 162, 196, 30, 30, '#ffd166');
  line(c, 177, 196, 177, 226, '#24473d', 3);
  rect(c, 52, 196, 22, 32, '#24473d'); // chimney
  rect(c, 46, 188, 34, 10, '#1d3a32');
  circ(c, 104, 220, 13, '#c9a86a'); // dome
  circ(c, 44, 252, 11, '#ffe9a8');  // headlamp
  poly(c, [[44, 241], [44, 263], [6, 282], [6, 232]], 'rgba(255,233,168,0.20)');
  poly(c, [[28, 278], [60, 278], [36, 306]], '#8a4b3a'); // cowcatcher
  rect(c, 28, 274, 196, 10, '#24473d');
  for (const [x, r] of [[70, 20], [126, 20], [178, 16]]) {
    circ(c, x, 302 - r + 20, r, '#2b2b36');
    ring(c, x, 302 - r + 20, r - 4, '#8a93a5', 3);
    circ(c, x, 302 - r + 20, 5, '#c9a86a');
    for (let s = 0; s < 4; s++) {
      const a = s * Math.PI / 4 + 0.4;
      line(c, x, 302 - r + 20, x + Math.cos(a) * (r - 5), 302 - r + 20 + Math.sin(a) * (r - 5), '#565668', 3);
    }
  }
  // steam puffs
  cloud(c, 66, 168, 0.8, 'rgba(240,244,250,0.92)');
  cloud(c, 104, 140, 1.0, 'rgba(240,244,250,0.85)');
  cloud(c, 152, 112, 1.2, 'rgba(240,244,250,0.75)');
  // carriage
  rect(c, 232, 204, 168, 74, '#6d3b4f');
  rect(c, 226, 194, 180, 14, '#4f2a3a');
  rect(c, 232, 262, 168, 8, '#c9a86a');
  for (let i = 0; i < 4; i++) {
    const x = 246 + i * 40;
    const lit = !(d.has('window') && i === 1);
    rect(c, x, 220, 28, 32, lit ? '#ffd166' : '#2c3a55');
    line(c, x + 14, 220, x + 14, 252, '#4f2a3a', 2);
    if (lit && i === 2) { circ(c, x + 14, 236, 6, '#8a5a3b'); ell(c, x + 14, 248, 8, 5, '#5a7a94'); }
  }
  for (const x of [262, 366]) {
    circ(c, x, 292, 15, '#2b2b36'); ring(c, x, 292, 11, '#8a93a5', 3); circ(c, x, 292, 4, '#c9a86a');
  }
  // platform lamps
  for (const [x, id] of [[452, 'lamp'], [96, null]]) {
    line(c, x, 356, x, 268, '#23232f', 6);
    if (id && d.has(id)) {
      circ(c, x, 258, 10, '#565668');
    } else {
      circ(c, x, 258, 26, 'rgba(255,209,102,0.22)');
      circ(c, x, 258, 11, '#ffd166');
    }
    poly(c, [[x - 14, 252], [x + 14, 252], [x, 238]], '#23232f');
  }
  // bench + suitcase + cat
  rect(c, 470, 330, 76, 8, '#6e4530');
  rect(c, 470, 312, 76, 7, '#7a4e2e');
  line(c, 478, 338, 478, 358, '#4a3628', 5); line(c, 538, 338, 538, 358, '#4a3628', 5);
  rect(c, 486, 292, 40, 30, d.has('suitcase') ? '#2a7a8c' : '#b5542f');
  rect(c, 486, 292, 40, 7, 'rgba(0,0,0,0.25)');
  line(c, 506, 292, 506, 322, 'rgba(0,0,0,0.3)', 3);
  c.strokeStyle = '#4a3628'; c.lineWidth = 4;
  c.beginPath(); c.arc(506, 292, 9, Math.PI, 0); c.stroke();
  ell(c, 430, 352, 16, 10, '#23232f');
  circ(c, 444, 344, 9, '#23232f');
  poly(c, [[438, 338], [440, 330], [444, 337]], '#23232f');
  poly(c, [[446, 337], [451, 330], [452, 338]], '#23232f');
  circ(c, 447, 344, 1.7, '#ffd166');
  // station sign
  rect(c, 268, 150, 118, 30, '#f2e6cc');
  c.strokeStyle = '#4a3a4f'; c.lineWidth = 3; c.strokeRect(268, 150, 118, 30);
  line(c, 282, 180, 282, 204, '#33273a', 5); line(c, 372, 180, 372, 204, '#33273a', 5);
  if (d.has('sign')) star(c, 327, 165, 11, '#c94f4f');
  else { circ(c, 327, 165, 10, '#c94f4f'); ring(c, 327, 165, 10, '#8a2f2f', 2.5); }
  for (const x of [286, 302, 352, 368]) rect(c, x, 160, 10, 10, '#4a3a4f');
}

// --- the catalogue ---------------------------------------------------------
export const SCENES = [
  {
    id: 'harbor', title: 'Harbor at Dawn', painter: paintHarbor,
    blurb: 'A lighthouse, two boats, and a sun that cannot agree with itself.',
    diffs: [
      { id: 'lamp', x: 74, y: 126, r: 30, label: 'the lighthouse lamp burns cyan' },
      { id: 'gull', x: 470, y: 58, r: 34, label: 'a gull never arrived' },
      { id: 'sail', x: 350, y: 246, r: 42, label: 'the great sail turned teal' },
      { id: 'pennant', x: 333, y: 203, r: 28, label: 'the pennant changed colour' },
      { id: 'window', x: 180, y: 246, r: 28, label: 'a cottage window went dark' },
      { id: 'barrel', x: 138, y: 330, r: 34, label: 'the barrel vanished from the pier' },
      { id: 'buoy', x: 510, y: 354, r: 32, label: 'the buoy was repainted' },
    ],
  },
  {
    id: 'market', title: 'The Noon Market', painter: paintMarket,
    blurb: 'Fruit, pottery, a fountain, and one cat keeping secrets.',
    diffs: [
      { id: 'awning', x: 119, y: 182, r: 52, label: 'the fruit-stall awning turned green' },
      { id: 'apples', x: 84, y: 226, r: 42, label: 'the apples became oranges' },
      { id: 'lantern', x: 248, y: 222, r: 30, label: 'a lantern is missing' },
      { id: 'jar', x: 456, y: 226, r: 34, label: 'a pottery jar walked away' },
      { id: 'cat', x: 240, y: 330, r: 36, label: 'the cat lost its tail' },
      { id: 'sign', x: 122, y: 350, r: 34, label: 'the sign paints a different fruit' },
      { id: 'parasol', x: 36, y: 286, r: 40, label: 'the parasol changed colour' },
    ],
  },
  {
    id: 'library', title: 'The Observatory Library', painter: paintLibrary,
    blurb: 'Star charts, a telescope, and an owl who saw everything.',
    diffs: [
      { id: 'moon', x: 322, y: 88, r: 36, label: 'the moon filled in' },
      { id: 'star', x: 232, y: 84, r: 30, label: 'the bright star went out' },
      { id: 'clock', x: 164, y: 96, r: 36, label: 'the clock tells another hour' },
      { id: 'book', x: 72, y: 176, r: 36, label: 'a book is missing from the shelf' },
      { id: 'scope', x: 330, y: 282, r: 40, label: 'the telescope band changed colour' },
      { id: 'globe', x: 404, y: 290, r: 34, label: 'a continent sank beneath the globe' },
      { id: 'lampshade', x: 150, y: 282, r: 40, label: 'the reading lamp changed shade' },
    ],
  },
  {
    id: 'glasshouse', title: 'The Glasshouse', painter: paintGlasshouse,
    blurb: 'Warm glass, wet leaves, and small tenants everywhere.',
    diffs: [
      { id: 'butterfly', x: 350, y: 170, r: 40, label: 'the butterfly fluttered off' },
      { id: 'flower', x: 151, y: 385, r: 27, label: 'one flower bloomed blue' },
      { id: 'can', x: 166, y: 352, r: 38, label: 'the watering can was repainted' },
      { id: 'potstripe', x: 78, y: 356, r: 40, label: 'the great pot changed its stripe' },
      { id: 'lantern', x: 392, y: 154, r: 34, label: 'the hanging lantern is gone' },
      { id: 'frog', x: 330, y: 314, r: 32, label: 'the fountain frog hopped away' },
      { id: 'bird', x: 168, y: 220, r: 32, label: 'the birdhouse stands empty' },
    ],
  },
  {
    id: 'station', title: 'The Night Station', painter: paintStation,
    blurb: 'Last train, lit windows, and a clock that lies politely.',
    diffs: [
      { id: 'star', x: 96, y: 62, r: 32, label: 'the bright star went out' },
      { id: 'clock', x: 445, y: 104, r: 34, label: 'the tower clock tells another hour' },
      { id: 'stripe', x: 110, y: 231, r: 48, label: 'the locomotive stripe turned gold' },
      { id: 'window', x: 300, y: 236, r: 34, label: 'a carriage window went dark' },
      { id: 'lamp', x: 452, y: 258, r: 36, label: 'a platform lamp burned out' },
      { id: 'suitcase', x: 506, y: 307, r: 36, label: 'the suitcase changed colour' },
      { id: 'sign', x: 327, y: 165, r: 34, label: 'the station sign grew a star' },
    ],
  },
];
