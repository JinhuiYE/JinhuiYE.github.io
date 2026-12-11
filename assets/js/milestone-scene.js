// Shared milestone celebration renderer for the homepage News card and the detail stage.
// Saved commemorative figures; this renderer never requests live citation data.
export const MILESTONE_SNAPSHOT = Object.freeze({ citations: 1000, works: 18, influential: 127 });

const STAGE_COLORS = ['#2858e0', '#ed6845', '#d97706', '#0f766e', '#7c3aed', '#84a924'];
const CARD_COLORS = ['#2858e0', '#ed6845', '#f59e0b', '#0f766e', '#7c3aed', '#ec4899'];
const PETAL_COLORS = ['#f472b6', '#fb7185', '#f59e0b', '#fbbf24', '#a78bfa', '#38bdf8', '#fda4af', '#34d399'];
const FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const CELEBRATION_LOOP = 18; // 36 beats at 120 BPM
const CARD_TOSS_CYCLE = 6.0; // Card alternates 8-frame groove and 4-frame 撒花 every 6s
const CARD_DANCER = new URL('../images/jinhui-celebration.png', import.meta.url).href;
const STAGE_DANCER = new URL('../images/jinhui-celebration-dance.webp', import.meta.url).href;
const TOSS_DANCER = new URL('../images/jinhui-celebration-toss.webp', import.meta.url).href;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const easeOut = (value) => 1 - Math.pow(1 - clamp(value), 3);
const smoothstep = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

// 2.5D stage choreography across 36 beats (18s at 120 BPM).
// x spans usable horizontal width (0..1); depth moves between midground (0) and foreground (1).
// sheet: 'dance' (4x3 12-frame) or 'toss' (4x1 4-frame 撒花 gesture).
const STAGE_CHOREO = [
  // Phrase 1: Left-midground spiral -> foreground 撒花 celebration -> soaring right-wing leap
  { beat: 0.0, sheet: 'dance', pose: 0, x: 0.14, depth: 0.30, flip: false },
  { beat: 1.2, sheet: 'dance', pose: 2, x: 0.23, depth: 0.58, flip: false },
  { beat: 2.4, sheet: 'dance', pose: 1, x: 0.35, depth: 0.86, flip: false },
  { beat: 3.4, sheet: 'toss',  pose: 0, x: 0.46, depth: 0.96, flip: false }, // 撒花 1: gather/scoop
  { beat: 4.1, sheet: 'toss',  pose: 1, x: 0.48, depth: 0.98, flip: false }, // 撒花 1: upward swing
  { beat: 4.6, sheet: 'toss',  pose: 2, x: 0.49, depth: 0.98, flip: false }, // 撒花 1: peak throw!
  { beat: 5.5, sheet: 'toss',  pose: 3, x: 0.50, depth: 0.96, flip: false }, // 撒花 1: follow-through
  { beat: 6.2, sheet: 'dance', pose: 6, x: 0.60, depth: 0.84, flip: false },
  { beat: 7.1, sheet: 'dance', pose: 5, x: 0.69, depth: 0.62, flip: false },
  { beat: 7.8, sheet: 'dance', pose: 8, x: 0.76, depth: 0.44, flip: false },
  { beat: 8.5, sheet: 'dance', pose: 9, x: 0.80, depth: 0.34, flip: false },
  { beat: 9.2, sheet: 'dance', pose: 10, x: 0.86, depth: 0.22, flip: false },
  { beat: 10.2, sheet: 'dance', pose: 11, x: 0.90, depth: 0.28, flip: false },
  { beat: 11.1, sheet: 'dance', pose: 7, x: 0.89, depth: 0.44, flip: false },
  // Phrase 2: Sweep forward-right -> cross foreground -> left-wing spin & soaring cheer leap
  { beat: 12.0, sheet: 'dance', pose: 2, x: 0.85, depth: 0.64, flip: true },
  { beat: 13.2, sheet: 'dance', pose: 0, x: 0.77, depth: 0.90, flip: true },
  { beat: 14.5, sheet: 'dance', pose: 1, x: 0.66, depth: 0.98, flip: false },
  { beat: 15.8, sheet: 'dance', pose: 3, x: 0.53, depth: 0.96, flip: false },
  { beat: 17.0, sheet: 'dance', pose: 4, x: 0.41, depth: 0.86, flip: false },
  { beat: 18.2, sheet: 'dance', pose: 5, x: 0.30, depth: 0.62, flip: false },
  { beat: 19.2, sheet: 'dance', pose: 6, x: 0.22, depth: 0.38, flip: true },
  { beat: 20.0, sheet: 'dance', pose: 8, x: 0.16, depth: 0.26, flip: false },
  { beat: 20.7, sheet: 'dance', pose: 9, x: 0.14, depth: 0.22, flip: false },
  { beat: 21.4, sheet: 'dance', pose: 10, x: 0.12, depth: 0.18, flip: false },
  { beat: 22.4, sheet: 'dance', pose: 11, x: 0.14, depth: 0.30, flip: false },
  { beat: 23.3, sheet: 'dance', pose: 7, x: 0.18, depth: 0.46, flip: false },
  // Phrase 3: Figure-8 sweep -> playful hop -> foreground 撒花 curtain call -> glide to start
  { beat: 24.0, sheet: 'dance', pose: 6, x: 0.25, depth: 0.68, flip: false },
  { beat: 25.3, sheet: 'dance', pose: 2, x: 0.37, depth: 0.92, flip: false },
  { beat: 26.6, sheet: 'dance', pose: 1, x: 0.50, depth: 1.00, flip: false },
  { beat: 27.6, sheet: 'dance', pose: 8, x: 0.56, depth: 0.96, flip: false },
  { beat: 28.2, sheet: 'dance', pose: 9, x: 0.58, depth: 0.94, flip: false },
  { beat: 28.8, sheet: 'dance', pose: 10, x: 0.58, depth: 0.94, flip: false },
  { beat: 29.4, sheet: 'dance', pose: 11, x: 0.54, depth: 0.96, flip: false },
  { beat: 30.1, sheet: 'toss',  pose: 0, x: 0.49, depth: 0.96, flip: false }, // 撒花 2: gather
  { beat: 30.8, sheet: 'toss',  pose: 1, x: 0.48, depth: 0.98, flip: false }, // 撒花 2: swing up
  { beat: 31.3, sheet: 'toss',  pose: 2, x: 0.48, depth: 0.98, flip: false }, // 撒花 2: peak throw!
  { beat: 32.3, sheet: 'toss',  pose: 3, x: 0.46, depth: 0.94, flip: false }, // 撒花 2: follow-through
  { beat: 33.1, sheet: 'dance', pose: 4, x: 0.34, depth: 0.80, flip: false },
  { beat: 34.4, sheet: 'dance', pose: 5, x: 0.22, depth: 0.54, flip: false },
  { beat: 35.3, sheet: 'dance', pose: 2, x: 0.17, depth: 0.38, flip: false },
  { beat: 36.0, sheet: 'dance', pose: 0, x: 0.14, depth: 0.30, flip: false },
];

