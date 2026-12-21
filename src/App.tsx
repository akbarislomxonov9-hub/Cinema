import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  COPY_COUNT,
  FILMS,
  INITIAL_INDEX,
  INK_CIRCLES,
  LANGS,
  SHEETS,
  TOTAL_TAPES,
  UI_STRINGS,
  cropBgStyle,
  posterImageAttrs,
  type Film,
  type Lang,
  type SheetId,
} from './data';

const START_S = INITIAL_INDEX + 12; // 17 (copy 1, Noon in Ashes)
const MIN_YEAR = 1955;
const MAX_YEAR = 1990;
const YEAR_SPAN = MAX_YEAR - MIN_YEAR; // 35
const PERSPECTIVE = 1400;
const LANG_STORAGE_KEY = 'vasari-archive-lang';

function readInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ru' || saved === 'uz') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function relIndex(v: number, s: number): number {
  let r = (v - s) % TOTAL_TAPES;
  if (r < 0) r += TOTAL_TAPES;
  if (r >= TOTAL_TAPES / 2) r -= TOTAL_TAPES;
  return r;
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

interface GeomMetrics {
  W: number;
  vh: number;
  H: number;
  ws: number;
  d: number;
  gap: number;
  U: number;
  cyPx: number;
  xs: Float32Array;
}

function buildGeom(W: number, vh: number, H: number): GeomMetrics {
  const ws = (H * 142) / 840;
  const d = (H * 474) / 900;
  const gap = H * 0.035;
  const U = W < 768 ? H * 1.05 : H * 1.3;
  const cyFrac = W < 768 ? 0.43 : 0.41;
  const cyPx = vh * cyFrac;

  const steps = Math.ceil((3 * U) / 2) + 2;
  const xs = new Float32Array(steps);
  let acc = 0;
  for (let i = 1; i < steps; i++) {
    const u = (i - 0.5) * 2;
    acc += 2 / (1 + Math.pow(u / U, 1.6));
    xs[i] = acc;
  }

  return { W, vh, H, ws, d, gap, U, cyPx, xs };
}

function xsc(g: GeomMetrics, u: number): number {
  const abs = Math.abs(u);
  const idx = Math.min(g.xs.length - 1, abs * 0.5);
  const i0 = Math.floor(idx);
  const i1 = Math.min(g.xs.length - 1, i0 + 1);
  const frac = idx - i0;
  const val = g.xs[i0] + (g.xs[i1] - g.xs[i0]) * frac;
  return u < 0 ? -val : val;
}

function arcLength(g: GeomMetrics, r: number): number {
  const B =
    Math.abs(r) < 1
      ? (r + Math.sin(Math.PI * r) / Math.PI) * 0.5
      : r < 0
      ? -0.5
      : 0.5;
  return r * (g.ws + g.gap) + (g.d - g.ws + 1.4 * g.gap) * B;
}

