/**
 * Point clouds the intro particles morph between. Every shape has exactly `n` points (x, y, z),
 * roughly in -1..1 with y pointing down, so particle i always has a partner in the next shape.
 */

export type ShapeName = "planet" | "years" | "braces" | "code" | "phone" | "network" | "spark" | "plane";

export type Shape = {
  pts: Float32Array;
  /** Continuous rotation about Y, radians per ms (0 = none). */
  spin: number;
  /** Gentle back-and-forth rotation about Y, radians, for flat shapes. */
  sway: number;
  /** Fixed tilt about X, radians, applied after the Y rotation. */
  tilt: number;
};

type Draw = (g: CanvasRenderingContext2D, S: number) => void;

const cssFont = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/** Rasterise a 2D drawing and scatter n points over its filled pixels. */
function sample(draw: Draw, n: number, depth = 0.14): Float32Array {
  const S = 360;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.lineJoin = "round";
  draw(g, S);
  const data = g.getImageData(0, 0, S, S).data;
  const cand: number[] = [];
  for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (data[(y * S + x) * 4 + 3] > 140) cand.push(x, y);
  if (!cand.length) return sphere(n);

  const out = new Float32Array(n * 3);
  const m = cand.length / 2;
  const h = S / 2;
  for (let i = 0; i < n; i++) {
    const j = ((Math.random() * m) | 0) * 2;
    out[i * 3] = (cand[j] + Math.random() * 2 - h) / h;
    out[i * 3 + 1] = (cand[j + 1] + Math.random() * 2 - h) / h;
    out[i * 3 + 2] = (Math.random() - 0.5) * depth;
  }
  return out;
}

const text =
  (str: string, family: string, weight = 700): Draw =>
  (g, S) => {
    let size = S * 0.62;
    g.font = `${weight} ${size}px ${family}`;
    const w = g.measureText(str).width;
    if (w > S * 0.94) {
      size *= (S * 0.94) / w;
      g.font = `${weight} ${size}px ${family}`;
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(str, S / 2, S / 2 + size * 0.04);
  };

function sphere(n: number, r = 0.9): Float32Array {
  const out = new Float32Array(n * 3);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    out[i * 3] = Math.cos(ga * i) * rad * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = Math.sin(ga * i) * rad * r;
  }
  return out;
}

/** A dotted globe with a ring and a small orbiting moon. */
function planet(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const nS = Math.floor(n * 0.58);
  const nR = Math.floor(n * 0.36);
  const globe = sphere(nS, 0.56);
  out.set(globe);
  for (let i = nS; i < n; i++) {
    let x: number, y: number, z: number;
    if (i < nS + nR) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.78 + Math.pow(Math.random(), 1.6) * 0.42;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = (Math.random() - 0.5) * 0.012;
    } else {
      // Moon: a tight cluster that the spin carries around.
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(Math.random() * 2 - 1);
      const r = 0.07 * Math.cbrt(Math.random());
      x = 1.38 + Math.sin(v) * Math.cos(u) * r;
      y = -0.32 + Math.cos(v) * r;
      z = Math.sin(v) * Math.sin(u) * r;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** A 3D graph of service nodes joined by links. */
function network(n: number): Float32Array {
  const nodes: number[][] = [[0, 0, 0]];
  while (nodes.length < 22) {
    const v = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1];
    if (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 > 1) continue;
    nodes.push([v[0] * 0.95, v[1] * 0.78, v[2] * 0.75]);
  }
  const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const edges = new Set<string>();
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => [j, d2(a, b)] as const)
      .filter(([j]) => j !== i)
      .sort((p, q) => p[1] - q[1])
      .slice(0, i === 0 ? 5 : 2)
      .forEach(([j]) => edges.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  });
  const links = [...edges].map((e) => e.split("-").map(Number));

  const out = new Float32Array(n * 3);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.03;
  for (let i = 0; i < n; i++) {
    let p: number[];
    if (i < n * 0.42) {
      const k = i < n * 0.08 ? 0 : (Math.random() * nodes.length) | 0;
      const s = k === 0 ? 2.2 : 1;
      p = nodes[k].map((c) => c + gauss() * s);
    } else {
      const [a, b] = links[(Math.random() * links.length) | 0];
      const t = Math.random();
      p = nodes[a].map((c, q) => c + (nodes[b][q] - c) * t + (Math.random() - 0.5) * 0.008);
    }
    out.set(p, i * 3);
  }
  return out;
}

