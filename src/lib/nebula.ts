// A point is (x, y, depth, phase) followed by (red, green, blue, kind).
// The photo supplies emission and depth samples, never a background texture.
const characters = '.,:;+~ox/1*X08#@';
const gas = 0, dust = 1, beacon = 2, star = 3, mist = 4;

export const nebulaSource = '/nebula.jpg';
export const flightDuration = 2600;

// All times are relative to the same click that launches the navigation star.
function ramp(t: number, start: number, end: number) {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
}

export function flightFrame(t: number, fromStar: boolean) {
  // One forward camera move. The foreground passes the near plane before
  // the destination comes into view. Distant stars stay lit throughout.
  const distance = ramp(t, .06, 2.52);
  const volume = ramp(t, fromStar ? .06 : .28, .98) * (1 - ramp(t, 1.78, 2.46));
  const arrival = ramp(t, 1.64, flightDuration / 1000);
  // The original pillars have already passed the camera by this point.
  const gasLight = .075 + (fromStar ? 0 : .925 * (1 - ramp(t, .87, 1.38)));
  const driftX = .034 * Math.sin(distance * 5.1);
  const driftY = -.047 * Math.sin(distance * 3.6);
  return { distance, volume, arrival, gasLight, driftX, driftY };
}

// Pixel centers, warmth and apparent size of prominent stars in the photo.
const beacons = [
  [87, 96, .9, 1], [256, 198, .55, 1], [218, 201, 1, .62], [139, 106, .28, .45],
  [264, 167, .64, .5], [415, 138, .1, .46], [384, 172, .16, .38], [155, 426, .92, .53],
  [197, 431, 1, .58], [355, 429, .88, .52], [227, 571, 1, .62], [274, 503, .7, .57],
];

function atlas() {
  const sheet = document.createElement('canvas');
  sheet.width = 48 * characters.length;
  sheet.height = 48;
  const ink = sheet.getContext('2d')!;
  ink.font = 'bold 36px Menlo, Consolas, monospace';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  ink.fillStyle = 'white';
  for (let i = 0; i < characters.length; i++) ink.fillText(characters[i], 48 * i + 24, 25);
  return sheet;
}

function clamp(x: number) {
  return Math.min(1, Math.max(0, x));
}

// Stable samples keep the same structures in place across resizes.
function sequence(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function makeField(photo: HTMLImageElement, cols: number, rows: number, stars: number) {
  const { naturalWidth, naturalHeight } = photo;
  const sampler = document.createElement('canvas');
  sampler.width = cols;
  sampler.height = rows;
  const ctx = sampler.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, 0, 0, cols, rows);
  const pixels = ctx.getImageData(0, 0, cols, rows).data;
  const field: number[] = [];
  const random = sequence(937);
  for (let i = 0; i < stars; i++) {
    const hue = random();
    field.push(random() - .5, random() - .5, random(), random(),
      .62 + hue * .56, .75 + random() * .25, 1.2 - hue * .51, star);
  }

  // Extend the red and blue gas on either side of the portrait. Blend it
  // into the outermost samples so a wide viewport has no rectangular edge.
  const margin = Math.round(cols * .63);
  for (let j = 0; j < rows; j++) {
    const y = (j + .5) / rows - .5;
    const photoY = (y + .5) * naturalHeight;
    for (let i = -margin; i < cols + margin; i++) {
      const x = (i + .5) / cols - .5;
      const u = Math.abs(x);
      const edge = clamp((.5 - u) * 7) * clamp((.5 - Math.abs(y)) * 11);
      let r = 0, g = 0, b = 0;
      if (edge > 0) {
        const index = 4 * (j * cols + i);
        r = pixels[index] * edge / 255;
        g = pixels[index + 1] * edge / 255;
        b = pixels[index + 2] * edge / 255;
      }
      if (u > .35) {
        const lane = y - .28 * x + .065 * Math.sin(12 * x + 4 * y) + .032 * Math.cos(28 * x - 7 * y);
        const wisps = (.19 + .09 * Math.sin(38 * x + 24 * y) + .1 * random()) *
          Math.exp(-17 * lane * lane - 4 * (u - .39)) * (1 - edge) * clamp((.5 - Math.abs(y)) * 9);
        r += wisps * (x < 0 ? .82 : .28);
        g += wisps * (x < 0 ? .22 : .45);
        b += wisps * (x < 0 ? .36 : 1);
      }
      const intensity = Math.max(r, g, b);
      if (intensity < .023 || random() > intensity * 9) continue;
      const depth = clamp(.44 + .9 * (r - b) + (random() - .5) * .08);
      const lum = (r + g + b) / 3;
      // Compensate for the empty space between strokes and preserve the
      // dark silhouette of the pillars against the bright ionized gas.
      let gain = (1.45 + random() * .44) * clamp(intensity * 5);
      // Separate star cores from gas so the same light isn't drawn twice.
      if (intensity > .24) {
        const photoX = (x + .5) * naturalWidth;
        for (const [sx, sy, , size] of beacons) {
          const dx = photoX - sx;
          const dy = photoY - sy;
          gain *= clamp((dx * dx + dy * dy) / (150 * size * size));
        }
      }
      r = Math.max(0, 1.18 * r - .18 * lum) * gain;
      g = Math.max(0, 1.06 * g - .06 * lum) * gain;
      b = Math.max(0, 1.22 * b - .22 * lum) * gain;
      field.push(x, y, depth, random(), r, g, b, gas);
      if (random() < intensity * .76) {
        field.push(x, y, random(), random(), r, g, b, dust);
      }
    }
  }

  for (const [x, y, warmth, size] of beacons) {
    field.push(x / naturalWidth - .5, y / naturalHeight - .5, size, random(),
      .68 + .42 * warmth, .83, 1.13 - .44 * warmth, beacon);
  }
  return { field: new Float32Array(field), pixels, cols, rows, stars };
}

