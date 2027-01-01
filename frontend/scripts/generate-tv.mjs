// Draws the pixel art TV on the sponsor page, assets/tv*.svg. Run from the frontend
// folder:
//   node scripts/generate-tv.mjs
//
// Sizes are in cells, as big as the ones in the waves. If one changes here, change it in
// sponsor-tv.module.css too.
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("app/globals.css", "utf8");
const theme = (name) => css.match(`--color-${name}: (#[0-9a-f]{6})`)[1];

// Light comes from the upper left, as in the waves.
const colors = {
  outline: "#1d181a",
  shade: "#292226",
  body: "#3a3236",
  lit: "#5f5559",
  metal: "#857a7f",
  shine: "#aba1a5",
  screen: theme("background"),
  screenEdge: "#ecd3c9",
};

const drawings = [
  {
    file: "assets/tv.svg",
    width: 80,
    antenna: 9,
    screen: { left: 5, top: 14, width: 58, height: 44 },
    frame: 5, // How thick the TV is around the screen.
    dial: 7,
  },
  {
    file: "assets/tv-phone.svg",
    width: 56,
    antenna: 8,
    screen: { left: 4, top: 12, width: 40, height: 44 },
    frame: 4,
    dial: 5,
  },
];
const feet = 3;
const button = 7; // The pause button, in the lower right. It is drawn in sponsor-tv.tsx.

function makeCanvas(width, height) {
  const cells = Array.from({ length: height }, () => Array(width).fill(""));

  /** Fills a box. `corners` is how far each row is moved in, from the top and bottom. */
  const fill = (color, x, y, w, h, corners = []) => {
    for (let row = 0; row < h; row++) {
      const inset = corners[Math.min(row, h - 1 - row)] ?? 0;
      for (let column = inset; column < w - inset; column++) {
        cells[y + row][x + column] = colors[color];
      }
    }
  };
  return { cells, fill };
}

function drawTv({ width, antenna, screen, frame, dial }) {
  const bottom = screen.top + screen.height + frame;
  const { cells, fill } = makeCanvas(width, bottom + feet);

  // Antennas, two cells out for every row up, with a ball on top.
  const middle = width / 2;
  fill("outline", middle - 6, antenna - 1, 12, 1);
  fill("body", middle - 4, antenna - 2, 8, 1);
  for (let row = 0; row < antenna - 3; row++) {
    const out = 3 + row * 2;
    fill("body", middle - out - 1, antenna - 3 - row, 2, 1);
    fill("body", middle + out - 1, antenna - 3 - row, 2, 1);
  }
  const tip = 3 + (antenna - 3) * 2;
  fill("metal", middle - tip - 1, 0, 2, 2);
  fill("metal", middle + tip - 1, 0, 2, 2);

  // Feet, leaning outward.
  for (let row = 0; row < feet; row++) {
    const x = Math.round(width * 0.16) - row;
    fill("outline", x, bottom + row, 4, 1);
    fill("outline", width - x - 4, bottom + row, 4, 1);
  }

  // The body, lit along the top and left.
  const tall = bottom - antenna;
  fill("outline", 0, antenna, width, tall, [3, 1, 1]);
  fill("lit", 1, antenna + 1, width - 2, tall - 2, [2, 1]);
  fill("shade", 2, antenna + 2, width - 3, tall - 3, [1]);
  fill("body", 2, antenna + 2, width - 4, tall - 4, [1]);

  // The frame sinks in, so its far edges catch the light.
  const { left, top } = screen;
  fill("lit", left - 1, top - 1, screen.width + 3, screen.height + 3, [2, 1]);
  fill(
    "outline",
    left - 2,
    top - 2,
    screen.width + 3,
    screen.height + 3,
    [2, 1],
  );
  fill("screenEdge", left, top, screen.width, screen.height, [2, 1]);
  fill(
    "screen",
    left + 1,
    top + 1,
    screen.width - 1,
    screen.height - 1,
    [2, 1],
  );

  // Two dials, a speaker, and room for the button.
  const panel = left + screen.width + 3;
  const panelWidth = width - panel - (frame - 2);
  const round = dial > 5 ? [2, 1] : [1];
  const x = panel + (panelWidth - dial) / 2;
  [0, 1].forEach((i) => {
    const y = top + i * (dial + 2);
    fill("outline", x, y, dial, dial, round);
    fill("lit", x + 1, y + 1, dial - 2, dial - 2, round.slice(1));
    // The mark goes from the middle to the edge, up on one and right on the other.
    const center = (dial - 1) / 2;
    if (i === 0) fill("shine", x + center, y + 1, 1, center);
    else fill("shine", x + center, y + center, center, 1);
  });
  const speaker = top + 2 * (dial + 2) + 1;
  const end = top + screen.height - button - 2;
  for (let y = speaker; y < end; y += 2) {
    fill("outline", panel, y, panelWidth, 1);
  }

  return cells;
}

/** As few boxes as possible: each one grows right, then down. */
function toPaths(cells) {
  const paths = {};
  cells.forEach((row, y) =>
    row.forEach((color, x) => {
      if (!color) return;
      let w = 1;
      while (row[x + w] === color) w++;
      const matches = (r) =>
        r?.slice(x, x + w).every((c) => c === color) ?? false;
      let h = 1;
      while (matches(cells[y + h])) h++;
      for (let i = 0; i < h; i++) cells[y + i].fill("", x, x + w);
      (paths[color] ??= []).push(`M${x} ${y}h${w}v${h}h-${w}z`);
    }),
  );
  return Object.entries(paths).map(
    ([color, d]) => `<path fill="${color}" d="${d.join("")}"/>`,
  );
}

function save(file, cells) {
  const [width, height] = [cells[0].length, cells.length];
  writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 10}" height="${height * 10}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${toPaths(cells).join("")}</svg>\n`,
  );
  console.log(file, width, "by", height);
}

for (const drawing of drawings) save(drawing.file, drawTv(drawing));
