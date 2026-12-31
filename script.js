'use strict';

/* ===== TÙY CHỈNH Ở ĐÂY ===== */
const CONFIG = {
  recipient: 'Gửi Đan - cục cưng nhỏ bé của chị',                      // Tên người nhận, ví dụ: 'Gửi Lan' (để trống thì ẩn)
  message: 'for you ♥ - happy 4th anniversary - yêu em nhiều ',               // Lời nhắn
  credit: '@alishsharma on tiktok!',  // Ghi công tác giả gốc
  spinSpeed: 0.6,                     // Tốc độ xoay
  hearts: 18,                         // Số trái tim bay
  youtubeId: 'EsfICtUbS6w'            // Video nhạc nền trên YouTube
};

/* ===== Port từ bouquet3d.py ===== */
const FPS = 24, TILT = 0.30, CAM_DIST = 4.0, PIVOT_Y = 0.2, TAU = 2 * Math.PI;

const WHITE = [244,248,251,254,255,231], PINK = [125,162,168,205,211,218,225],
  RED = [52,88,124,160,196,203], PURPLE = [54,91,97,134,140,183],
  YELLOW = [136,178,214,220,226,229], ORANGE = [130,166,202,208,214,216],
  GOLD_CENTER = [94,136,178,214,220], DARK_CENTER = [52,58,94,130,136],
  GREENS = [22,28,28,34,35,71,77,114], PAPER = [101,144,187,223,230,231],
  RIBBON = [88,125,161,197,204,211], HEART_COLORS = [161,197,204,205,211,218],
  MSG_COLORS = [161,168,205,211,218,225,218,211,205,168];
const SHADE = '.:-=+*%@', PETAL_SHADE = '+*#%';

// Bảng màu xterm-256 giống terminal
function xterm(n) {
  if (n >= 232) { const g = 8 + 10 * (n - 232); return `rgb(${g},${g},${g})`; }
  const v = [0,95,135,175,215,255], i = n - 16;
  return `rgb(${v[Math.floor(i / 36)]},${v[Math.floor(i / 6) % 6]},${v[i % 6]})`;
}