function scaleAt(g: GeomMetrics, u: number): number {
  return 1 / (1 + Math.pow(Math.abs(u) / g.U, 1.6));
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const ui = UI_STRINGS[lang];

  const probeRef = useRef<HTMLDivElement | null>(null);
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverRefs = useRef<(HTMLDivElement | null)[]>([]);
  const playRingRef = useRef<HTMLButtonElement | null>(null);
  const tlDotRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const capTitleMaskRef = useRef<HTMLDivElement | null>(null);
  const capSubMaskRef = useRef<HTMLDivElement | null>(null);
  const capYearMaskRef = useRef<HTMLDivElement | null>(null);

  const detailRef = useRef<HTMLDivElement | null>(null);
  const detailLineRefs = useRef<(HTMLElement | null)[]>([]);
  const circleRefs = useRef<(SVGCircleElement | null)[]>([]);

  const [detailFilm, setDetailFilm] = useState<Film>(FILMS[INITIAL_INDEX]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playerSource, setPlayerSource] = useState<'archive' | 'youtube'>('archive');
  const playerOpenRef = useRef(false);
  playerOpenRef.current = playerOpen;

  const mountedRef = useRef(false);

  // Persist language choice and update <html lang> + <title>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = UI_STRINGS[lang].pageTitle;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Precomputed tape descriptors (36 virtual tapes)
  const tapes = useMemo(() => {
    const arr: Array<{ v: number; copy: number; filmIdx: number; film: Film }> = [];
    for (let copy = 0; copy < COPY_COUNT; copy++) {
      for (let i = 0; i < FILMS.length; i++) {
        arr.push({ v: copy * 12 + i, copy, filmIdx: i, film: FILMS[i] });
      }
    }
    return arr;
  }, []);

  // Precomputed timeline ticks (1955–1990)
  const ticks = useMemo(() => {
    const list: Array<{ year: number; pct: number; major: boolean; labelIdx: number }> = [];
    let labelIdx = 0;
    for (let y = MIN_YEAR; y <= MAX_YEAR; y++) {
      const major = y % 5 === 0;
      list.push({
        year: y,
        pct: ((y - MIN_YEAR) / YEAR_SPAN) * 100,
        major,
        labelIdx: major ? labelIdx++ : -1,
      });
    }
    return list;
  }, []);

  // Engine state kept in ref for zero-overhead single rAF loop
  const stateRef = useRef({
    s: START_S,
    T: START_S,
    activeIdx: INITIAL_INDEX,
    lifts: new Float32Array(TOTAL_TAPES),
    hoveredV: -1,
    dotYear: FILMS[INITIAL_INDEX].year,
    mx: typeof window !== 'undefined' ? window.innerWidth / 2 : 720,
    my: typeof window !== 'undefined' ? window.innerHeight / 2 : 400,
    cx: typeof window !== 'undefined' ? window.innerWidth / 2 : 720,
    cy: typeof window !== 'undefined' ? window.innerHeight / 2 : 400,
    tiltX: 0,
    tiltY: 0,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragT0: START_S,
    wheelTimer: 0,
    cursorState: '' as '' | 'open' | 'spine' | 'btn',
    overBtn: false,
    detailOpen: false,
    detailAnimating: false,
    detailAnims: [] as Animation[],
    inkStartTime: -1,
    reducedMotion: false,
    geom: null as GeomMetrics | null,
  });

  // Preload all four sprite sheets on start
  useEffect(() => {
    (Object.keys(SHEETS) as SheetId[]).forEach((id) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = SHEETS[id].url;
    });
  }, []);

  // Helper: caption mask slide swap
  const swapMask = (el: HTMLDivElement | null, text: string, dir: number, reduced: boolean) => {
    if (!el) return;
    const oldSpans = Array.from(el.querySelectorAll('span'));
    const next = document.createElement('span');
    next.textContent = text;
    el.appendChild(next);

    if (reduced) {
      oldSpans.forEach((s) => s.remove());
      next.style.transform = 'translateY(0%)';
      return;
    }

    const timing: KeyframeAnimationOptions = {
      duration: 650,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      fill: 'both',
    };

    next.animate(
      [{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0%)' }],
      timing
    );

    oldSpans.forEach((old) => {
      const cs = getComputedStyle(old);
      const fromT = cs.transform === 'none' ? 'translateY(0%)' : cs.transform;
      const anim = old.animate(
        [{ transform: fromT }, { transform: `translateY(${-dir * 105}%)` }],
        timing
      );
      anim.onfinish = () => old.remove();
    });
  };

  const updateCaption = (film: Film, dir: number, activeLang: Lang) => {
    const rm = stateRef.current.reducedMotion;
    const loc = film.t[activeLang];
    swapMask(capTitleMaskRef.current, loc.title, dir, rm);
    swapMask(capSubMaskRef.current, loc.subtitle, dir, rm);
    swapMask(capYearMaskRef.current, `${film.year} — ${loc.genre.toUpperCase()}`, dir, rm);
  };

  // Re-slide caption whenever language changes after mount
  useEffect(() => {
    if (!mountedRef.current) return;
    updateCaption(FILMS[stateRef.current.activeIdx], 1, lang);
  }, [lang]);

  const getActiveCoverRect = (): DOMRect => {
    const st = stateRef.current;
    const roundedS = Math.round(st.s);
    let bestV = 0;
    let bestAbs = Infinity;
    for (let v = 0; v < TOTAL_TAPES; v++) {
      const a = Math.abs(relIndex(v, roundedS));
      if (a < bestAbs) {
        bestAbs = a;
        bestV = v;
      }
    }
    const face = coverRefs.current[bestV];
    if (face) return face.getBoundingClientRect();
    const g = st.geom!;
    return new DOMRect(g.W / 2 - g.d / 2, g.cyPx - g.H / 2, g.d, g.H);
  };

  const openDetail = () => {
    const st = stateRef.current;
    if (st.detailOpen || st.detailAnimating || !st.geom) return;

    // 1. Snap T and s
    const snapped = Math.round(st.s);
    st.T = snapped;
    st.s = snapped;
    const idx = mod12(snapped);
    const film = FILMS[idx];
    setDetailFilm(film);
    st.detailOpen = true;
    st.detailAnimating = true;

    // Reset circle radii
    const initR = st.reducedMotion ? 720 : 0;
    circleRefs.current.forEach((c) => {
      if (c) c.setAttribute('r', String(initR));
    });

    setDetailVisible(true);

    // Measure cover rect on next frame after visibility updates
    requestAnimationFrame(() => {
      const el = detailRef.current;
      if (!el || !st.geom) return;
      st.detailAnims.forEach((a) => a.cancel());
      st.detailAnims = [];

      const rect = getActiveCoverRect();
      const top = Math.max(0, rect.top);
      const right = Math.max(0, st.geom.W - rect.right);
      const bottom = Math.max(0, st.geom.vh - rect.bottom);
      const left = Math.max(0, rect.left);

      const dur = st.reducedMotion ? 1 : 1050;
      const clipAnim = el.animate(
        [
          { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 3px)` },
          { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
        ],
        {
          duration: dur,
          easing: 'cubic-bezier(0.76, 0, 0.18, 1)',
          fill: 'forwards',
        }
      );
      st.detailAnims.push(clipAnim);
      clipAnim.onfinish = () => {
        st.detailAnimating = false;
      };

      // Rising text lines
      detailLineRefs.current.forEach((line, i) => {
        if (!line) return;
        const a = line.animate(
          [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
          {
            duration: st.reducedMotion ? 1 : 900,
            delay: st.reducedMotion ? 0 : 620 + i * 75,
            easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            fill: 'both',
          }
        );
        st.detailAnims.push(a);
      });

      // Start ink bleed circles (5s in the past for reduced motion)
      st.inkStartTime = performance.now() - (st.reducedMotion ? 5000 : 0);
    });
  };

  const openPlayer = () => {
    const film = detailFilm;
    setPlayerSource(film.movie.youtubeId ? 'youtube' : 'archive');
    setPlayerOpen(true);
  };

  const closePlayer = () => {
    setPlayerOpen(false);
  };

  const closeDetail = () => {
    const st = stateRef.current;
    if (!st.detailOpen || !st.geom) return;
    if (playerOpenRef.current) setPlayerOpen(false);
    const el = detailRef.current;
    if (!el) return;

    st.detailOpen = false;
    st.detailAnimating = true;
    st.inkStartTime = -1;

    const rect = getActiveCoverRect();
    const top = Math.max(0, rect.top);
    const right = Math.max(0, st.geom.W - rect.right);
    const bottom = Math.max(0, st.geom.vh - rect.bottom);
    const left = Math.max(0, rect.left);

    const clipAnim = el.animate(
      [
        { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
        { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 3px)` },
      ],
      {
        duration: st.reducedMotion ? 1 : 850,
        easing: 'cubic-bezier(0.76, 0, 0.18, 1)',
        fill: 'forwards',
      }
    );
    clipAnim.onfinish = () => {
      st.detailAnims.forEach((a) => a.cancel());
      st.detailAnims = [];
      st.detailAnimating = false;
      setDetailVisible(false);
    };
  };

  // Expose step helpers for arrows
  const stepBy = (delta: number) => {
    const st = stateRef.current;
    if (st.detailOpen) return;
    st.T = Math.round(st.T) + delta;
  };

  // Timeline click: jump to nearest film by shortest way round
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (st.detailOpen || !tlRef.current) return;
    const rect = tlRef.current.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetYear = MIN_YEAR + frac * YEAR_SPAN;

    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < FILMS.length; i++) {
      const dist = Math.abs(FILMS[i].year - targetYear);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    const curIdx = mod12(Math.round(st.T));
    let delta = bestIdx - curIdx;
    if (delta > 6) delta -= 12;
    if (delta < -6) delta += 12;
    st.T = Math.round(st.T) + delta;
  };

  // Main lifecycle: resize measurement, event listeners, single rAF loop
  useEffect(() => {
    const st = stateRef.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    st.reducedMotion = mq.matches;
    const onMq = (ev: MediaQueryListEvent) => {
      st.reducedMotion = ev.matches;
    };
    mq.addEventListener?.('change', onMq);

    // Seed initial caption spans cleanly
    [capTitleMaskRef.current, capSubMaskRef.current, capYearMaskRef.current].forEach((m) => {
      if (m) m.innerHTML = '';
    });
    updateCaption(FILMS[INITIAL_INDEX], 1, langRef.current);
    mountedRef.current = true;

    const measure = () => {
      const probeH =
        probeRef.current?.getBoundingClientRect().height ||
        Math.min(window.innerHeight * 0.47, window.innerWidth * 0.33);
      const g = buildGeom(window.innerWidth, window.innerHeight, probeH);
      st.geom = g;

      // Apply exact widths & 3D face transforms to each tape
      for (let v = 0; v < TOTAL_TAPES; v++) {
        const tapeEl = tapeRefs.current[v];
        if (!tapeEl) continue;
        const sp = tapeEl.querySelector('.sp') as HTMLDivElement | null;
        const cv = tapeEl.querySelector('.cv') as HTMLDivElement | null;
        if (sp) {
          sp.style.width = `${g.ws}px`;
          sp.style.left = `${-g.ws / 2}px`;
          sp.style.transform = `translateZ(${g.d / 2}px)`;
        }
        if (cv) {
          cv.style.width = `${g.d}px`;
          cv.style.left = `${-g.d / 2}px`;
          cv.style.transform = `rotateY(90deg) translateZ(${g.ws / 2}px)`;
        }
      }
    };

    measure();
    window.addEventListener('resize', measure);

    const onPointerMove = (e: PointerEvent) => {
      st.mx = e.clientX;
      st.my = e.clientY;
      const target = e.target as HTMLElement | null;
      st.overBtn = Boolean(target?.closest('button, a, .timeline'));

      if (st.dragging && st.geom) {
        const dx = e.clientX - st.dragStartX;
        if (Math.abs(dx) > 5) st.dragMoved = true;
        if (st.dragMoved) {
          st.T = st.dragT0 - dx / (st.geom.ws + st.geom.gap);
        }
      }
    };

    const onPointerUp = () => {
      if (!st.dragging) return;
      st.dragging = false;
      if (st.dragMoved) {
        st.T = Math.round(st.T);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (st.detailOpen || !st.geom) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 0.5) return;
      e.preventDefault();
      st.T += (delta / (st.geom.ws + st.geom.gap)) * 0.5;
      window.clearTimeout(st.wheelTimer);
      st.wheelTimer = window.setTimeout(() => {
        st.T = Math.round(st.T);
      }, 160);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!st.detailOpen) st.T = Math.round(st.T) - 1;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!st.detailOpen) st.T = Math.round(st.T) + 1;
      } else if (e.key === 'Enter') {
        if (
          !st.detailOpen &&
          !(
            document.activeElement instanceof HTMLButtonElement ||
            document.activeElement instanceof HTMLAnchorElement
          )
        ) {
          openDetail();
        }
      } else if (e.key === 'Escape') {
        if (playerOpenRef.current) {
          setPlayerOpen(false);
        } else if (st.detailOpen) {
          closeDetail();
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const g = st.geom;
      if (g) {
        // 1. Spring s -> T
        if (st.reducedMotion) {
          st.s = st.T;
        } else {
          const kSpring = st.dragging ? 18 : 5.2;
          st.s += (st.T - st.s) * (1 - Math.exp(-kSpring * dt));
        }

        // Loop wrap
        if (st.s > START_S + 48) {
          st.s -= 48;
          st.T -= 48;
        } else if (st.s < START_S - 48) {
          st.s += 48;
          st.T += 48;
        }

        // 2. Active film check -> caption mask slide swap
        const newActive = mod12(Math.round(st.s));
        if (newActive !== st.activeIdx) {
          const dir = Math.sign(st.T - st.s) || 1;
          st.activeIdx = newActive;
          updateCaption(FILMS[newActive], dir, langRef.current);
        }

        // 3. Cover tilt
        const isSettled = Math.abs(st.T - st.s) < 0.3 && !st.detailOpen;
        const onCover =
          isSettled &&
          Math.abs(st.mx - g.W * 0.5) < 0.55 * g.d &&
          Math.abs(st.my - g.cyPx) < 0.55 * g.H;

        const targetTiltY = onCover
          ? ((st.mx - g.W * 0.5) / (0.55 * g.d)) * 8
          : ((st.mx - g.W * 0.5) / Math.max(1, g.W)) * 4;
        const targetTiltX = onCover
          ? -((st.my - g.cyPx) / (g.H * 0.5)) * 5
          : 0;

        const tiltEase = st.reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
        st.tiltY += (targetTiltY - st.tiltY) * tiltEase;
        st.tiltX += (targetTiltX - st.tiltX) * tiltEase;

        // 4. Per-tape 3D curved arc placement
        for (let v = 0; v < TOTAL_TAPES; v++) {
          const el = tapeRefs.current[v];
          if (!el) continue;

          const r = relIndex(v, st.s);
          const u = arcLength(g, r);
          if (Math.abs(u) > g.U * 1.95) {
            el.style.visibility = 'hidden';
            continue;
          }
          el.style.visibility = 'visible';

          const isHoverTarget = st.hoveredV === v && Math.abs(r) > 0.5 && !st.detailOpen;
          const liftTarget = isHoverTarget ? 1 : 0;
          const liftEase = st.reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
          st.lifts[v] += (liftTarget - st.lifts[v]) * liftEase;
          const lift = st.lifts[v];

          const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
          const sc = scaleAt(g, u);
          const k = 1 / sc;

          const z = PERSPECTIVE * (1 - k) + o * g.H * 0.1;
          const x = xsc(g, u) * k;
          const y = (g.H * 0.5 * (1 - sc) * 0.42 + o * g.H * 0.012 - lift * g.H * 0.05) * k;

          const rotY =
            Math.sign(u) * Math.min(1, Math.abs(u) / g.U) * 26 * (1 - o) -
            90 * o +
            st.tiltY * o;
          const rotX = st.tiltX * o;

          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(
            2
          )}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          el.style.zIndex = String(Math.round(3000 + z));

          const spShade = Math.min(0.6, o * 0.55 + (1 - sc) * 0.32);
          const cvShade = (1 - o) * 0.82;
          el.style.setProperty('--shade', spShade.toFixed(3));
          el.style.setProperty('--cv-shade', cvShade.toFixed(3));
        }

        // 5. Play ring position & scale
        if (playRingRef.current) {
          const pScale = st.detailOpen
            ? 0
            : smoothstep(Math.max(0, 1 - Math.abs(st.T - st.s) * 3));
          playRingRef.current.style.left = `${g.W * 0.5 - g.d * 0.5 - 6}px`;
          playRingRef.current.style.top = `${g.cyPx + 0.36 * g.H}px`;
          playRingRef.current.style.transform = `translate(-50%, -50%) scale(${pScale.toFixed(3)})`;
        }

        // 6. Timeline dot interpolation (with 1989 -> 1958 halfway jump)
        const fBase = Math.floor(st.s);
        const frac = st.s - fBase;
        const y0 = FILMS[mod12(fBase)].year;
        const y1 = FILMS[mod12(fBase + 1)].year;
        const targetYear = y1 < y0 ? (frac < 0.5 ? y0 : y1) : y0 + (y1 - y0) * frac;
        if (Math.abs(targetYear - st.dotYear) > 6 || st.reducedMotion) {
          st.dotYear = targetYear;
        } else {
          st.dotYear += (targetYear - st.dotYear) * (1 - Math.exp(-14 * dt));
        }
        if (tlDotRef.current) {
          const pct = ((st.dotYear - MIN_YEAR) / YEAR_SPAN) * 100;
          tlDotRef.current.style.left = `${pct.toFixed(3)}%`;
        }

        // 7. Ink blot circles animation during detail open
        if (st.inkStartTime >= 0) {
          const elapsed = now - st.inkStartTime;
          let allDone = true;
          for (let i = 0; i < INK_CIRCLES.length; i++) {
            const cEl = circleRefs.current[i];
            if (!cEl) continue;
            const start = 520 + INK_CIRCLES[i].delay;
            const p = (elapsed - start) / 1250;
            if (p <= 0) {
              cEl.setAttribute('r', '0');
              allDone = false;
            } else if (p >= 1) {
              cEl.setAttribute('r', '720');
            } else {
              cEl.setAttribute('r', (720 * easeOutCubic(p)).toFixed(2));
              allDone = false;
            }
          }
          if (allDone) st.inkStartTime = -1;
        }

        // 8. Custom cursor smooth follow & state class
        if (cursorRef.current) {
          const cEase = st.reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
          st.cx += (st.mx - st.cx) * cEase;
          st.cy += (st.my - st.cy) * cEase;
          cursorRef.current.style.transform = `translate3d(${st.cx.toFixed(2)}px, ${st.cy.toFixed(
            2
          )}px, 0)`;

          let nextCur: '' | 'open' | 'spine' | 'btn' = '';
          if (st.detailOpen) {
            nextCur = st.overBtn ? 'btn' : '';
          } else if (onCover) {
            nextCur = 'open';
          } else if (st.overBtn) {
            nextCur = 'btn';
          } else if (st.hoveredV >= 0) {
            nextCur = 'spine';
          }

          if (nextCur !== st.cursorState) {
            st.cursorState = nextCur;
            cursorRef.current.className = nextCur ? `cursor ${nextCur}` : 'cursor';
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(st.wheelTimer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener?.('change', onMq);
    };
  }, []);

  const handleShelfPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const st = stateRef.current;
    if (st.detailOpen) return;
    st.dragging = true;
    st.dragMoved = false;
    st.dragStartX = e.clientX;
    st.dragT0 = st.T;
  };

  const handleTapeClick = (v: number) => {
    const st = stateRef.current;
    if (st.dragMoved || st.detailOpen) return;
    const r = relIndex(v, st.s);
    if (Math.abs(r) <= 0.5) {
      openDetail();
    } else {
      st.T = Math.round(st.T + r);
    }
  };

  const posterAttrs = posterImageAttrs(detailFilm.id);
  const detailLoc = detailFilm.t[lang];

  return (
    <>
      {/* Height probe for --H */}
      <div ref={probeRef} className="h-probe" aria-hidden="true" />

      {/* Top bar */}
      <header className="topbar">
        <div className="topbar-left">
          <a
            href="#archive"
            className="lbl"
            onClick={(e) => {
              e.preventDefault();
              if (stateRef.current.detailOpen) closeDetail();
              else stateRef.current.T = START_S;
            }}
          >
            {ui.brand}
          </a>
          <span className="brand-line" aria-hidden="true" />
          <span className="lbl">{ui.archive}</span>
        </div>
        <nav className="topbar-right" aria-label="Primary">
          <a
            href="#films"
            className="lbl"
            onClick={(e) => {
              e.preventDefault();
              openDetail();
            }}
          >
            {ui.navFilms}
          </a>
          <a
            href="#about"
            className="lbl"
            onClick={(e) => {
              e.preventDefault();
              openDetail();
            }}
          >
            {ui.navAbout}
          </a>
          <a
            href="#journal"
            className="lbl"
            onClick={(e) => {
              e.preventDefault();
              openDetail();
            }}
          >
            {ui.navJournal}
          </a>

          <div className="lang-switch" role="group" aria-label={ui.langAria}>
            {LANGS.map((item, idx) => (
              <Fragment key={item.code}>
                {idx > 0 && (
                  <span className="lang-sep" aria-hidden="true">
                    /
                  </span>
                )}
                <button
                  type="button"
                  className={`lang-btn lbl${lang === item.code ? ' is-active' : ''}`}
                  aria-pressed={lang === item.code}
                  onClick={() => setLang(item.code)}
                >
                  {item.label}
                </button>
              </Fragment>
            ))}
          </div>

          <button
            type="button"
            className="burger"
            aria-label={ui.menuAria}
            onClick={() => openDetail()}
          >
            <span />
            <span />
          </button>
        </nav>
      </header>

      {/* Halftone vertical background words (EN/RU/UZ) */}
      <div className="kanji kanji-left" aria-hidden="true">
        {ui.bgLeft}
      </div>
      <div className="kanji kanji-right" aria-hidden="true">
        {ui.bgRight}
      </div>

      {/* Floor shadow */}
      <div className="floor-shadow" aria-hidden="true" />

      {/* Curved 3D VHS shelf */}
      <section
        className="shelf"
        aria-label={ui.shelfAria}
        onPointerDown={handleShelfPointerDown}
      >
        <div className="stage">
          {tapes.map(({ v, film }) => {
            const loc = film.t[lang];
            return (
              <div
                key={v}
                ref={(el) => {
                  tapeRefs.current[v] = el;
                }}
                className="tape"
                onPointerEnter={() => {
                  stateRef.current.hoveredV = v;
                }}
                onPointerLeave={() => {
                  if (stateRef.current.hoveredV === v) stateRef.current.hoveredV = -1;
                }}
                onClick={() => handleTapeClick(v)}
              >
                <div
                  className="face sp"
                  style={cropBgStyle(`spine-${film.id}`)}
                  aria-label={`${loc.title} ${ui.spineLabel}`}
                />
                <div
                  ref={(el) => {
                    coverRefs.current[v] = el;
                  }}
                  className="face cv"
                  style={cropBgStyle(`cover-${film.id}`)}
                  aria-label={`${ui.openCursor} ${loc.title}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Play ring on active cover lower-left */}
      <button
        ref={playRingRef}
        type="button"
        className="play-ring"
        aria-label={ui.openAria}
        onClick={() => openDetail()}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 1.2L10.5 6l-8 4.8Z" />
        </svg>
      </button>

      {/* Caption under active cover */}
      <div className="caption" aria-live="polite">
        <div ref={capTitleMaskRef} className="mask cap-title" />
        <div ref={capSubMaskRef} className="mask lbl cap-sub" />
        <div className="cap-rule" aria-hidden="true" />
        <div ref={capYearMaskRef} className="mask cap-year" />
      </div>

      {/* Arrows */}
      <button
        type="button"
        className="arrow-btn arrow-prev"
        aria-label={ui.prevAria}
        onClick={() => stepBy(-1)}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true">
          <path d="M6 1L1 6l5 5M1 6h23" />
        </svg>
      </button>
      <button
        type="button"
        className="arrow-btn arrow-next"
        aria-label={ui.nextAria}
        onClick={() => stepBy(1)}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true">
          <path d="M18 1l5 5-5 5M23 6H0" />
        </svg>
      </button>

      {/* Timeline ruler 1955–1990 */}
      <div
        ref={tlRef}
        className="timeline"
        role="slider"
        aria-label={ui.timelineAria}
        aria-valuemin={MIN_YEAR}
        aria-valuemax={MAX_YEAR}
        aria-valuenow={FILMS[stateRef.current.activeIdx]?.year ?? 1971}
        onClick={handleTimelineClick}
      >
        <div className="tl-line" aria-hidden="true" />
        {ticks.map((t) => (
          <div key={t.year}>
            <div
              className={`tl-tick ${t.major ? 'major' : 'minor'}`}
              style={{ left: `${t.pct}%` }}
              aria-hidden="true"
            />
            {t.major && (
              <span
                className={`tl-label${t.year === MIN_YEAR ? ' is-first' : ''}${
                  t.year === MAX_YEAR ? ' is-last' : ''
                }${t.labelIdx % 2 === 1 ? ' is-alt' : ''}`}
                style={{ left: `${t.pct}%` }}
              >
                {t.year}
              </span>
            )}
          </div>
        ))}
        <div ref={tlDotRef} className="tl-dot" aria-hidden="true" />
      </div>

      {/* Footer */}
      <footer className="footer">
        <span className="lbl">{ui.copyright}</span>
        <div className="lbl">
          <a href="#fb" onClick={(e) => e.preventDefault()}>
            FB
          </a>
          {' / '}
          <a href="#tw" onClick={(e) => e.preventDefault()}>
            TW
          </a>
        </div>
      </footer>

      {/* Custom Cursor */}
      <div
        ref={cursorRef}
        className="cursor"
        aria-hidden="true"
        style={{ visibility: playerOpen ? 'hidden' : 'visible' }}
      >
        <div className="cur-ring" />
        <div className="cur-dot" />
        <div className="cur-label">
          <span>{ui.openCursor}</span>
        </div>
      </div>

      {/* Detail Sheet */}
      <aside
        ref={detailRef}
        className={`detail${detailVisible ? ' is-visible' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!detailVisible}
        aria-label={detailLoc.title}
      >
        <button
          type="button"
          className="detail-close lbl box"
          onClick={() => closeDetail()}
        >
          {ui.close}
        </button>

        <div className="detail-brand" aria-hidden="true">
          <span className="lbl">{ui.brand}</span>
          <span className="brand-line" />
          <span className="lbl">{ui.archive}</span>
        </div>

        <div className="detail-left">
          <div className="d-mask">
            <div
              ref={(el) => {
                detailLineRefs.current[0] = el;
              }}
              className="d-line lbl detail-sub"
            >
              {detailLoc.subtitle}
            </div>
          </div>

          <div className="d-mask">
            <h2
              ref={(el) => {
                detailLineRefs.current[1] = el;
              }}
              className="d-line detail-title"
            >
              {detailLoc.title}
            </h2>
          </div>

          <div className="d-mask">
            <div
              ref={(el) => {
                detailLineRefs.current[2] = el;
              }}
              className="d-line detail-meta"
            >
              {detailFilm.year} / {detailLoc.genre.toUpperCase()} / {detailFilm.min} {ui.minUnit}
            </div>
          </div>

          <div className="d-mask">
            <p
              ref={(el) => {
                detailLineRefs.current[3] = el;
              }}
              className="d-line detail-synopsis"
            >
              {detailLoc.synopsis}
            </p>
          </div>

          <div className="d-mask">
            <p
              ref={(el) => {
                detailLineRefs.current[4] = el;
              }}
              className="d-line detail-credit"
            >
              {ui.credit}
            </p>
          </div>

          <div className="d-mask">
            <div
              ref={(el) => {
                detailLineRefs.current[5] = el;
              }}
              className="d-line"
            >
              <button
                type="button"
                className="detail-watch lbl"
                onClick={() => openPlayer()}
              >
                {ui.watch}
              </button>
            </div>
          </div>
        </div>

        <div className="detail-right">
          <svg
            className="poster-svg"
            viewBox="0 0 474 900"
            preserveAspectRatio="xMidYMid meet"
            aria-label={`${detailLoc.title} ${ui.posterLabel}`}
          >
            <defs>
              <clipPath id="poster-rect-clip">
                <rect x="0" y="0" width="474" height="900" />
              </clipPath>
              <filter id="ink-bleed" x="-25%" y="-25%" width="150%" height="150%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.011"
                  numOctaves="3"
                  seed="7"
                  result="turb"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="turb"
                  scale="120"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
              <mask id="poster-ink-mask">
                <rect x="0" y="0" width="474" height="900" fill="#000" />
                <g filter="url(#ink-bleed)">
                  {INK_CIRCLES.map((c, idx) => (
                    <circle
                      key={idx}
                      ref={(el) => {
                        circleRefs.current[idx] = el;
                      }}
                      cx={c.cx}
                      cy={c.cy}
                      r="0"
                      fill="#fff"
                    />
                  ))}
                </g>
              </mask>
            </defs>
            <g clipPath="url(#poster-rect-clip)" mask="url(#poster-ink-mask)">
              <image
                href={posterAttrs.href}
                x={posterAttrs.x}
                y={posterAttrs.y}
                width={posterAttrs.width}
                height={posterAttrs.height}
                preserveAspectRatio="none"
              />
            </g>
          </svg>
        </div>
      </aside>

      {/* Screening Room Player Modal (full-length real movies) */}
      {playerOpen && (() => {
        const movie = detailFilm.movie;
        const activeSrc =
          playerSource === 'youtube' && movie.youtubeId ? 'youtube' : 'archive';
        const embedUrl =
          activeSrc === 'youtube'
            ? `https://www.youtube-nocookie.com/embed/${movie.youtubeId}?autoplay=1&rel=0&modestbranding=1`
            : `https://archive.org/embed/${movie.archiveId}`;
        const activeRealTitle =
          activeSrc === 'youtube' && movie.youtubeTitle
            ? movie.youtubeTitle
            : movie.realTitle;
        const archiveHref = `https://archive.org/details/${movie.archiveId}`;
        const youtubeHref = movie.youtubeId
          ? `https://www.youtube.com/watch?v=${movie.youtubeId}`
          : `https://www.youtube.com/results?search_query=${encodeURIComponent(
              `${movie.realTitle} full movie`
            )}`;

        return (
          <div
            className="player-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={activeRealTitle}
          >
            <div className="player-head">
              <div className="player-meta-wrap">
                <span className="lbl player-kicker">
                  {ui.nowPlaying} · {detailLoc.title}
                </span>
                <h3 className="player-title">{activeRealTitle}</h3>
              </div>

              <div className="player-actions">
                {movie.youtubeId && (
                  <>
                    <button
                      type="button"
                      className={`player-src-btn lbl${
                        activeSrc === 'youtube' ? ' is-active' : ''
                      }`}
                      onClick={() => setPlayerSource('youtube')}
                    >
                      {ui.sourceYouTube}
                    </button>
                    <button
                      type="button"
                      className={`player-src-btn lbl${
                        activeSrc === 'archive' ? ' is-active' : ''
                      }`}
                      onClick={() => setPlayerSource('archive')}
                    >
                      {ui.sourceArchive}
                    </button>
                  </>
                )}

                <a
                  href={youtubeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="player-ext lbl"
                >
                  {ui.openYouTube}
                </a>

                <a
                  href={archiveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="player-ext lbl"
                >
                  {ui.openArchive}
                </a>

                <button
                  type="button"
                  className="box lbl player-close"
                  onClick={() => closePlayer()}
                >
                  {ui.close}
                </button>
              </div>
            </div>

            <div className="player-stage">
              <div className="player-frame-wrap">
                <iframe
                  key={`${detailFilm.id}-${activeSrc}`}
                  src={embedUrl}
                  title={activeRealTitle}
                  className="player-iframe"
                  allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>

            <div className="player-foot">
              <span className="lbl">{ui.fullMovieTag}</span>
              <span className="lbl">
                {detailFilm.year} / {detailLoc.genre.toUpperCase()} / {detailFilm.min}{' '}
                {ui.minUnit}
              </span>
            </div>
          </div>
        );
      })()}

      {/* Paper grain overlay (fixed, z 40, multiply, opacity 0.6) */}
      <div className="paper-grain" aria-hidden="true" />
    </>
  );
}