type Field = ReturnType<typeof makeField>;

// Sample the illuminated edges of the pillars at successively greater
// distances. Coordinates are (photo u, photo v, depth, rotation in radians).
const ridges = [
  [.53, .415, .47, .06],
  [.46, .315, .68, -.58],
  [.62, .16, .89, .92],
  [.50, .75, 1.11, -.34],
].map(([u, v, depth, rotation]) => ({ u, v, depth, c: Math.cos(rotation), s: Math.sin(rotation) }));

function passage({ pixels, cols, rows }: Field) {
  const random = sequence(1729);
  // Keep the points fixed in space. Batches can be filled after first paint
  // without changing any particle's trajectory during a flight.
  return (count: number) => {
    const points = new Float32Array(count * 8);
    let j = 0;
    for (let i = 0; i < count; i++) {
      const ridge = ridges[i % ridges.length];
      const x = (random() - .5) * .56, y = (random() - .5) * .56;
      const u = ridge.u + 1.43 * (ridge.c * x - ridge.s * y);
      const v = ridge.v + 1.06 * (ridge.s * x + ridge.c * y);
      const edge = clamp(13 * Math.min(u, v, 1 - u, 1 - v, .28 - Math.abs(x), .28 - Math.abs(y)));
      if (!edge) continue;
      const pixel = (Math.floor(v * rows) * cols + Math.floor(u * cols)) * 4;
      const r = pixels[pixel] / 255, g = pixels[pixel + 1] / 255, b = pixels[pixel + 2] / 255;
      const grain = random();
      // Warm material sits closer. Broad folds and a little local scatter
      // keep a ridge coherent while individual flecks drift past the lens.
      const fold = .047 * Math.sin(24 * x + 15 * y) + .023 * Math.sin(39 * y - 18 * x);
      const z = ridge.depth + fold + .06 * (b - r) + (random() - .5) * .026;
      const peak = Math.max(r, g, b);
      const gain = edge * (.87 + 1.26 * grain) * clamp(6 * peak) / (1 + .84 * peak);
      points[j] = x;
      points[j + 1] = y;
      points[j + 2] = z;
      points[j + 3] = grain;
      points[j + 4] = r * gain;
      points[j + 5] = g * gain;
      points[j + 6] = b * gain;
      points[j + 7] = mist;
      j += 8;
    }
    return points.subarray(0, j);
  };
}

