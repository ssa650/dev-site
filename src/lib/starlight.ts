import { starPoints, type StarName } from './star-points';

type Ink = CanvasRenderingContext2D;
type Point = (typeof starPoints)[StarName];
const letters = '.,:;+~ox/1*X08#@';

function glow(ctx: Ink, radius: number, color: string, alpha: number) {
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  haze.addColorStop(0, color);
  haze.addColorStop(.32, color + '70');
  haze.addColorStop(.64, color + '19');
  haze.addColorStop(1, color + '00');
  ctx.fillStyle = haze;
  ctx.globalAlpha = alpha;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
}

function gaussian(d: number) {
  return Math.exp(-d * d);
}

// Layer smooth noise at different scales to break up the edges of the dust.
function noiseField(random: () => number) {
  const grid = Float32Array.from({ length: 4096 }, () => random() * 2 - 1);
  const at = (x: number, y: number) => grid[(x & 63) + (y & 63) * 64];
  function mix(a: number, b: number, t: number) {
    return a + (b - a) * t * t * (3 - 2 * t);
  }
  return (u: number, v: number) => {
    const x = Math.floor(u), y = Math.floor(v);
    return mix(mix(at(x, y), at(x + 1, y), u - x), mix(at(x, y + 1), at(x + 1, y + 1), u - x), v - y);
  };
}

// Work in the plane of the sky, with north up. Light traces the walls of
// the cavities, leaving a dark lane across the embedded sources.
function illumination(point: Point, x: number, y: number, fold: number) {
  if (point.pillar === 3) {
    // Only one star is in focus. Moving from the northern to the southern
    // point shifts the same illuminated crescent relative to the viewer.
    const side = point === starPoints['M16 S-1'] ? 1 : -1;
    const v = y - side * .34;
    const edge = x + .53 - .79 * v * v + .23 * v + fold;
    const rim = gaussian(edge * 17) + .52 * gaussian((edge + .11) * 9);
    const dust = .43 * gaussian((edge + .23) * 3) + .16 * gaussian(edge * 1.6);
    return { rim, dust };
  }
  const first = point.pillar === 1;
  const v = y + (first ? -.21 : .46) * x;
  const u = x + (first ? .16 : -.37) * y;
  const opening = (first ? .72 : .45) * Math.sqrt(Math.abs(v));
  const edge = Math.abs(u + fold + .19 * v * v) - opening;
  const power = (v < 0 ? 1 : first ? .69 : .26) * (1 - gaussian(v * (first ? 8 : 6)));
  const rim = gaussian(edge * 11) + .46 * gaussian((edge + .13) * 7);
  const dust = .54 * gaussian(edge * 2.7) + .19 * gaussian(u * 1.9);
  return { rim: rim * power, dust: dust * power };
}

// Cache the small glyphs in two depth planes. Loose grains and the star's
// diffraction spikes are animated separately in front of them.
function cloud(point: Point, scale: number, step: number, near: boolean, random: () => number) {
  const layer = document.createElement('canvas');
  layer.width = Math.round(720 * scale);
  layer.height = Math.round(520 * scale);
  const ctx = layer.getContext('2d')!;
  ctx.translate(layer.width / 2, layer.height / 2);
  ctx.scale(scale, scale);
  ctx.font = 'bold ' + step * 1.28 + 'px Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const noise = noiseField(random);
  for (let y = -252; y < 252; y += step) {
    for (let x = -350; x < 350; x += step * .68) {
      const u = x / 245, v = y / 208;
      const fade = Math.max(0, 1 - (x / 350) ** 2 - (y / 252) ** 2);
      if (!fade) continue;
      const wave = noise(u * 3, v * 3);
      const medium = noise(7 * u + wave, 7 * v);
      const fine = noise(21 * u + medium, 21 * v + wave);
      const fold = .22 * wave + .095 * medium + .04 * fine;
      const { dust, rim } = illumination(point, u, v, fold);
      const light = fade * (dust + rim) * (.86 + .62 * medium + .49 * fine) * (.44 + .87 * random());
      if (light < .055 || random() > light * 5) continue;
      const char = letters[Math.min(15, Math.floor(light * 8 + 5 * random()))];
      ctx.fillStyle = rim > dust ? (light > 1.45 ? point.light : point.rim) : point.dust;
      ctx.globalAlpha = Math.min(.82, light * (near ? .87 : .78));
      const jitter = near ? step : step * .32;
      ctx.fillText(char, x + (random() - .5) * jitter, y + (random() - .5) * jitter);
    }
  }
  return layer;
}