const phone: Draw = (g, S) => {
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.roundRect(x * S, y * S, w * S, h * S, r * S);
    g.stroke();
  };
  g.lineWidth = S * 0.022;
  rr(0.3, 0.06, 0.4, 0.88, 0.07);
  g.lineWidth = S * 0.012;
  rr(0.35, 0.17, 0.3, 0.17, 0.02);
  rr(0.35, 0.59, 0.3, 0.1, 0.02);
  rr(0.35, 0.73, 0.3, 0.1, 0.02);
  for (const [y, len] of [
    [0.4, 0.24],
    [0.45, 0.3],
    [0.5, 0.17],
  ])
    g.fillRect(0.35 * S, y * S, len * S, S * 0.013);
  g.fillRect(0.44 * S, 0.1 * S, 0.12 * S, S * 0.012);
  g.fillRect(0.44 * S, 0.885 * S, 0.12 * S, S * 0.01);
};

// Four-point "AI sparkle" star in a 100×100 box.
const SPARK = "M50 0C53 33 67 47 100 50C67 53 53 67 50 100C47 67 33 53 0 50C33 47 47 33 50 0Z";

/** A large AI sparkle with two smaller companions. */
const spark: Draw = (g, S) => {
  const star = (x: number, y: number, size: number) => {
    g.save();
    g.translate(x * S, y * S);
    g.scale((size * S) / 100, (size * S) / 100);
    g.translate(-50, -50);
    g.fill(new Path2D(SPARK));
    g.restore();
  };
  star(0.58, 0.52, 0.72);
  star(0.17, 0.2, 0.26);
  star(0.14, 0.76, 0.14);
};

// Top-down airliner in a 100×100 box, nose up.
const PLANE =
  "M50 4C54 4 55 10 55 17L55 38L93 59L93 66L55 55L55 77L67 87L67 93L50 88L33 93L33 87L45 77L45 55L7 66L7 59L45 38L45 17C45 10 46 4 50 4Z";

const plane: Draw = (g, S) => {
  // Dashed flight path rising from the lower left into the tail.
  g.save();
  g.lineWidth = S * 0.012;
  g.setLineDash([S * 0.022, S * 0.03]);
  g.beginPath();
  g.moveTo(S * 0.03, S * 0.97);
  g.quadraticCurveTo(S * 0.12, S * 0.68, S * 0.36, S * 0.66);
  g.stroke();
  g.restore();

  g.save();
  g.translate(S * 0.6, S * 0.42);
  g.rotate(Math.PI / 4);
  g.scale(S / 150, S / 150);
  g.translate(-50, -50);
  g.fill(new Path2D(PLANE));
  g.restore();
};

export function buildShape(name: ShapeName, n: number, opts: { years?: string } = {}): Shape {
  const mono = cssFont("--f-mono", "ui-monospace, monospace");
  const sans = cssFont("--f-sans", "system-ui, sans-serif");
  const flat = { spin: 0, sway: 0.3, tilt: 0 };
  switch (name) {
    case "planet":
      return { pts: planet(n), spin: 0.00014, sway: 0, tilt: 0.42 };
    case "network":
      return { pts: network(n), spin: 0.00016, sway: 0, tilt: 0.22 };
    case "years":
      return { pts: sample(text(opts.years ?? "10+", sans, 600), n), ...flat };
    case "braces":
      return { pts: sample(text("{ }", mono), n), ...flat };
    case "code":
      return { pts: sample(text("</>", mono), n), ...flat };
    case "phone":
      return { pts: sample(phone, n, 0.1), ...flat, sway: 0.42 };
    case "spark":
      return { pts: sample(spark, n, 0.12), ...flat, sway: 0.35 };
    case "plane":
      return { pts: sample(plane, n), ...flat, sway: 0.22 };
  }
}