const vertex = `
  attribute vec4 point;
  attribute vec4 tint;
  uniform float time;
  uniform vec2 screen;
  uniform vec2 drawing;
  uniform vec2 offsetPx;
  uniform mat2 camera;
  uniform float scale;
  uniform vec4 flight; // distance, volume, arrival, gas light
  uniform vec2 drift;
  varying mediump vec3 color;
  varying mediump float glyph;
  varying mediump float flare;

  void main() {
    vec2 p = point.xy;
    float z = point.z;
    float phase = point.w * 6.283185;
    float zoom = length(camera[0]);
    float pulse = sin(phase + time * (1.3 + z * 1.7));
    float size = 1.0;
    vec2 pos;
    color = tint.rgb;
    glyph = 0.0;
    flare = 0.0;

    if (tint.w > 3.5) {
      // Perspective in camera space. Material behind the viewer stays
      // behind it, with no recycling, streaks or reversal on arrival.
      float depth = z - flight.x;
      if (depth <= .038 || depth >= .54) {
        gl_Position = vec4(2., 2., 0., 1.);
        gl_PointSize = 1.;
        return;
      }
      float span = .53 * length(screen) + .18 * min(screen.x, screen.y);
      p += .0025 * vec2(sin(time + z * 21.0 + p.y * 13.0), cos(time + p.x * 11.0));
      pos = (p - drift) * span / depth;
      float light = smoothstep(.038, .14, depth) * (1.0 - smoothstep(.28, .54, depth));
      // Soften only the closest, fastest flecks as they leave the focal plane.
      flare = smoothstep(.1, .21, depth) - 1.0;
      float lum = dot(color, vec3(.32, .38, .30));
      glyph = floor(clamp(lum * 12.0 + 3.65 * point.w, 0.0, 15.0));
      color *= flight.y * light * (.92 + .08 * pulse);
      size = min(2.40, .307 / depth) * (.8 + .37 * point.w) * clamp(span / 920., .72, 1.12);
    } else if (tint.w > 2.5) {
      // Distant stars move more slowly than foreground dust. Wrap offscreen.
      float depth = fract(z + time * 0.034 + flight.x);
      vec2 travel = vec2(0.012, -0.021) * time * (0.3 + point.w);
      p = fract(p + travel + 0.5) - 0.5;
      pos = p * screen * (1.24 + 0.38 * depth + .48 * depth * depth * depth) + offsetPx * (0.13 + depth * .16);
      float hot = pow(point.w, 14.0);
      color *= (0.37 + depth * 0.64 + hot) * (0.83 + 0.17 * pulse) * sin(3.14159 * depth);
      flare = 1.0;
      size = 0.44 + 0.47 * depth + 1.38 * hot;
    } else {
      // A slow orbit resolves the depth of the cool background and warm
      // foreground clouds. Local currents carry individual characters.
      if (tint.w > 1.5) z = 0.46;
      float a = 13.0 * p.y + 6.0 * p.x + 1.55 * time + z;
      float b = 18.0 * p.x - 11.0 * p.y - 1.17 * time;
      float wave = sin(a) + 0.5 * cos(b);
      p += vec2(0.009 * wave, 0.005 * cos(a + b) + 0.005 * sin(b));
      p += (z - .42) * vec2(0.018 * sin(0.62 * time), 0.014 * cos(0.77 * time));
      p += 0.00091 * vec2(pulse, cos(phase - 1.8 * time));
      p *= 1.0 + 0.03 * z * sin(0.85 * time);

      if (tint.w < 0.5) {
        float energy = dot(color, vec3(.32, .38, .30));
        float light = 0.91 + 0.09 * pulse + 0.1 * wave;
        glyph = floor(clamp(energy * 16.0 * light + 4.0 * point.w - 1.8, 0.0, 15.0));
        color *= light;
        size = 0.96 + 0.13 * z;
      } else if (tint.w < 1.5) {
        // Lift loose embers off the gas ridges, fading at both ends.
        float age = fract(point.w + time * (0.34 + z * 0.34));
        p += age * vec2(.044 + .035 * sin(phase + a), -.087 + .024 * cos(b));
        color *= 0.82 * sin(age * 3.14159);
        glyph = z > .75 ? 10.0 : 5.0;
        size = 0.45 + .24 * z;
      } else {
        flare = 2.0;
        color *= 1.1 + 0.18 * pulse;
        size = 10.5 * point.z;
      }
      pos = camera * (p * drawing) + offsetPx;
      bool isBeacon = tint.w > 1.5;
      size *= isBeacon ? 1.0 : pow(zoom, .82);
      if (!isBeacon) color *= flight.w;
      if (flight.z > 0.) {
        color *= flight.z;
      } else {
        float focal = 1.0 - flight.x * (2.12 + z * .58 + .12 * point.w);
        // Head for the open space between the first two pillars.
        pos = (pos - drawing * vec2(.023, -.094) * (1.0 - focal)) / max(.06, focal);
        size *= min(isBeacon ? 1.75 : 2.8, pow(1.0 / max(.06, focal), .7));
        color *= smoothstep(.095, .48, focal);
      }
    }
    gl_PointSize = max(1.0, size * scale);
    gl_Position = vec4(pos / screen * vec2(2.0, -2.0), 0.0, 1.0);
  }
`;