const STAGE_JUMPS = [
  { start: 8.4, end: 10.2, power: 1.0 },
  { start: 20.6, end: 22.4, power: 1.0 },
  { start: 28.1, end: 29.4, power: 0.36 },
];

// Deterministic 撒花 emission events on the detail stage (time in seconds inside 18s cycle)
const STAGE_TOSS_EVENTS = [
  { time: 2.05, x: 0.49, depth: 0.98, seed: 701 }, // Beat 4.1 -> 4.6
  { time: 15.40, x: 0.48, depth: 0.98, seed: 913 }, // Beat 30.8 -> 31.3
];

function stageChoreoStep(seconds) {
  const beat = (seconds * 2) % 36;
  const nextIndex = STAGE_CHOREO.findIndex(step => step.beat > beat);
  const from = STAGE_CHOREO[nextIndex === -1 ? STAGE_CHOREO.length - 2 : nextIndex - 1];
  const to = STAGE_CHOREO[nextIndex === -1 ? STAGE_CHOREO.length - 1 : nextIndex];
  const span = Math.max(0.001, to.beat - from.beat);
  const glide = smoothstep((beat - from.beat) / span);
  let lift = 0;
  for (const jump of STAGE_JUMPS) {
    if (beat >= jump.start && beat <= jump.end) {
      const p = (beat - jump.start) / (jump.end - jump.start);
      lift = Math.max(lift, 4 * p * (1 - p) * jump.power);
    }
  }
  const weightShift = from.sheet === 'toss' ? Math.sin(beat * Math.PI) * 0.35 : Math.sin(beat * Math.PI);
  return {
    sheet: from.sheet,
    pose: from.pose,
    x: from.x + (to.x - from.x) * glide,
    depth: from.depth + (to.depth - from.depth) * glide,
    flip: from.flip,
    lift,
    weightShift,
  };
}

function cardGrooveStep(seconds) {
  const cycle = seconds % CARD_TOSS_CYCLE;
  // Insert a 2.1s joyful 撒花 sequence every 6s cycle (from 2.9s to 5.0s)
  if (cycle >= 2.9 && cycle < 5.0) {
    const lt = cycle - 2.9;
    const pose = lt < 0.45 ? 0 : lt < 0.80 ? 1 : lt < 1.55 ? 2 : 3;
    const swayX = Math.sin(seconds * 1.4) * 5;
    const depth = 0.62;
    const lift = pose === 2 ? Math.sin(clamp((lt - 0.80) / 0.75) * Math.PI) * 0.25 : 0;
    const tilt = pose === 2 ? 0 : Math.sin(lt * 3) * 0.012;
    return { sheet: 'toss', pose, swayX, depth, lift, tilt };
  }
  const pose = Math.floor(seconds * 6.4) % 8;
  const swayX = Math.sin(seconds * 1.65) * 14;
  const depth = 0.5 + 0.5 * Math.sin(seconds * 0.9);
  const hopProgress = cycle > 1.35 && cycle < 1.9 ? (cycle - 1.35) / 0.55 : 0;
  const lift = hopProgress > 0 ? 4 * hopProgress * (1 - hopProgress) : 0;
  const tilt = Math.sin(seconds * 3.3) * 0.022;
  return { sheet: 'card', pose, swayX, depth, lift, tilt };
}

function seededRandom(seed) {
  return () => {
    let value = seed += 0x6D2B79F5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function makeBurst(x, y, delay, scale, compact, random, hero = false) {
  const palette = compact ? CARD_COLORS : STAGE_COLORS;
  const primary = palette[Math.floor(random() * palette.length)];
  const accent = palette[Math.floor(random() * palette.length)];
  const count = compact ? (hero ? 18 : 14) : (hero ? 28 : 20);
  const baseRadius = (compact ? (hero ? 84 : 62) : (hero ? 205 : 145)) * scale;
  const sparks = Array.from({ length: count }, (_, ray) => {
    const isOuter = ray % 3 !== 0;
    return {
      angle: (ray / count) * Math.PI * 2 + (random() - 0.5) * 0.14,
      radius: baseRadius * (isOuter ? (0.76 + random() * 0.42) : (0.38 + random() * 0.28)),
      size: (compact ? (hero ? 2.1 : 1.7) : (hero ? 3.4 : 2.6)) + random() * (compact ? 1.2 : 1.9),
      color: random() < 0.62 ? primary : (random() < 0.8 ? accent : palette[Math.floor(random() * palette.length)]),
      twinkle: random() * Math.PI * 2,
    };
  });
  return { delay, x, y, primary, hero, sparks };
}

function makePetalCloud(seed, count, compact) {
  const rand = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    // Fan outward & high from both left and right hands so petals arch gracefully around the hero text
    const spreadAngle = -Math.PI / 2 + side * (0.28 + rand() * 0.88);
    const speed = (compact ? 215 : 480) * (0.65 + rand() * 0.72);
    return {
      side,
      delay: rand() * 0.30,
      vx: Math.cos(spreadAngle) * speed,
      vy: Math.sin(spreadAngle) * speed,
      fallSpeed: (compact ? 40 : 84) * (0.72 + rand() * 0.58),
      drag: 1.85 + rand() * 0.85,
      flutterAmp: (compact ? 14 : 34) * (0.5 + rand() * 0.8),
      flutterFreq: 2.6 + rand() * 2.4,
      spin: (rand() < 0.5 ? -1 : 1) * (2.5 + rand() * 3.5),
      phase: rand() * Math.PI * 2,
      size: (compact ? 7.4 : 12.2) * (0.74 + rand() * 0.62),
      color: PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)],
      isSparkle: rand() < 0.2,
    };
  });
}