// Bộ sinh số ngẫu nhiên giống hệt random.Random(seed) của Python (MT19937)
function pyRandom(seed) {
  const N = 624, mt = new Uint32Array(N);
  mt[0] = 19650218;
  for (let i = 1; i < N; i++) mt[i] = Math.imul(1812433253, mt[i-1] ^ (mt[i-1] >>> 30)) + i;
  let i = 1;
  for (let k = 0; k < N; k++) {
    mt[i] = (mt[i] ^ Math.imul(mt[i-1] ^ (mt[i-1] >>> 30), 1664525)) + seed;
    if (++i >= N) { mt[0] = mt[N-1]; i = 1; }
  }
  for (let k = 0; k < N - 1; k++) {
    mt[i] = (mt[i] ^ Math.imul(mt[i-1] ^ (mt[i-1] >>> 30), 1566083941)) - i;
    if (++i >= N) { mt[0] = mt[N-1]; i = 1; }
  }
  mt[0] = 0x80000000;
  let idx = N;
  function next() {
    if (idx >= N) {
      for (let k = 0; k < N; k++) {
        const y = (mt[k] & 0x80000000) | (mt[(k+1) % N] & 0x7fffffff);
        mt[k] = mt[(k+397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
      }
      idx = 0;
    }
    let y = mt[idx++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    return (y ^ (y >>> 18)) >>> 0;
  }
  const random = () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
  return { random, uniform: (a, b) => a + (b - a) * random() };
}

const norm = v => { const m = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2) || 1; return v.map(x => x / m); };
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const add = (p, d, k) => [p[0]+d[0]*k, p[1]+d[1]*k, p[2]+d[2]*k];
const clamp = b => Math.min(0.999, Math.max(0, b));
const [LX, LY, LZ] = norm([-0.45, 0.6, 0.66]);

const DISC_TYPES = [
  [WHITE, GOLD_CENTER, 13], [PINK, GOLD_CENTER, 8], [RED, DARK_CENTER, 6],
  [PURPLE, GOLD_CENTER, 7], [YELLOW, DARK_CENTER, 12], [ORANGE, DARK_CENTER, 9]
];
const TULIP_COLORS = [RED, PINK, YELLOW];

function buildScene() {
  const rnd = pyRandom(21);
  const pts = [], flowers = [], neck = [0, -0.12, 0];
  const pt = (x, y, z, nx, ny, nz, pal, tone, two, ch) => pts.push([x, y, z, nx, ny, nz, pal, tone, two, ch]);

  // Đầu hoa xếp theo góc vàng
  const C = [0, 0.12, 0], D = 0.64, N = 10, golden = Math.PI * (3 - Math.sqrt(5)), heads = [];
  for (let i = 0; i < N; i++) {
    const el = (88 - 60 * Math.sqrt(i / (N - 1))) * Math.PI / 180, az = i * golden;
    const d = [Math.cos(el)*Math.cos(az), Math.sin(el), Math.cos(el)*Math.sin(az)];
    heads.push([add(C, d, D * rnd.uniform(0.92, 1.05)), norm(d)]);
  }

  const tulips = [3, 8];
  let discI = 0;
  heads.forEach(([pos, axis], idx) => {
    const base = add(pos, axis, -0.03);
    for (let j = 0; j < 70; j++) { // cuống
      const t = j / 69;
      pt(base[0] + (neck[0]-base[0])*t, base[1] + (neck[1]-base[1])*t, base[2] + (neck[2]-base[2])*t,
         axis[0], 0, axis[2], GREENS, -0.15, true, null);
    }
    if (tulips.includes(idx)) {
      const n = tulips.filter(k => k < idx).length;
      flowers.push([pos, 'tulip', TULIP_COLORS[n % 3], null, 0, 0.11, rnd.uniform(0, 6.28)]);
    } else {
      const [petals, center, nPet] = DISC_TYPES[discI++ % DISC_TYPES.length];
      const R = rnd.uniform(0.12, 0.14);
      flowers.push([pos, 'disc', petals, center, nPet, R, rnd.uniform(0, 6.28)]);
    }
  });

  for (let i = 0; i < 8; i++) { // lá
    const a = (i + 0.4) / 8 * TAU, c = Math.cos(a), s = Math.sin(a);
    const base = [0.26*c, 0.30, 0.26*s], d = norm([c, 0.15, s]), side = [-s, 0, c];
    const n = norm(cross(side, d)), L = 0.30, W = 0.07;
    for (let ti = 0; ti < 32; ti++) {
      const t = ti / 31;
      for (let wi = -5; wi <= 5; wi++) {
        const w = wi / 5, curl = 0.025*w*w, bulge = W * Math.sin(Math.PI*t) * w;
        pt(base[0] + d[0]*L*t + side[0]*bulge + n[0]*curl,
           base[1] + d[1]*L*t - 0.10*t*t + n[1]*curl,
           base[2] + d[2]*L*t + side[2]*bulge + n[2]*curl,
           n[0], n[1], n[2], GREENS, wi === 0 ? -0.25 : 0, true, null);
      }
    }
  }

  const y0 = -0.20, y1 = 0.30, r0 = 0.06, r1 = 0.36, k = (r1-r0) / (y1-y0);
  for (let i = 0; i < 50; i++) { // giấy gói
    const t = i / 49, r = r0 + (r1-r0)*t, count = Math.max(8, Math.floor(170*r));
    for (let j = 0; j < count; j++) {
      const ph = (j + rnd.random()) / count * TAU, c = Math.cos(ph), s = Math.sin(ph);
      let y = y0 + (y1-y0)*t;
      if (t > 0.9) y += 0.03 * Math.sin(9*ph);
      const nn = norm([c, -k, s]);
      pt(r*c, y, r*s, nn[0], nn[1], nn[2], PAPER, 0.3 * (Math.abs(Math.sin(5*ph)) - 0.6), false, null);
    }
  }

  for (let i = 0; i < 7; i++) { // thân dưới
    const a = i / 7 * TAU, sx = 0.025*Math.cos(a), sz = 0.025*Math.sin(a);
    for (let j = 0; j < 40; j++) {
      const t = j / 39;
      pt(sx*(1+1.2*t), -0.20 - 0.30*t, sz*(1+1.2*t), Math.cos(a), 0, Math.sin(a), GREENS, -0.1, true, null);
    }
  }

  const by = -0.12, br = r0 + k*(by-y0) + 0.01; // nơ
  for (let j = 0; j < 90; j++) {
    const ph = j / 90 * TAU;
    for (const dy of [-0.012, 0, 0.012])
      pt(br*Math.cos(ph), by+dy, br*Math.sin(ph), Math.cos(ph), 0, Math.sin(ph), RIBBON, 0, false, null);
  }
  const knot = [0, by, br + 0.01];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 70; j++) {
      const a = j / 70 * TAU;
      const lx = side * (0.07 + 0.07*Math.cos(a));
      const ly = 0.04*Math.sin(a) + 0.02*(0.07 + 0.07*Math.cos(a)) / 0.14;
      for (const f of [1.0, 0.7])
        pt(knot[0]+lx*f, knot[1]+ly*f, knot[2]+0.01, side*0.3, 0.2, 0.93, RIBBON, 0.1, true, null);
    }
    for (let j = 0; j < 30; j++) {
      const t = j / 29;
      pt(knot[0]+side*0.06*t, knot[1]-0.15*t, knot[2]+0.015, side*0.2, 0, 0.98,
         RIBBON, -0.05 + 0.05*Math.sin(t*9), true, null);
    }
  }
  for (const dx of [-0.01, 0, 0.01]) pt(dx, by, knot[2]+0.02, 0, 0, 1, RIBBON, 0.2, true, '@');

  const babies = []; // hoa baby
  for (let i = 0; i < 90; i++) {
    const a = rnd.random()*TAU, el = rnd.uniform(0.3, 1.4), rr = rnd.uniform(0.40, 0.58);
    babies.push([rr*Math.cos(a)*Math.cos(el), C[1] + rr*Math.sin(el), rr*Math.sin(a)*Math.cos(el), rnd.uniform(0, 6.28)]);
  }
  const sparkles = [];
  for (let i = 0; i < 30; i++) {
    const a = rnd.random()*TAU, rr = rnd.uniform(0.75, 0.95), y = rnd.uniform(-0.3, 1.0);
    sparkles.push([rr*Math.cos(a), y, rr*Math.sin(a), rnd.uniform(0, 6.28), rnd.uniform(1.5, 4.0)]);
  }
  return { pts, flowers, babies, sparkles };
}