const fragment = `
  precision mediump float;
  varying vec3 color;
  varying float glyph;
  varying float flare;
  uniform sampler2D letters;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = dot(p, p);
    float ink;
    if (flare > 0.5) {
      float star = min(abs(p.x), abs(p.y));
      ink = 1.6 * exp(-138.0 * d) + 0.26 * exp(-22.0 * d);
      ink += (1.0 - smoothstep(0.0, 0.028, star)) * (1.0 - smoothstep(0.0, 0.47, length(p)));
      if (flare > 1.5) {
        ink = 2.0 * exp(-1360.0 * d) + .48 * exp(-52.0 * d);
        ink += (1.0 - smoothstep(0.0, .013, abs(abs(p.x) - abs(p.y)))) * exp(-13.0 * d);
      }
    } else {
      vec2 uv = vec2((glyph + gl_PointCoord.x) / 16.0, gl_PointCoord.y);
      ink = texture2D(letters, uv).a * 1.12 * (1.0 + flare) + 0.37 * exp(-11.0 * d);
    }
    gl_FragColor = vec4(color * ink, 1.0);
  }
`;

function createCloud(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  ['point', 'tint'].forEach((name, i) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 32, i * 16);
  });
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const clock = gl.getUniformLocation(program, 'time');
  const flight = gl.getUniformLocation(program, 'flight');
  const drift = gl.getUniformLocation(program, 'drift');
  const scale = gl.getUniformLocation(program, 'scale');
  const screen = gl.getUniformLocation(program, 'screen');
  const drawing = gl.getUniformLocation(program, 'drawing');
  const offset = gl.getUniformLocation(program, 'offsetPx');
  const camera = gl.getUniformLocation(program, 'camera');
  const matrix = new Float32Array(4);
  gl.clearColor(0.006, 0.009, 0.027, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const batches = 12;
  let count = 0;
  let starCount = 0;
  let extra = 0;
  let batchSize = 0;
  let sample: ReturnType<typeof passage>;
  let remaining = 0;

  return {
    draw(seconds: number, frame: ReturnType<typeof flightFrame>) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock, seconds);
      gl.uniform4f(flight, frame.distance, frame.volume, frame.arrival, frame.gasLight);
      if (frame.volume) gl.uniform2f(drift, frame.driftX, frame.driftY);
      // Once even the farthest pillar sample has crossed the near plane,
      // submit only the background stars and the gas still ahead.
      if (frame.distance > .43 && !frame.arrival) {
        gl.drawArrays(gl.POINTS, 0, starCount);
        gl.drawArrays(gl.POINTS, count, extra);
      } else {
        gl.drawArrays(gl.POINTS, 0, count + (frame.volume ? extra : 0));
      }
      if (remaining > 0) {
        const batch = sample(batchSize);
        gl.bufferSubData(gl.ARRAY_BUFFER, (count + extra) * 32, batch);
        extra += batch.length / 8;
        remaining--;
      }
    },
    resize(source: Field, plane: HTMLDivElement, unit: number) {
      const { field } = source;
      sample = passage(source);
      batchSize = ridges.length * Math.round(2450 * Math.min(1, plane.clientWidth / 800));
      remaining = batches;
      extra = 0;
      const volumeBytes = batches * batchSize * 32;
      gl.bufferData(gl.ARRAY_BUFFER, field.byteLength + volumeBytes, gl.STATIC_DRAW);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, field);
      count = field.length / 8;
      starCount = source.stars;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(drawing, plane.clientWidth, plane.clientHeight);
      gl.uniform1f(scale, unit);
    },
    project(view: DOMMatrixReadOnly, width: number, height: number) {
      gl.uniform2f(screen, width, height);
      matrix[0] = view.a;
      matrix[1] = view.b;
      matrix[2] = view.c;
      matrix[3] = view.d;
      gl.uniformMatrix2fv(camera, false, matrix);
      gl.uniform2f(offset, view.e, view.f);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

// A smaller set of the same colored ASCII samples for devices without WebGL.
function simpleCloud(ctx: CanvasRenderingContext2D) {
  let points: { x: number; y: number; depth: number; phase: number; color: string; char: string; kind: number }[] = [];
  let volume: Float32Array;
  let colors: string[];
  function rgb(r: number, g: number, b: number) {
    return 'rgb(' + [r, g, b].map(v => Math.round(255 * v)).join(',') + ')';
  }
  let view = new DOMMatrixReadOnly();
  const { canvas } = ctx;
  return {
    resize(source: Field, plane: HTMLDivElement, unit: number) {
      const { field } = source;
      volume = passage(source)(12800);
      colors = [];
      for (let i = 0; i < volume.length; i += 8) {
        colors.push(rgb(volume[i + 4] * 2, volume[i + 5] * 2, volume[i + 6] * 2));
      }
      const dpr = canvas.width / canvas.clientWidth;
      const width = plane.clientWidth * dpr;
      const height = plane.clientHeight * dpr;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold ' + unit * .82 + 'px monospace';
      points = [];
      for (let i = 0; i < field.length; i += 8) {
        const x = field[i], y = field[i + 1], phase = field[i + 3];
        const r = field[i + 4], g = field[i + 5], b = field[i + 6], kind = field[i + 7];
        const index = Math.min(15, Math.floor(10 * Math.max(r, g, b)));
        points.push({
          x: x * (kind === star ? canvas.width : width),
          y: y * (kind === star ? canvas.height : height),
          phase: phase * Math.PI * 2, depth: field[i + 2],
          color: rgb(r, g, b),
          char: kind === gas ? characters[index] : kind === beacon ? '*' : phase > .35 ? '.' : '+',
          kind,
        });
      }
    },
    project(matrix: DOMMatrixReadOnly) { view = matrix; },
    draw(time: number, frame: ReturnType<typeof flightFrame>) {
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.translate(canvas.width / 2, canvas.height / 2);
      const dpr = canvas.width / canvas.clientWidth;
      const t = time * 1.4;
      const focal = frame.arrival ? 1 : 1 - frame.distance * 2.46;
      for (const { x, y, depth, phase, color, char, kind } of points) {
        if (kind !== star && focal < .095) break;
        const travel = kind === star ? 24 : 8;
        const px = x + travel * dpr * Math.sin(y * .02 + t);
        const py = y + travel * dpr * Math.cos(x * .02 + t);
        ctx.fillStyle = color;
        const pulse = .84 + .16 * Math.sin(phase + t);
        if (kind === star) {
          const z = (depth + time * .034 + frame.distance) % 1;
          const scale = 1 + .9 * z ** 3;
          ctx.globalAlpha = (.54 + .44 * depth) * Math.sin(z * Math.PI) * pulse;
          ctx.fillText(char, px * scale, py * scale);
        } else {
          const light = kind === beacon ? 1 : frame.gasLight;
          ctx.globalAlpha = light * pulse * (frame.arrival || ramp(focal, .095, .48));
          const u = (view.a * px + view.c * py + view.e * dpr) / focal;
          const v = (view.b * px + view.d * py + view.f * dpr) / focal;
          if (Math.abs(u) < canvas.width / 2 && Math.abs(v) < canvas.height / 2) ctx.fillText(char, u, v);
        }
      }
      if (!frame.volume) return;
      ctx.save();
      const span = .53 * Math.hypot(canvas.width, canvas.height) + .18 * Math.min(canvas.width, canvas.height);
      ctx.font = 'bold ' + Math.min(13 * dpr, .017 * span) + 'px monospace';
      for (let i = 0; i < volume.length; i += 8) {
        const depth = volume[i + 2] - frame.distance;
        if (depth <= .038 || depth >= .54) continue;
        const x = (volume[i] - frame.driftX) * span / depth;
        const y = (volume[i + 1] - frame.driftY) * span / depth;
        if (Math.abs(x) > canvas.width / 2 || Math.abs(y) > canvas.height / 2) continue;
        ctx.fillStyle = colors[i / 8];
        ctx.globalAlpha = frame.volume * ramp(depth, .038, .14) * (1 - ramp(depth, .28, .54));
        ctx.fillText(characters[Math.floor(volume[i + 3] * 39) % characters.length], x, y);
      }
      ctx.restore();
    },
    dispose() {},
  };
}

export function animateNebula(canvas: HTMLCanvasElement, plane: HTMLDivElement, launch: { current: number | null }) {
  // Sample the preloaded image offscreen. It must never enter the page,
  // even before hydration or during WebGL context recovery.
  const source = new Image();
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true,
  });
  const fallback = !gl && canvas.getContext('2d', { alpha: false });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let cloud = gl ? createCloud(gl) : fallback ? simpleCloud(fallback) : undefined;
  let frame = 0;
  let time = 0;
  let last = 0;
  let transform = '';
  let width = 0;
  let height = 0;
  const scene = plane.closest<HTMLElement>('.horizon')!;

  // The CSS camera interpolates across routes, including interrupted trips.
  function draw() {
    if (!cloud) return;
    const next = getComputedStyle(plane).transform;
    if (next !== transform) {
      transform = next;
      cloud.project(new DOMMatrixReadOnly(next === 'none' ? undefined : next), width, height);
    }
    const elapsed = launch.current === null ? 0 : (performance.now() - launch.current) / 1000;
    cloud.draw(time, flightFrame(elapsed, scene.dataset.view !== 'home'));
  }

  function tick(now: number) {
    time += Math.max(0, Math.min(50, now - last)) * .001;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!cloud || !width || document.hidden) {
      delete canvas.dataset.active;
      return;
    }
    draw();
    canvas.dataset.active = 'true';
    if (motion.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!cloud || !source.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return;
    if (width === canvas.clientWidth && height === canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(2, Math.max(window.devicePixelRatio, 1.25), 2560 / Math.max(width, height));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    const cols = Math.min(gl ? 240 : 84, Math.max(60, Math.round(plane.clientWidth / (gl ? 4.65 : 9))));
    const rows = Math.round(cols * plane.clientHeight / plane.clientWidth / 1.47);
    const stars = Math.min(gl ? 4200 : 550, Math.round(width * height / 510));
    cloud.resize(makeField(source, cols, rows, stars), plane, 2.04 * plane.clientWidth * density / cols);
    transform = '';
    sync();
  }

  function lost(event: Event) {
    event.preventDefault();
    cloud = undefined;
    width = 0;
    sync();
  }

  function restore() {
    if (gl) cloud = createCloud(gl);
    resize();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const views = new MutationObserver(() => { if (motion.matches) draw(); });
  views.observe(scene, { attributes: true, attributeFilter: ['data-view'] });
  source.addEventListener('load', resize);
  source.src = nebulaSource;
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restore);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  return () => {
    observer.disconnect();
    views.disconnect();
    cancelAnimationFrame(frame);
    source.removeEventListener('load', resize);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restore);
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
    cloud?.dispose();
  };
}
