// Interpretive colors for the infrared sources in Thompson, Smith & Hester
// (2002), figs. 1–2 and §9. https://doi.org/10.1086/339738
// The embedded sources have asymmetric reflection lobes (Sugitani et al.
// 2007, §3.2). https://arxiv.org/abs/0706.1626
export const starPoints = {
  'M16 ES-1': { light: '#ffb567', dust: '#c12e52', rim: '#ff8b54', size: 1, pillar: 1 },
  'M16 ES-2': { light: '#94dbff', dust: '#5b45ce', rim: '#55bbff', size: .78, pillar: 2 },
  'M16 S-1':  { light: '#ff9585', dust: '#8c285c', rim: '#df8cff', size: .88, pillar: 3 },
  'M16 S-2':  { light: '#ffcd9c', dust: '#884633', rim: '#67baff', size: .88, pillar: 3 },
} as const;

export type StarName = keyof typeof starPoints;
export type Destination = 'about' | 'projects';

const key = 'portfolio.m16.v1';
const names = Object.keys(starPoints) as StarName[];
let remaining: StarName[] = [];
let last: StarName | undefined;

function isStar(value: unknown): value is StarName {
  return typeof value === 'string' && Object.hasOwn(starPoints, value);
}

// Draw without replacement. A new tab starts a fresh tour of the four points.
export function nextStar(current?: StarName) {
  if (!last) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (isStar(saved?.last) && Array.isArray(saved.remaining) && saved.remaining.every(isStar)) {
        remaining = saved.remaining;
        last = saved.last;
      }
    } catch { /* The in-memory tour also works when storage is disabled. */ }
  }
  // After browser history navigation the visible point can differ from last.
  const visible = current ?? last;
  if (!remaining.length || remaining.every(name => name === visible)) remaining = [...names];
  const choices = remaining.filter(name => name !== visible);
  const pick = choices[Math.floor(Math.random() * choices.length)];
  remaining.splice(remaining.indexOf(pick), 1);
  last = pick;
  try {
    sessionStorage.setItem(key, JSON.stringify({ remaining, last }));
  } catch { /* Keep the in-memory tour. */ }
  return pick;
}

export function arrival(view: Destination, selected?: StarName): StarName {
  const saved = window.history.state?.sky;
  if (!selected && saved?.view === view && isStar(saved.id)) return saved.id;
  const id = selected ?? nextStar();
  window.history.replaceState({ ...window.history.state, sky: { view, id } }, '');
  return id;
}