// Crisp Google Scholar-inspired two-tone faceted blue graduation cap with warm gold tassel.
function drawScholarCap(ctx, cx, cy, width) {
  const h = width * 0.68;
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle soft scholarly cobalt halo behind the emblem
  const halo = ctx.createRadialGradient(0, 0, width * 0.08, 0, 0, width * 0.72);
  halo.addColorStop(0, 'rgba(66, 133, 244, 0.16)');
  halo.addColorStop(1, 'rgba(66, 133, 244, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, width * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // Skullcap / rounded base beneath the mortarboard
  const baseGrad = ctx.createLinearGradient(-width * 0.28, 0, width * 0.28, h * 0.45);
  baseGrad.addColorStop(0, '#1e3a8a');
  baseGrad.addColorStop(0.55, '#2554c7');
  baseGrad.addColorStop(1, '#1d365e');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.moveTo(-width * 0.28, h * 0.04);
  ctx.lineTo(-width * 0.26, h * 0.30);
  ctx.quadraticCurveTo(0, h * 0.50, width * 0.26, h * 0.30);
  ctx.lineTo(width * 0.28, h * 0.04);
  ctx.closePath();
  ctx.fill();

  // Left bright Google Scholar blue facet of diamond mortarboard
  ctx.fillStyle = '#4285f4';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.46);
  ctx.lineTo(0, h * 0.22);
  ctx.lineTo(-width * 0.50, -h * 0.10);
  ctx.closePath();
  ctx.fill();

  // Right royal cobalt facet of diamond mortarboard
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.46);
  ctx.lineTo(width * 0.50, -h * 0.10);
  ctx.lineTo(0, h * 0.22);
  ctx.closePath();
  ctx.fill();

  // Crisp subtle edge highlight along upper diamond rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = Math.max(1, width * 0.022);
  ctx.beginPath();
  ctx.moveTo(-width * 0.48, -h * 0.10);
  ctx.lineTo(0, -h * 0.44);
  ctx.lineTo(width * 0.48, -h * 0.10);
  ctx.stroke();

  // Warm gold tassel cord & drop hanging on right side
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = Math.max(1.4, width * 0.042);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.11);
  ctx.quadraticCurveTo(width * 0.26, -h * 0.11, width * 0.41, -h * 0.01);
  ctx.lineTo(width * 0.42, h * 0.32);
  ctx.stroke();

  // Center crown button
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, -h * 0.11, Math.max(1.8, width * 0.042), 0, Math.PI * 2);
  ctx.fill();

  // Tassel tip drop
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(width * 0.42, h * 0.38, width * 0.046, h * 0.095, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPetal(ctx, x, y, size, angle, flip, color, alpha) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, 0.34 + 0.66 * Math.abs(flip));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.72);
  ctx.bezierCurveTo(size * 0.58, -size * 0.48, size * 0.62, size * 0.36, 0, size * 0.68);
  ctx.bezierCurveTo(-size * 0.62, size * 0.36, -size * 0.58, -size * 0.48, 0, -size * 0.72);
  ctx.closePath();
  ctx.fill();
  // Subtle light vein highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.12, -size * 0.12, size * 0.16, size * 0.32, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Shared milestone renderer for the homepage News card and the detail stage.
 * mode: 'card' (homepage preview), 'celebration' (16:9 wide stage), 'compact' (mobile detail).
 * theme: 'citations' (default) or 'dream' (academic dream slide in card mode).
 * Controls: play(), pause(), replay(), seek(seconds), setQuiet(boolean), setTheme(theme, subtitle),
 * launchFirework(normX, normY), setDancerUrl(url), destroy(), and read-only state.
 */