function starlight(ctx: Ink, point: Point, time: number) {
  const pulse = .93 + .05 * Math.sin(time * 1.9) + .02 * Math.cos(time * 3.7);
  const size = point.size * pulse;
  const color = point.light;
  glow(ctx, 222 * size, point.dust, .34);
  glow(ctx, 138 * size, color, .39);
  glow(ctx, 69 * size, color, .68);
  ctx.save();
  ctx.font = 'bold 8px Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Six primary rays and two shorter horizontal rays, as in Webb imagery.
  for (let ray = 0; ray < 8; ray++) {
    const angle = (ray < 6 ? ray / 3 + .5 : ray - 6) * Math.PI;
    const length = (ray < 6 ? 234 : 175) * size;
    ctx.save();
    ctx.rotate(angle);
    const streak = ctx.createLinearGradient(0, 0, length, 0);
    streak.addColorStop(0, '#ffffff');
    streak.addColorStop(.28, color);
    streak.addColorStop(1, color + '00');
    ctx.fillStyle = streak;
    for (const spread of [9, 3, 1]) {
      ctx.globalAlpha = .92 / spread;
      ctx.beginPath();
      ctx.moveTo(0, -spread);
      ctx.lineTo(length, 0);
      ctx.lineTo(0, spread);
      ctx.fill();
    }
    const travel = time * 12 + ray * 4;
    for (let j = 0; j < 32; j++) {
      const r = (j * 7 + travel) % 224;
      const d = r / length;
      if (d >= 1) continue;
      ctx.globalAlpha = (1 - d) * (.62 + .35 * Math.sin(13 * j + time * 2));
      ctx.fillStyle = j % 3 ? color : '#fff';
      ctx.fillText('-:+*'[j % 4], r, 1.8 * Math.sin(j * 75));
    }
    ctx.restore();
  }
  ctx.restore();
  glow(ctx, 43 * size, color, .98);
  glow(ctx, 27 * size, '#fff4e6', .96);
  glow(ctx, 16 * size, '#ffffff', 1);
}

export function animateStar(canvas: HTMLCanvasElement, id: StarName) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const point = starPoints[id];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const appearance = getComputedStyle(canvas.parentElement!);
  let frame = 0;
  let far: HTMLCanvasElement, near: HTMLCanvasElement;
  let scale = 1;

  const draw = (now: number) => {
    if (!motion.matches) frame = requestAnimationFrame(draw);
    // Both destinations are mounted during flight. Skip the hundreds of
    // glyph draws while a star is waiting to appear or has already passed.
    if (!motion.matches && appearance.opacity === '0') return;
    const t = now / 1000;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .86 + .12 * Math.sin(t * .81);
    ctx.drawImage(far, -360 + 6 * Math.sin(t * .39), -260 + 6 * Math.cos(t * .48), 720, 520);
    ctx.globalAlpha = .86 + .12 * Math.cos(t * 1.04);
    ctx.drawImage(near, -360 - 9 * Math.sin(t * .55), -260 - 9 * Math.sin(t * .73), 720, 520);
    ctx.font = 'bold 8px Menlo, Consolas, monospace';
    // Glints drift away from the light. A full lifetime fades at both ends.
    for (let i = 0; i < 440; i++) {
      const a = i * 2.4 + .12 * Math.sin(i + .42 * t);
      const age = (i * .753 + t * (.08 + .024 * (i % 5))) % 1;
      const r = 13 + age * (108 + i % 137);
      ctx.globalAlpha = (.18 + .64 * (i % 7) / 7) * Math.sin(age * Math.PI);
      ctx.fillStyle = i % 3 ? point.light : point.rim;
      ctx.fillText('..+.:*'[i % 6], r * Math.cos(a) * 1.18, r * Math.sin(a) * .87);
    }
    starlight(ctx, point, t);
  };

  function resize() {
    cancelAnimationFrame(frame);
    if (document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1, 1600 / canvas.clientWidth);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    scale = Math.min(canvas.width / 720, canvas.height / 520);
    const step = Math.min(12, Math.max(6, 4.4 * ratio / scale));
    let seed = point.pillar === 2 ? 427 : 937;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    far = cloud(point, scale, step, false, random);
    near = cloud(point, scale, step * 1.38, true, random);
    draw(performance.now());
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  motion.addEventListener('change', resize);
  document.addEventListener('visibilitychange', resize);
  return () => {
    observer.disconnect();
    motion.removeEventListener('change', resize);
    document.removeEventListener('visibilitychange', resize);
    cancelAnimationFrame(frame);
  };
}
