// Draws the pixel art left side of the calendar paper, assets/paper-edge*.svg. Run from
// the frontend folder:
//   node scripts/generate-paper-edge.mjs
//
// The pixels get smaller to the right, until they turn into smooth paper. Sizes are in
// the smallest pixels, and `line` of them fit between two ruled lines. If a size changes
// here, change it in events-calendar.module.css too.
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("app/globals.css", "utf8");
const background = css.match(/--color-background: (#[0-9a-f]{6})/)[1];

const drawings = [
  {
    file: "assets/paper-edge.svg",
    line: 10,
    lines: 28.5, // The height of the paper.
    firstLine: 4.5,
    above: 1, // Moves the pixels up, so that the ruled lines fall between them.
    zones: [0, 8, 20, 36], // Where the big, medium and small pixels start, and the end.
    hole: { size: 5, left: 4, tops: [43, 137, 233] },
  },
  {
    file: "assets/paper-edge-phone.svg",
    line: 12,
    lines: 25,
    firstLine: 4,
    above: 0,
    zones: [0, 4, 20, 48],
    hole: { size: 4, left: 4, tops: [46, 146, 246] },
  },
];

/** The same number from 0 to 1 every time for the same place. */
function random(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 2 ** 32;
}

/** A 4 by 4 pattern of thresholds, for fading from one color to another in pixels. */
const pattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const threshold = (column, row) =>
  (pattern[(row % 4) * 4 + (column % 4)] + 0.5) / 16;

function drawEdge({ line, lines, firstLine, above, zones, hole }) {
  const height = line * lines;
  const end = zones[3];
  const paths = {};
  const fill = (color, x, y, width, rows = width) => {
    const top = Math.max(0, y);
    const tall = Math.min(height, y + rows) - top;
    (paths[color] ??= []).push(`M${x} ${top}h${width}v${tall}h-${width}z`);
  };

  // Some big pixels are missing at the edge, but never beside a hole.
  const isMissing = (row) => {
    const top = row * 4 - above;
    const isByHole = hole.tops.some(
      (y) => top < y + hole.size * 2 + 4 && top + 4 > y - 4,
    );
    return !isByHole && random(7, row) > 0.59;
  };

  [4, 2, 1].forEach((size, zone) => {
    for (let row = 0; row * size - above < height; row++) {
      for (let x = zones[zone]; x < zones[zone + 1]; x += size) {
        if (x === 0 && isMissing(row)) continue;
        const pink = 1.05 * (1 - x / end) ** 1.15 - threshold(x / size, row);
        let color;
        if (zone === 0) {
          const isDeep = random(x / size, row + 500) < 0.25;
          color = pink > 0 ? (isDeep ? "#ffb3c3" : "#ffc6d3") : "#ffd9e0";
        } else if (pink > 0) {
          color = zone === 2 ? "#ffe9ed" : pink > 0.35 ? "#ffd3dc" : "#ffe3e8";
        }
        if (color) fill(color, x, row * size - above, size);
      }
    }
  });

  // The ruled lines, which break up where the smooth ones take over.
  for (let y = firstLine * line; y < height; y += line) {
    const start = isMissing(Math.floor((y - 1 + above) / 4)) ? 4 : 0;
    fill("#ddd1f7", start, y - 2, zones[2] - start, 2);
    for (let x = zones[2]; x < end; x++) {
      const left = (end - x) / (end - zones[2]);
      if (1.3 * left > threshold(x, 1)) fill("#ddd5f8", x, y - 1, 1);
    }
  }

  // Round holes with a pink rim, in medium pixels.
  const middle = (hole.size - 1) / 2;
  const isInside = (column, row) =>
    Math.hypot(column - middle, row - middle) <= hole.size / 2 - 0.1;
  for (const top of hole.tops) {
    for (let row = -1; row <= hole.size; row++) {
      for (let column = -1; column <= hole.size; column++) {
        const isRim =
          isInside(column - 1, row) ||
          isInside(column + 1, row) ||
          isInside(column, row - 1) ||
          isInside(column, row + 1);
        let color;
        if (isInside(column, row)) {
          color = isInside(column, row - 1) ? background : "#e6cfc8";
        } else if (isRim) {
          color = row < middle ? "#e58ba0" : "#f3a9b9";
        }
        if (color) fill(color, hole.left + column * 2, top + row * 2, 2);
      }
    }
  }

  return Object.entries(paths).map(
    ([color, d]) => `<path fill="${color}" d="${d.join("")}"/>`,
  );
}

for (const drawing of drawings) {
  const width = drawing.zones[3];
  const height = drawing.line * drawing.lines;
  writeFileSync(
    drawing.file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" shape-rendering="crispEdges">${drawEdge(drawing).join("")}</svg>\n`,
  );
}