export function createMilestoneScene(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const mode = options.mode ?? 'celebration';
  const card = mode === 'card';
  const compact = card || mode === 'compact';
  const W = compact ? 640 : 1920;
  const H = card ? 480 : compact ? 660 : 1080;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let quiet = options.quiet ?? motionPreference.matches;
  let playing = options.autoplay !== false && !quiet;
  let quietResume = options.resumeAfterQuiet ?? (options.autoplay !== false);
  let theme = options.theme ?? 'citations';
  let dreamSubtitle = options.subtitle ?? 'Make knowledge move';
  let elapsed = 0;
  let lastTime = null;
  let lastPaint = null;
  let frameId = null;
  let inView = true;
  let destroyed = false;
  let dancer = null;
  let tossSprite = null;
  let imageVersion = 0;
  const random = seededRandom(card ? 20261210 : 20261000);
  const scale = W / 1920;
  const userBursts = [];

  // Scheduled celebratory fireworks:
  // - card mode: lively, clearly visible fireworks across upper & side sky
  // - detail stage: immediate opening salvo + choreographed hero bursts synced with jumps
  const bursts = card
    ? [
        makeBurst(W * 0.84, H * 0.22, 0.15, 1.05, true, random, true),
        makeBurst(W * 0.16, H * 0.28, 0.95, 0.96, true, random, false),
        makeBurst(W * 0.85, H * 0.42, 2.35, 0.95, true, random, false),
        makeBurst(W * 0.15, H * 0.20, 3.65, 1.08, true, random, true),
        makeBurst(W * 0.84, H * 0.26, 5.10, 1.00, true, random, false),
        makeBurst(W * 0.16, H * 0.42, 6.70, 0.94, true, random, false),
        makeBurst(W * 0.84, H * 0.20, 8.20, 1.08, true, random, true),
        makeBurst(W * 0.15, H * 0.28, 9.75, 0.96, true, random, false),
        makeBurst(W * 0.85, H * 0.40, 11.40, 0.98, true, random, false),
        makeBurst(W * 0.16, H * 0.22, 13.05, 1.06, true, random, true),
        makeBurst(W * 0.84, H * 0.25, 14.80, 0.96, true, random, false),
        makeBurst(W * 0.16, H * 0.36, 16.45, 1.00, true, random, false),
      ]
    : [
        // Immediate festive opening bursts visible right from frame 0
        makeBurst(W * (compact ? 0.86 : 0.81), H * (compact ? 0.44 : 0.24), 0.20, 1.08, compact, random, true),
        makeBurst(W * (compact ? 0.14 : 0.19), H * (compact ? 0.46 : 0.28), 0.72, 0.96, compact, random, false),
        // Choreographed burst synced with Jump 1 (beat 9.2 -> 4.6s)
        makeBurst(W * (compact ? 0.85 : 0.83), H * (compact ? 0.42 : 0.23), 4.95, 1.18, compact, random, true),
        // Choreographed burst synced with Jump 2 (beat 21.4 -> 10.7s)
        makeBurst(W * (compact ? 0.15 : 0.17), H * (compact ? 0.42 : 0.23), 11.05, 1.18, compact, random, true),
        // Supporting ambient bursts woven across the 18s cycle
        ...Array.from({ length: compact ? 14 : 20 }, (_, index) => {
          const side = index % 2 === 0 ? 1 : -1;
          const x = W / 2 + side * W * (compact ? (0.31 + random() * 0.14) : (0.21 + random() * 0.22));
          const y = H * (compact ? (0.38 + random() * 0.18) : (0.14 + random() * 0.34));
          const delay = ((index + 1) * (CELEBRATION_LOOP / (compact ? 15 : 21)) + random() * 0.35) % CELEBRATION_LOOP;
          return makeBurst(x, y, delay, 0.76 + random() * 0.36, compact, random, index % 4 === 0);
        }),
      ];

  const cardPetalCloud = makePetalCloud(202655, 22, true);
  const stagePetalClouds = STAGE_TOSS_EVENTS.map((ev) => ({
    ...ev,
    petals: makePetalCloud(ev.seed, compact ? 22 : 34, compact),
  }));

  const ribbonColors = card ? CARD_COLORS : STAGE_COLORS;
  const ribbons = Array.from({ length: card ? 20 : compact ? 30 : 62 }, () => ({
    x: random() * W,
    offset: random() * (H + 120),
    speed: (card ? 22 : compact ? 32 : 64) + random() * (card ? 18 : compact ? 24 : 58),
    width: (compact ? 3.5 : 7) + random() * (compact ? 2.5 : 6.5),
    height: (compact ? 2.2 : 4.2) + random() * (compact ? 1.8 : 4.2),
    phase: random() * Math.PI * 2,
    rotation: (random() * 2 - 1) * (card ? 0.9 : 1.4),
    color: ribbonColors[Math.floor(random() * ribbonColors.length)],
  }));

  const sparkles = Array.from({ length: card ? 12 : compact ? 14 : 24 }, () => {
    const edgeBias = random() < 0.72;
    const side = random() < 0.5 ? -1 : 1;
    const x = edgeBias ? (W / 2 + side * W * (0.24 + random() * 0.22)) : (W * (0.12 + random() * 0.76));
    const y = H * (card ? (0.10 + random() * 0.56) : (0.08 + random() * 0.58));
    return {
      x,
      y,
      size: (compact ? 3.8 : 7.5) + random() * (compact ? 3 : 6),
      phase: random() * Math.PI * 2,
      speed: 1.4 + random() * 1.4,
      color: random() < 0.55 ? '#d97706' : '#2858e0',
    };
  });

  const state = () => Object.freeze({
    time: elapsed,
    playing,
    quiet,
    resumeAfterQuiet: quietResume,
    mode,
    theme,
    reached: true,
    milestone: MILESTONE_SNAPSHOT.citations,
    loopDuration: CELEBRATION_LOOP,
  });

  function emit() {
    canvas.dispatchEvent(new CustomEvent('milestone:change', { detail: state() }));
  }

  function text(value, x, y, size, weight = 600, color = '#101827', mono = false) {
    ctx.font = `${weight} ${size}px ${mono ? MONO : FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(value, x, y);
  }

  function badgePill(label, x, y, width, height, fontSize, mono = true) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - height / 2, width, height, height / 2);
    ctx.fillStyle = 'rgba(40, 88, 224, 0.085)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 88, 224, 0.20)';
    ctx.lineWidth = compact ? 1.2 : 1.8;
    ctx.stroke();
    text(label, x, y + fontSize * 0.35, fontSize, 700, '#9c4e18', mono);
    ctx.restore();
  }

  function drawStar(x, y, radius, alpha, color) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.24;
      const angle = (i * Math.PI) / 4;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function background() {
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    gradient.addColorStop(0, '#fdfcf9');
    gradient.addColorStop(0.55, '#f8f9f6');
    gradient.addColorStop(1, '#f1f4ef');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Ambient warm gold & cobalt glows
    const leftGlow = ctx.createRadialGradient(W * 0.16, H * 0.18, 0, W * 0.16, H * 0.18, W * 0.44);
    leftGlow.addColorStop(0, 'rgba(40, 88, 224, 0.085)');
    leftGlow.addColorStop(1, 'rgba(40, 88, 224, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, W, H);

    const rightGlow = ctx.createRadialGradient(W * 0.86, H * 0.24, 0, W * 0.86, H * 0.24, W * 0.42);
    rightGlow.addColorStop(0, 'rgba(237, 104, 69, 0.085)');
    rightGlow.addColorStop(1, 'rgba(237, 104, 69, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, W, H);

    const warmFloorGlow = ctx.createRadialGradient(W * 0.5, H * 0.92, 0, W * 0.5, H * 0.92, W * 0.52);
    warmFloorGlow.addColorStop(0, 'rgba(217, 119, 6, 0.055)');
    warmFloorGlow.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = warmFloorGlow;
    ctx.fillRect(0, 0, W, H);

    // Subtle paper graph grid
    ctx.strokeStyle = 'rgba(16, 24, 39, 0.028)';
    ctx.lineWidth = Math.max(0.7, scale);
    const step = compact ? 36 : 56;
    ctx.beginPath();
    for (let x = 0; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    // Soft 2.5D elliptical stage floor pad
    ctx.save();
    const floorY = card ? 444 : compact ? 592 : 950;
    const floorRx = card ? 156 : compact ? 270 : 790;
    const floorRy = card ? 22 : compact ? 64 : 118;
    ctx.translate(W / 2, floorY);
    ctx.scale(1, floorRy / floorRx);
    const floorGrad = ctx.createRadialGradient(0, 0, floorRx * 0.08, 0, 0, floorRx);
    floorGrad.addColorStop(0, 'rgba(29, 54, 94, 0.055)');
    floorGrad.addColorStop(0.65, 'rgba(40, 88, 224, 0.025)');
    floorGrad.addColorStop(1, 'rgba(40, 88, 224, 0)');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.arc(0, 0, floorRx, 0, Math.PI * 2);
    ctx.fill();
    if (!card) {
      ctx.strokeStyle = 'rgba(29, 54, 94, 0.055)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, floorRx * 0.94, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintBurst(burst, age, opacityScale = 1) {
    if (age < -0.24 || age > 2.35) return;
    if (age < 0) {
      const launch = easeOut((age + 0.24) / 0.24);
      const y = burst.y + (1 - launch) * H * 0.20;
      ctx.strokeStyle = burst.primary;
      ctx.lineWidth = compact ? 1.7 : 2.8;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.52 * opacityScale;
      ctx.beginPath();
      ctx.moveTo(burst.x, y + H * 0.045);
      ctx.lineTo(burst.x, y);
      ctx.stroke();
      return;
    }

    const fade = clamp(1 - age / 2.35);
    const radius = easeOut(age / 1.22);
    const trail = easeOut((age - 0.13) / 1.22);

    if (age < 0.72) {
      const haloFade = clamp(1 - age / 0.72);
      const haloR = (compact ? (burst.hero ? 46 : 34) : (burst.hero ? 110 : 74)) * (0.4 + 0.7 * easeOut(age / 0.5));
      const halo = ctx.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, haloR);
      halo.addColorStop(0, burst.primary);
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.globalAlpha = haloFade * (burst.hero ? 0.20 : 0.13) * opacityScale;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(burst.x, burst.y, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const spark of burst.sparks) {
      const gravity = (compact ? 18 : 44) * age * age;
      const x = burst.x + Math.cos(spark.angle) * spark.radius * radius;
      const y = burst.y + Math.sin(spark.angle) * spark.radius * radius + gravity;
      const shimmer = age > 0.8 ? (0.68 + 0.32 * Math.sin(age * 16 + spark.twinkle)) : 1;
      ctx.strokeStyle = spark.color;
      ctx.fillStyle = spark.color;
      ctx.globalAlpha = fade * shimmer * (burst.hero ? 0.84 : 0.72) * opacityScale;
      ctx.lineWidth = spark.size * (0.38 + 0.62 * fade);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(
        burst.x + Math.cos(spark.angle) * spark.radius * trail,
        burst.y + Math.sin(spark.angle) * spark.radius * trail + gravity * 0.86
      );
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, spark.size * 0.54, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintPetalShower(petals, ageBase, originX, originY, handDx, handDy) {
    if (ageBase < -0.05 || ageBase > 3.1) return;
    for (const p of petals) {
      const age = ageBase - p.delay;
      if (age <= 0 || age > 2.65) continue;
      const dragTerm = (1 - Math.exp(-p.drag * age)) / p.drag;
      const sx = originX + p.side * handDx;
      const sy = originY - handDy;
      const x = sx + p.vx * dragTerm + Math.sin(age * p.flutterFreq + p.phase) * p.flutterAmp * smoothstep(age / 0.45);
      const y = sy + p.vy * dragTerm + p.fallSpeed * age * smoothstep(age / 0.35);
      const fadeIn = smoothstep(age / 0.14);
      const fadeOut = clamp((2.65 - age) / 0.65);
      const alpha = fadeIn * fadeOut * 0.92;
      if (p.isSparkle) {
        drawStar(x, y, p.size * 0.68, alpha * 0.85, p.color);
      } else {
        const angle = p.phase + age * p.spin;
        const flip = Math.cos(age * (p.spin * 0.85) + p.phase);
        drawPetal(ctx, x, y, p.size, angle, flip, p.color, alpha);
      }
    }
  }

  function atmosphere(time) {
    for (const star of sparkles) {
      const pulse = quiet ? 0.35 : (0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(time * star.speed + star.phase), 2));
      drawStar(star.x, star.y, star.size * (0.75 + 0.25 * pulse), pulse * (card ? 0.45 : 0.38), star.color);
    }
    if (quiet) return;

    const phaseTime = time + (card ? 0.48 : 0.62);
    const cycle = phaseTime % CELEBRATION_LOOP;
    const opacityScale = card ? 0.92 : 1;
    for (const burst of bursts) {
      let age = cycle - burst.delay;
      if (age < -0.24) age += CELEBRATION_LOOP;
      paintBurst(burst, age, opacityScale);
    }

    for (let i = userBursts.length - 1; i >= 0; i--) {
      const burst = userBursts[i];
      const age = time - burst.delay;
      if (age > 2.4) {
        userBursts.splice(i, 1);
        continue;
      }
      paintBurst(burst, age, 1);
    }

    ctx.globalAlpha = card ? 0.52 : 0.62;
    for (const ribbon of ribbons) {
      const y = ((time * ribbon.speed + ribbon.offset) % (H + 120)) - 60;
      const x = ribbon.x + Math.sin(time * 1.6 + ribbon.phase) * (card ? 7 : compact ? 10 : 24);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ribbon.phase + time * ribbon.rotation);
      ctx.scale(1, 0.28 + 0.72 * Math.abs(Math.cos(time * 2.1 + ribbon.phase)));
      ctx.fillStyle = ribbon.color;
      ctx.fillRect(-ribbon.width / 2, -ribbon.height / 2, ribbon.width, ribbon.height);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawTossPetals(time) {
    if (quiet) return;
    if (card) {
      const cycle = time % CARD_TOSS_CYCLE;
      // Emission starts right at Frame 1 -> Frame 2 transition (t = 3.25s in the 6s card cycle)
      let age = cycle - 3.25;
      if (age < -0.05 && time >= CARD_TOSS_CYCLE) age += CARD_TOSS_CYCLE;
      paintPetalShower(cardPetalCloud, age, W / 2, 456, 56, 172);
      return;
    }

    const cycle = time % CELEBRATION_LOOP;
    const baseHeight = compact ? 248 : 356;
    const margin = baseHeight * 0.4 + W * 0.04;
    for (const ev of stagePetalClouds) {
      let age = cycle - ev.time;
      if (age < -0.05 && time >= CELEBRATION_LOOP) age += CELEBRATION_LOOP;
      const originX = margin + ev.x * (W - 2 * margin);
      const originY = compact ? (552 + ev.depth * 92) : (852 + ev.depth * 194);
      const handDx = compact ? 52 : 94;
      const handDy = compact ? 178 : 292;
      paintPetalShower(ev.petals, age, originX, originY, handDx, handDy);
    }
  }

  function drawTypography(time) {
    const number = MILESTONE_SNAPSHOT.citations.toLocaleString('en-US');
    const pop = quiet ? 1 : 1 + 0.028 * Math.sin(clamp(time / 0.48) * Math.PI);

    if (card) {
      drawScholarCap(ctx, W / 2, 33, 58);
      if (theme === 'dream') {
        ctx.save();
        ctx.translate(W / 2, 124);
        ctx.scale(pop, pop);
        ctx.shadowColor = 'rgba(40, 88, 224, 0.14)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 3;
        const ink = ctx.createLinearGradient(-190, -50, 190, 12);
        ink.addColorStop(0, '#091224');
        ink.addColorStop(0.55, '#1d3f8f');
        ink.addColorStop(1, '#2563eb');
        text('实现学术梦想', 0, 0, 66, 800, ink);
        ctx.restore();
        badgePill(dreamSubtitle, W / 2, 166, Math.min(460, Math.max(290, dreamSubtitle.length * 13.5 + 42)), 32, 16.5, false);
        return;
      }

      ctx.save();
      ctx.translate(W / 2, 140);
      ctx.scale(pop, pop);
      ctx.shadowColor = 'rgba(40, 88, 224, 0.16)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
      const ink = ctx.createLinearGradient(-160, -90, 160, 12);
      ink.addColorStop(0, '#091224');
      ink.addColorStop(0.52, '#1d3f8f');
      ink.addColorStop(1, '#2563eb');
      text(number, 0, 0, 122, 900, ink);
      ctx.restore();
      badgePill('CITATIONS', W / 2, 171, 180, 30, 17.5, true);
      return;
    }

    if (compact) {
      drawScholarCap(ctx, W / 2, 54, 68);
      ctx.save();
      ctx.translate(W / 2, 188);
      ctx.scale(pop, pop);
      ctx.shadowColor = 'rgba(40, 88, 224, 0.15)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
      const ink = ctx.createLinearGradient(-160, -110, 160, 12);
      ink.addColorStop(0, '#091224');
      ink.addColorStop(0.54, '#1d3f8f');
      ink.addColorStop(1, '#2563eb');
      text(number, 0, 0, 140, 900, ink);
      ctx.restore();
      badgePill('CITATIONS', W / 2, 226, 196, 34, 19, true);
      text('Jinhui Ye', W / 2, 276, 22, 600, '#334155');
      return;
    }

    // Desktop 16:9 detail stage: editorial eyebrow + Google Scholar crest + high-contrast 1,000
    const eyebrowY = 104;
    ctx.save();
    ctx.strokeStyle = 'rgba(40, 88, 224, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 278, eyebrowY - 7);
    ctx.lineTo(W / 2 - 224, eyebrowY - 7);
    ctx.moveTo(W / 2 + 224, eyebrowY - 7);
    ctx.lineTo(W / 2 + 278, eyebrowY - 7);
    ctx.stroke();
    ctx.restore();
    text('A SHARED RESEARCH MILESTONE', W / 2, eyebrowY, 21, 700, '#2858e0', true);

    drawScholarCap(ctx, W / 2, 184, 118);

    ctx.save();
    ctx.translate(W / 2, 434);
    ctx.scale(pop, pop);
    ctx.shadowColor = 'rgba(37, 99, 235, 0.16)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 9;
    const ink = ctx.createLinearGradient(-280, -180, 280, 20);
    ink.addColorStop(0, '#091224');
    ink.addColorStop(0.52, '#1d3f8f');
    ink.addColorStop(1, '#2563eb');
    text(number, 0, 0, 252, 900, ink);
    ctx.restore();

    badgePill('CITATIONS', W / 2, 496, 284, 52, 29, true);
    text('Jinhui Ye', W / 2, 574, 42, 650, '#1e293b');
    text('HKUST · Embodied AI & Vision-Language-Action', W / 2, 622, 28, 500, '#526075');
  }

  function drawCardDancer(time) {
    const step = quiet
      ? { sheet: 'card', pose: 0, swayX: 0, depth: 0.5, lift: 0, tilt: 0 }
      : cardGrooveStep(time);
    const useToss = step.sheet === 'toss' && tossSprite;
    const img = useToss ? tossSprite : dancer;
    if (!img) return;

    const cols = 4;
    const rows = useToss ? 1 : 2;
    const cellW = img.naturalWidth / cols;
    const cellH = img.naturalHeight / rows;
    const depthScale = 0.97 + step.depth * 0.06;
    // Keep raised-arm toss peak cleanly below the card badge pill while matching groove body size
    const baseHeight = useToss ? 258 : 234;
    const height = baseHeight * depthScale;
    const width = (height * cellW) / cellH;
    const x = W / 2 + step.swayX;
    const groundY = 466 + (step.depth - 0.5) * 10;
    const footOffset = height * (useToss ? 0.078 : 0.042);
    const liftPx = step.lift * 22;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      x,
      groundY - footOffset,
      width * (0.26 - step.lift * 0.08),
      height * (0.024 - step.lift * 0.008),
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `rgba(29, 54, 94, ${(0.13 - step.lift * 0.05).toFixed(3)})`;
    ctx.fill();

    ctx.translate(x, groundY - liftPx);
    ctx.rotate(step.tilt);
    ctx.drawImage(
      img,
      (step.pose % cols) * cellW,
      Math.floor(step.pose / cols) * cellH,
      cellW,
      cellH,
      -width / 2,
      -height,
      width,
      height
    );
    ctx.restore();
  }

  function drawStageDancer(time) {
    const step = quiet
      ? { sheet: 'dance', pose: 7, x: 0.50, depth: 0.92, flip: false, lift: 0, weightShift: 0 }
      : stageChoreoStep(time);
    const useToss = step.sheet === 'toss' && tossSprite;
    const img = useToss ? tossSprite : dancer;
    if (!img) return;

    const cols = 4;
    const rows = useToss ? 1 : 3;
    const pose = useToss ? step.pose : (step.sheet === 'toss' ? 7 : step.pose);
    const cellW = img.naturalWidth / cols;
    const cellH = img.naturalHeight / rows;
    const depthScale = compact ? (0.86 + step.depth * 0.20) : (0.84 + step.depth * 0.24);
    const baseHeight = compact ? 248 : 356;
    const height = baseHeight * depthScale;
    const width = (height * cellW) / cellH;
    const margin = width * 0.52 + W * 0.04;
    const x = margin + step.x * (W - 2 * margin);
    const groundY = compact ? (552 + step.depth * 92) : (852 + step.depth * 194);
    const footOffset = height * 0.08;
    const maxJumpPx = compact ? 64 : 134;
    const liftPx = step.lift * maxJumpPx + Math.abs(step.weightShift) * height * 0.012;

    ctx.save();
    const shadowAlpha = (0.09 + step.depth * 0.06) * (1 - step.lift * 0.45);
    ctx.beginPath();
    ctx.ellipse(
      x,
      groundY - footOffset,
      width * (0.24 - step.lift * 0.075),
      height * (0.022 - step.lift * 0.006),
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `rgba(29, 54, 94, ${shadowAlpha.toFixed(3)})`;
    ctx.fill();

    ctx.translate(x, groundY - liftPx);
    if (step.flip) ctx.scale(-1, 1);
    ctx.rotate(step.weightShift * 0.024);
    ctx.drawImage(
      img,
      (pose % cols) * cellW,
      Math.floor(pose / cols) * cellH,
      cellW,
      cellH,
      -width / 2,
      -height,
      width,
      height
    );
    ctx.restore();
  }

  function render() {
    if (destroyed) return;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.globalAlpha = 1;
    background();
    atmosphere(elapsed);
    drawTypography(elapsed);
    if (card) drawCardDancer(elapsed);
    else drawStageDancer(elapsed);
    // Render tossed flower petals gracefully in front of hands & framing the scene
    drawTossPetals(elapsed);
  }

  function resize() {
    if (destroyed) return;
    const cssWidth = canvas.getBoundingClientRect().width || W;
    const width = Math.max(1, Math.round(Math.min(W, cssWidth * Math.min(window.devicePixelRatio || 1, 2))));
    const height = Math.max(1, Math.round((width * H) / W));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    render();
  }

  function runnable() { return !destroyed && playing && !quiet && inView && !document.hidden; }
  function schedule() {
    if (runnable() && frameId === null) frameId = requestAnimationFrame(tick);
  }
  function stopFrame() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTime = null;
    lastPaint = null;
  }

  function tick(timestamp) {
    frameId = null;
    if (!runnable()) { lastTime = null; return; }
    if (lastTime !== null) elapsed += Math.min(0.1, Math.max(0, (timestamp - lastTime) / 1000));
    lastTime = timestamp;
    if (lastPaint === null || timestamp - lastPaint >= 1000 / 30 - 1) {
      render();
      lastPaint = timestamp;
    }
    schedule();
  }

  function play() {
    if (destroyed) return;
    if (quiet) { quiet = false; quietResume = true; }
    playing = true;
    lastTime = null;
    emit();
    schedule();
  }

  function pause() {
    playing = false;
    quietResume = false;
    stopFrame();
    render();
    emit();
  }

  function replay() {
    if (destroyed) return;
    elapsed = 0;
    userBursts.length = 0;
    playing = !quiet;
    quietResume = true;
    stopFrame();
    render();
    emit();
    schedule();
  }

  function seek(value) {
    if (!Number.isFinite(value) || destroyed) return;
    elapsed = Math.max(0, value);
    lastTime = null;
    render();
    emit();
  }

  function setQuiet(value) {
    if (destroyed || quiet === Boolean(value)) return;
    quiet = Boolean(value);
    if (quiet) {
      quietResume = playing;
      playing = false;
      userBursts.length = 0;
      stopFrame();
    } else {
      playing = quietResume;
      lastTime = null;
    }
    render();
    emit();
    schedule();
  }

  function setTheme(nextTheme, nextSubtitle) {
    if (destroyed) return;
    theme = nextTheme || 'citations';
    if (typeof nextSubtitle === 'string' && nextSubtitle.trim()) dreamSubtitle = nextSubtitle.trim();
    render();
    emit();
  }

  function launchFirework(normX, normY) {
    if (destroyed || quiet || card) return;
    const x = clamp(normX, 0.06, 0.94) * W;
    const y = clamp(normY, 0.08, 0.74) * H;
    userBursts.push(makeBurst(x, y, elapsed - 0.02, 1.08, compact, random, true));
    if (userBursts.length > 10) userBursts.shift();
    if (!playing) render();
  }

  function loadSprite(url, assign) {
    const version = ++imageVersion;
    assign(null);
    if (!url || destroyed) { render(); return; }
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (destroyed) return;
      assign(image);
      render();
    };
    image.onerror = () => {
      if (destroyed || version !== imageVersion) return;
      assign(null);
      render();
    };
    image.src = url;
  }

  function setDancerUrl(url) { loadSprite(url, (img) => { dancer = img; }); }

  function visibilityChanged() {
    stopFrame();
    schedule();
  }
  function preferenceChanged(event) { setQuiet(event.matches); }

  document.addEventListener('visibilitychange', visibilityChanged);
  motionPreference.addEventListener?.('change', preferenceChanged);
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  if (!resizeObserver) window.addEventListener('resize', resize);
  const intersectionObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    if (!inView) stopFrame(); else schedule();
  }, { threshold: 0 }) : null;
  intersectionObserver?.observe(canvas);

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopFrame();
    imageVersion += 1;
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', visibilityChanged);
    motionPreference.removeEventListener?.('change', preferenceChanged);
    if (!resizeObserver) window.removeEventListener('resize', resize);
  }

  resize();
  setDancerUrl(options.dancerUrl ?? (card ? CARD_DANCER : STAGE_DANCER));
  loadSprite(options.tossUrl ?? TOSS_DANCER, (img) => { tossSprite = img; });
  document.fonts?.ready.then(() => { if (!destroyed) render(); });
  schedule();

  return {
    play, pause, replay, seek, setQuiet, setTheme, launchFirework, setDancerUrl, destroy,
    get state() { return state(); },
  };
}

function mountDetailPage(root) {
  if (root.dataset.milestoneMounted === 'true') return;
  const canvas = root.querySelector('[data-milestone-canvas]');
  const compactViewport = window.matchMedia('(max-width: 600px)');

  function makeScene(previous) {
    const next = createMilestoneScene(canvas, {
      mode: compactViewport.matches ? 'compact' : root.dataset.milestoneMode || 'celebration',
      dancerUrl: root.dataset.dancerUrl || STAGE_DANCER,
      tossUrl: root.dataset.tossUrl || TOSS_DANCER,
      ...(previous ? { autoplay: false, quiet: previous.quiet, resumeAfterQuiet: previous.resumeAfterQuiet } : {}),
    });
    if (next && previous) {
      next.seek(previous.time);
      if (previous.playing) next.play();
    }
    return next;
  }

  let scene = makeScene();
  if (!scene) return;
  root.dataset.milestoneMounted = 'true';

  const playButton = root.querySelector('[data-milestone-play]');
  const replayButton = root.querySelector('[data-milestone-replay]');
  const quietButton = root.querySelector('[data-milestone-quiet]');
  const status = root.querySelector('[data-milestone-status]');

  function update() {
    const { playing, quiet } = scene.state;
    if (playButton) playButton.textContent = playing ? 'Pause' : 'Play';
    quietButton?.setAttribute('aria-pressed', String(quiet));
    canvas.dataset.interactive = String(playing && !quiet);
    if (status) {
      status.textContent = quiet
        ? 'Quiet mode · animation stopped'
        : playing
          ? '1,000 · celebrating · click stage for fireworks'
          : 'Animation paused';
    }
  }

  playButton?.addEventListener('click', () => scene.state.playing ? scene.pause() : scene.play());
  replayButton?.addEventListener('click', () => scene.replay());
  quietButton?.addEventListener('click', () => scene.setQuiet(!scene.state.quiet));
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    if (scene.state.quiet || !scene.state.playing) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    scene.launchFirework((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  canvas.addEventListener('milestone:change', update);
  compactViewport.addEventListener('change', () => {
    const previous = scene.state;
    scene.destroy();
    scene = makeScene(previous);
    update();
  });

  const controls = root.querySelector('[data-milestone-controls]');
  if (controls) controls.hidden = false;
  update();
}

document.querySelectorAll('[data-milestone]').forEach(mountDetailPage);