const pick = a => a[Math.floor(Math.random() * a.length)];

function updateHearts(hearts, dt) {
  while (hearts.length < CONFIG.hearts)
    hearts.push([Math.random(), 1 + Math.random(), 0.03 + 0.05*Math.random(), 6.28*Math.random(), pick(HEART_COLORS)]);
  for (const h of hearts) {
    h[1] -= h[2] * dt;
    if (h[1] < 0) { h[0] = Math.random(); h[1] = 1; h[4] = pick(HEART_COLORS); }
  }
}

function render(scene, t, cols, rows, hearts) {
  const size = cols * rows;
  const chars = new Array(size).fill(' '), colors = new Uint8Array(size), zbuf = new Float64Array(size).fill(-1e9);
  const scale = Math.max(1, Math.min((rows-2) / 1.45, (cols-2) / 2.7)), sxScale = scale*2;
  const cx = cols / 2;
  const cy = 1 + 0.78*scale + Math.max(0, Math.floor((rows - (1.45*scale + 2)) / 2)); // căn giữa dọc
  const ang = t * CONFIG.spinSpeed, ca = Math.cos(ang), sa = Math.sin(ang);
  const ct = Math.cos(TILT), st = Math.sin(TILT);

  function project(x, y, z) {
    const xr = x*ca - z*sa, zr = x*sa + z*ca, yp = y - PIVOT_Y;
    const yt = yp*ct - zr*st, zt = yp*st + zr*ct, f = CAM_DIST / (CAM_DIST - zt);
    return [cx + xr*f*sxScale, cy - yt*f*scale, zt, f];
  }
  function plot(col, row, z, ch, color) {
    if (row >= 0 && row < rows && col >= 0 && col < cols) {
      const i = row*cols + col;
      if (z > zbuf[i]) { zbuf[i] = z; chars[i] = ch; colors[i] = color; }
    }
  }
  const dot3 = (x, y, z, ch, color, lift) => {
    const p = project(x, y, z);
    plot(Math.trunc(p[0]), Math.trunc(p[1]), p[2] + lift, ch, color);
  };

  for (const [x, y, , phase, color] of hearts) {
    const col = Math.trunc((x + 0.015*Math.sin(t*1.2 + phase)) * cols);
    plot(((col % cols) + cols) % cols, Math.trunc(y*rows), -50, '♥', color);
  }

  for (const [x, y, z, nx, ny, nz, pal, tone, two, override] of scene.pts) {
    const nxr = nx*ca - nz*sa, nzr = nx*sa + nz*ca;
    let dot = nxr*LX + (ny*ct - nzr*st)*LY + (ny*st + nzr*ct)*LZ;
    if (two && dot < 0) dot = -dot*0.55;
    const b = clamp(0.25 + 0.75*Math.max(0, dot) + tone);
    dot3(x, y, z, override || SHADE[Math.floor(b*SHADE.length)], pal[Math.floor(b*pal.length)], 0);
  }

  for (const [pos, kind, pal, cpal, nPet, R, seed] of scene.flowers) {
    const [fx, fy, zt, f] = project(...pos);
    const rx = R*f*sxScale, ry = R*f*scale;
    const dim = -0.4 * (1 - Math.min(1, Math.max(0, (zt + 0.6) / 1.2)));
    const rot = seed + ang*0.7;
    for (let row = Math.trunc(fy-ry) - 1; row < Math.trunc(fy+ry) + 2; row++) {
      const dy = (row + 0.5 - fy) / ry;
      for (let col = Math.trunc(fx-rx) - 1; col < Math.trunc(fx+rx) + 2; col++) {
        const dx = (col + 0.5 - fx) / rx;
        if (kind === 'disc') {
          const s = Math.sqrt(dx*dx + dy*dy);
          if (s > 1) continue;
          if (s < 0.3) {
            const b = clamp(0.55 - 0.35*dx - 0.35*dy + dim);
            plot(col, row, zt+0.06, s < 0.17 ? '@' : 'o', cpal[Math.floor(b*cpal.length)]);
            continue;
          }
          const reach = 0.32 + 0.68 * Math.abs(Math.cos(nPet * (Math.atan2(dy, dx) + rot) / 2)) ** 0.7;
          if (s > reach) continue;
          const edge = s > reach - 0.14 ? -0.22 : 0;
          const b = clamp(0.62 - 0.22*dx - 0.28*dy + 0.12*s + edge + dim);
          plot(col, row, zt + 0.04*(1-s), PETAL_SHADE[Math.floor(b*4)], pal[Math.floor(b*pal.length)]);
        } else {
          const v = (1 - dy) / 2;
          if (v < 0 || v > 1) continue;
          const hw = 0.62 * Math.sin(Math.PI * 0.5 * Math.min(1, v*1.5 + 0.05));
          if (hw <= 0 || Math.abs(dx) > hw) continue;
          const xn = dx / hw;
          if (v > 0.72 + 0.28 * Math.cos(1.5*Math.PI*xn) ** 2) continue;
          const seam = Math.abs(Math.abs(xn) - 0.33) < 0.12 && v > 0.3 ? -0.25 : 0;
          const b = clamp(0.55 - 0.3*xn + 0.1*v + seam + dim);
          plot(col, row, zt+0.03, PETAL_SHADE[Math.floor(b*4)], pal[Math.floor(b*pal.length)]);
        }
      }
    }
  }

  for (const [x, y, z, phase] of scene.babies) {
    const star = Math.sin(t*2 + phase) > 0.6;
    dot3(x, y, z, star ? '*' : '·', star ? 231 : 255, 0.02);
  }
  for (const [x, y, z, phase, speed] of scene.sparkles) {
    const tw = Math.sin(t*speed + phase);
    if (tw > 0.85) dot3(x, y, z, '*', 231, 0);
    else if (tw > 0.4) dot3(x, y, z, '+', 225, 0);
    else if (tw > 0) dot3(x, y, z, '·', 218, 0);
  }
  return { chars, colors };
}

