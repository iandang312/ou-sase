// Draws the pixel art waves and stars of the page background: assets/waves.svg and
// assets/waves-phone.svg. Run from the frontend folder:
//   node scripts/generate-waves.mjs
//
// Everything is made of whole square cells on one grid, in flat colors. The drawing
// is three screens tall: a wave behind the photos, with the same curve as the ribbon,
// then one on each screen further down. Every other wave is mirrored and has its
// colors in reverse, with violet on top. On each screen, keep the wave under 40% of
// the height, 10 to 15 stars, and at least half of the background empty.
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

// To change this, also change the height of .below in scrapbook.module.css, and add
// or remove stars.
const screens = 3;

const drawings = [
  {
    file: "assets/waves.svg",
    ribbon: paths.desktop,
    cell: 10,
    columns: 360, // Extra columns on both sides are for ultrawide screens.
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
      [26, 186],
      [108, 190],
      [67, 201],
      [17, 249],
      [83, 258],
      [128, 252],
      [-28, 192],
      [173, 247],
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
      [57, 183],
      [136, 184],
      [9, 203],
      [104, 250],
      [44, 262],
      [62, 248],
      [168, 205],
      [-33, 255],
    ],
  },
  {
    file: "assets/waves-phone.svg",
    ribbon: paths.phone,
    cell: 6.5,
    columns: 60,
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
      [13, 243],
      [45, 250],
      [28, 262],
      [52, 274],
      [11, 277],
      [47, 332],
      [14, 341],
      [38, 353],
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
      [31, 247],
      [55, 260],
      [40, 280],
      [24, 274],
      [27, 333],
      [55, 345],
      [7, 354],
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

/** One wave: a flat shape per shade, following `height`. Pale pink is on top, or
    violet if `reversed`. */
function drawWave(
  height,
  { cell, columns, firstColumn, starts, end },
  reversed,
) {
  // The first row of a shade in every column. Light comes from the upper left, so
  // the paler of two pinks reaches further into the other on slopes that face that way.
  const edge = (offset, lit = 0) => {
    const rows = Array.from({ length: columns }, (_, column) => {
      const x = (column - firstColumn + 0.5) * cell;
      const slope = (height(x + cell) - height(x - cell)) / (2 * cell);
      const light = Math.max(-1, Math.min(1, -slope / 0.25));
      return Math.round((height(x) + offset) / cell + lit * light);
    });
    // Flatten single cells that stick out of a level stretch.
    return rows.map((row, i) =>
      rows[i - 1] === rows[i + 1] ? rows[i - 1] : row,
    );
  };

  // Every shade fills down to the bottom of the wave and the next one is drawn over
  // it, so no gaps can show between cells.
  const bottom = edge(end)
    .map((row) => `V${row}h-1`)
    .reverse()
    .join("");
  const colors = reversed ? shades.toReversed() : shades;
  return starts.map((offset, i) => {
    // Only where two pinks meet. The paler one is above, or below if reversed.
    const isLit = reversed ? i >= 3 : i >= 1 && i <= 3;
    const top = edge(offset, isLit ? (reversed ? -0.9 : 0.9) : 0);
    const steps = top.map((row) => `V${row}h1`).join("");
    return `<path fill="${colors[i]}" d="M0 ${top[0]}${steps}${bottom}Z"/>`;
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
  const { file, ribbon, cell, columns, screen, width } = drawing;
  const rows = Math.round((screens * screen) / cell);
  const height = heightAlong(ribbon);
  const shapes = [
    ...drawStars(drawing),
    ...Array.from({ length: screens }, (_, i) => {
      const flip = i % 2 === 1;
      return drawWave(
        (x) => height(flip ? width - x : x) + i * screen,
        drawing,
        flip,
      );
    }).flat(),
  ];

  writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cell}" height="${rows * cell}" viewBox="0 0 ${columns} ${rows}" shape-rendering="crispEdges">${shapes.join("")}</svg>\n`,
  );
}
