// Draws the pixel art waves and stars of the page background: assets/waves.svg and
// assets/waves-phone.svg. Run from the frontend folder:
//   node scripts/generate-waves.mjs
//
// Everything is made of whole square cells on one grid, in flat colors. The drawing
// is two screens tall: a wave behind the photos, with the same curve as the ribbon,
// and its mirror image one screen further down. On each screen, keep the wave under
// 40% of the height, 10 to 15 stars, and at least half of the background empty.
import { readFileSync, writeFileSync } from "node:fs";

// The main colors come from the site theme. Run this again after changing them
// there, and adjust the in-between shades to match.
const css = readFileSync("app/globals.css", "utf8");
const theme = (name) => css.match(`--color-${name}: (#[0-9a-f]{6})`)[1];
const shades = [
  "#ffc6d3",
  "#f79bb1",
  "#ee6d8d",
  theme("primary"),
  theme("accent"),
  "#5f3fe0",
];
const starColors = [shades[1], theme("accent")];

const paths = JSON.parse(readFileSync("lib/ribbon-paths.json", "utf8"));

const drawings = [
  {
    file: "assets/waves.svg",
    ribbon: paths.desktop,
    cell: 10,
    columns: 360, // Extra columns on both sides are for ultrawide screens.
    rows: 180,
    screen: 900, // Height of one screen.
    width: 1440,
    firstColumn: 108,
    // Where each shade starts, and the band ends, from the ribbon's center.
    starts: [228, 264, 300, 336, 373, 411],
    end: 449,
    // Star centers, in cells from the left of a 1440-wide screen.
    plusSigns: [
      [5, 30],
      [137, 27],
      [22, 82],
      [61, 78],
      [103, 85],
      [127, 76],
      [-30, 31],
      [36, 99],
      [118, 105],
      [73, 113],
      [14, 161],
      [90, 167],
      [133, 159],
      [-29, 104],
      [172, 163],
    ],
    squares: [
      [13, 27],
      [9, 74],
      [142, 31],
      [41, 86],
      [84, 80],
      [141, 83],
      [-52, 78],
      [176, 17],
      [58, 96],
      [97, 101],
      [8, 112],
      [50, 173],
      [112, 174],
      [33, 165],
      [170, 100],
      [-25, 170],
    ],
  },
  {
    file: "assets/waves-phone.svg",
    ribbon: paths.phone,
    cell: 6.5,
    columns: 60,
    rows: 243,
    screen: 790,
    width: 390,
    firstColumn: 0,
    starts: [249, 275, 301, 327, 353, 380],
    end: 407,
    plusSigns: [
      [33, 4],
      [8, 105],
      [24, 114],
      [47, 106],
      [55, 116],
      [12, 129],
      [46, 137],
      [26, 153],
      [9, 213],
      [50, 221],
    ],
    squares: [
      [57, 44],
      [4, 2],
      [56, 3],
      [15, 102],
      [35, 109],
      [41, 118],
      [3, 116],
      [34, 127],
      [54, 151],
      [5, 146],
      [16, 164],
      [32, 210],
      [42, 234],
      [22, 228],
    ],
  },
];

/** Height of the ribbon's center at each x, read off its Bézier curves. */
function heightAlong(path) {
  const n = path.match(/-?\d+/g).map(Number);
  const samples = [];
  for (let i = 0; i + 7 < n.length; i += 6) {
    const at = (t, axis) =>
      (1 - t) ** 3 * n[i + axis] +
      3 * (1 - t) ** 2 * t * n[i + 2 + axis] +
      3 * (1 - t) * t ** 2 * n[i + 4 + axis] +
      t ** 3 * n[i + 6 + axis];
    for (let t = 0; t <= 1; t += 0.002) samples.push([at(t, 0), at(t, 1)]);
  }
  return (x) =>
    (samples.find(([sampleX]) => sampleX >= x) ?? samples.at(-1))[1];
}

/** One wave: a flat shape per shade, following `height`. */
function drawWave(height, { cell, columns, firstColumn, starts, end }) {
  // The first row of a shade in every column. Light comes from the upper left, so
  // lit shades reach further down on slopes that face that way.
  const edge = (offset, lit = 0) =>
    Array.from({ length: columns }, (_, column) => {
      const x = (column - firstColumn + 0.5) * cell;
      const slope = (height(x + cell) - height(x - cell)) / (2 * cell);
      const light = Math.max(-1, Math.min(1, -slope / 0.25));
      return Math.round((height(x) + offset) / cell + lit * light);
    });

  // Every shade fills down to the bottom of the wave and the next one is drawn over
  // it, so no gaps can show between cells.
  const bottom = edge(end)
    .map((row) => `V${row}h-1`)
    .reverse()
    .join("");
  return starts.map((offset, i) => {
    const isLit = i >= 1 && i <= 3; // The pinks below the palest one.
    const top = edge(offset, isLit ? 0.9 : 0);
    const steps = top.map((row) => `V${row}h1`).join("");
    return `<path fill="${shades[i]}" d="M0 ${top[0]}${steps}${bottom}Z"/>`;
  });
}

function drawStars({ firstColumn, plusSigns, squares }) {
  const draw =
    (shape) =>
    ([column, row], i) =>
      `<path fill="${starColors[i % 2]}" d="M${column + firstColumn} ${row}${shape}"/>`;
  return [
    ...plusSigns.map(draw("m0-1h1v1h1v1h-1v1h-1v-1h-1v-1h1z")),
    ...squares.map(draw("h1v1h-1z")),
  ];
}

for (const drawing of drawings) {
  const { file, ribbon, cell, columns, rows, screen, width } = drawing;
  const height = heightAlong(ribbon);
  const shapes = [
    ...drawStars(drawing),
    ...drawWave(height, drawing),
    ...drawWave((x) => height(width - x) + screen, drawing),
  ];

  writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cell}" height="${rows * cell}" viewBox="0 0 ${columns} ${rows}" shape-rendering="crispEdges">${shapes.join("")}</svg>\n`,
  );
}