function start() {
  const canvas = document.getElementById('bouquet'), ctx = canvas.getContext('2d');
  const scene = buildScene(), hearts = [];
  const rgb = Array.from({ length: 256 }, (_, n) => n < 16 ? '#fff' : xterm(n));
  let W, H, cols, rows, cw, ch;

  document.getElementById('recipient').textContent = CONFIG.recipient;
  document.getElementById('credit').textContent = CONFIG.credit;
  const letters = Array.from(CONFIG.message, c => {
    const span = document.createElement('span');
    span.textContent = c === '♥' ? '♥\uFE0E' : c;
    document.getElementById('message').appendChild(span);
    return span;
  });

  // Chỉ tải trình phát YouTube khi người xem bấm nút
  const button = document.getElementById('music'), player = document.getElementById('player');
  button.addEventListener('click', () => {
    const on = !player.firstChild;
    if (on) {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${CONFIG.youtubeId}?autoplay=1&playsinline=1&loop=1&playlist=${CONFIG.youtubeId}`;
      frame.title = 'Trình phát nhạc';
      frame.allow = 'autoplay; encrypted-media';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      player.appendChild(frame);
    } else player.textContent = '';
    button.textContent = on ? '♫ Tắt nhạc' : '♫ Chạm để bật nhạc';
    button.setAttribute('aria-pressed', on);
  });

  // Trình duyệt chặn tự phát có tiếng: nhạc bắt đầu ở lần chạm đầu tiên
  document.addEventListener('click', e => {
    if (e.target !== button && !player.firstChild) button.click();
  }, { once: true });

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cw = Math.max(3.6, Math.min(9, W/95, H/132)); // ô ký tự tỉ lệ 1:2 như terminal
    ch = cw*2;
    cols = Math.max(20, Math.floor(W/cw)); rows = Math.max(12, Math.floor(H/ch));
    ctx.font = `bold ${cw/0.6}px Menlo, Consolas, "DejaVu Sans Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  const t0 = performance.now();
  let last = t0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 1000/FPS - 2) return;
    const dt = Math.min(0.1, (now - last) / 1000), t = Math.max(0, (now - t0) / 1000);
    last = now;
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();

    updateHearts(hearts, dt);
    const { chars, colors } = render(scene, t, cols, rows, hearts);
    ctx.clearRect(0, 0, W, H);
    const ox = (W - cols*cw) / 2;
    let color = -1;
    for (let i = 0; i < chars.length; i++) {
      if (chars[i] === ' ') continue;
      if (colors[i] !== color) { color = colors[i]; ctx.fillStyle = rgb[color]; }
      ctx.fillText(chars[i] === '♥' ? '♥\uFE0E' : chars[i],
                   ox + (i % cols + 0.5)*cw, (Math.floor(i / cols) + 0.5)*ch);
    }
    const shift = Math.floor(t*6);
    letters.forEach((s, i) => { s.style.color = rgb[MSG_COLORS[(i + shift) % MSG_COLORS.length]]; });
  }
  resize();
  requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') start();
else module.exports = { buildScene, render };
