// Draws the pixel art waves and stars of the page background, assets/waves*.svg, and
// the film around the logos, assets/film-strip.svg. Run from the frontend folder:
//   node scripts/generate-waves.mjs
//
// The waves are made of whole square cells on one grid, in flat colors. The background
// comes in two pictures, each for desktop and phones. The first has a wave behind the
// photos, with the same curve as the ribbon, and one below the logos that is mirrored
// and has its colors in reverse, with violet on top. The second has the wave below the
// calendar. Keep each wave under 40% of a screen high, with at most 15 stars around it,
// and at least half of the background empty. Between the photos and the second wave,
// keep it to 5 stars, clear of the text and logos.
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

// `rows` is the height of a picture, in cells. If it changes for the first one, so does
// the height of .below in scrapbook.module.css. `waves` is how far down each wave is
// moved from the ribbon. Stars are placed by their centers, in cells from the top left
// of the page, and alternate between pink and violet in this order.
const drawings = [
  {
    ribbon: paths.desktop,
    cell: 10,
    columns: 360, // Extra columns on both sides are for ultrawide screens.
    width: 1440,
    firstColumn: 108,
    // Where each shade starts, and the band ends, from the ribbon's center.
    starts: [228, 264, 300, 336, 373, 411],
    end: 449,
    pictures: [
      {
        file: "assets/waves.svg",
        rows: 190,
        waves: [0, 1140],
        plusSigns: [
          [5, 30],
          [137, 27],
          [14, 184],
          [-30, 31],
          [172, 186],
          // Around the mission statement and the logos.
          [119, 99],
          [13, 139],
          [55, 142],
        ],
        squares: [
          [13, 27],
          [176, 17],
          [142, 31],
          [-25, 187],
          [131, 185],
          // Around the mission statement and the logos.
          [139, 90],
          [28, 98],
        ],
      },
      {
        file: "assets/waves-events.svg",
        rows: 118,
        waves: [280],
        plusSigns: [
          [9, 18],
          [133, 27],
          [92, 54],
          [-28, 40],
          [17, 97],
          [83, 106],
          [128, 100],
          [173, 95],
        ],
        squares: [
          [13, 43],
          [52, 53],
          [137, 8],
          [168, 45],
          [104, 98],
          [62, 96],
          [44, 110],
          [-33, 103],
        ],
      },
    ],
  },
  {
    ribbon: paths.phone,
    cell: 6.5,
    columns: 60,
    width: 390,
    firstColumn: 0,
    starts: [249, 275, 301, 327, 353, 380],
    end: 407,
    pictures: [
      {
        file: "assets/waves-phone.svg",
        rows: 229,
        waves: [0, 900.5],
        plusSigns: [
          [33, 4],
          // Around the mission statement and the logos.
          [9, 105],
          [12, 179],
          [54, 181],
          // Beside the events heading.
          [5, 226],
        ],
        squares: [
          [57, 44],
          [4, 2],
          [56, 3],
          // Around the mission statement and the logos.
          [50, 104],
          [27, 184],
          // Beside the events heading.
          [54, 225],
        ],
      },
      {
        file: "assets/waves-events-phone.svg",
        rows: 122,
        waves: [0],
        plusSigns: [
          [47, 44],
          [47, 89],
          [14, 98],
          [38, 110],
        ],
        squares: [
          [14, 42],
          [27, 90],
          [55, 102],
          [7, 111],
        ],
      },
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

for (const { pictures, ...drawing } of drawings) {
  const { ribbon, cell, columns, width, firstColumn } = drawing;
  const height = heightAlong(ribbon);
  for (const { file, rows, waves, plusSigns, squares } of pictures) {
    const shapes = [
      ...drawStars({ firstColumn, plusSigns, squares }),
      ...waves.flatMap((down, i) => {
        const flip = i % 2 === 1;
        return drawWave(
          (x) => height(flip ? width - x : x) + down,
          drawing,
          flip,
        );
      }),
    ];

    writeFileSync(
      file,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * cell}" height="${rows * cell}" viewBox="0 0 ${columns} ${rows}" shape-rendering="crispEdges">${shapes.join("")}</svg>\n`,
    );
  }
}

// The film around the logos: a straight strip of five frames, 1130 by 170. Its shadow
// is in logo-grid.module.css. If a size changes here, change it there too.
function drawFilm() {
  const width = 1130;
  const height = 170;
  const frames = 5;
  const strip = 17; // How thick the black is above and below the frames.
  const line = 6; // Between two frames, and at both ends.
  const hole = { width: 10, height: 7 };

  const box = (x, y, w, h, corner) => {
    const turn = (right, down) =>
      `a${corner} ${corner} 0 0 1 ${right * corner} ${down * corner}`;
    const [across, along] = [w - 2 * corner, h - 2 * corner];
    return `M${+(x + corner).toFixed(2)} ${y}h${+across.toFixed(2)}${turn(1, 1)}v${along}${turn(-1, 1)}h${-across.toFixed(2)}${turn(-1, -1)}v${-along}${turn(1, -1)}z`;
  };

  const every = (width - line) / frames; // From one frame to the next.
  const pictures = Array.from({ length: frames }, (_, i) =>
    box(line + i * every, strip, every - line, height - 2 * strip, 6),
  );
  const holes = Array.from({ length: frames * 8 }, (_, i) => {
    const x = line / 2 + ((i + 0.5) * every) / 8 - hole.width / 2;
    const y = (strip - hole.height) / 2;
    return [y, height - y - hole.height].map((down) =>
      box(x, down, hole.width, hole.height, 2),
    );
  });

  // The holes are the page color, a little in shadow. Thin lighter lines along the
  // edges make the film look like it has some thickness.
  return `<path fill="#352d30" d="M0 0h${width}v${height}h-${width}z"/><path fill="#ecdcd5" d="${holes.flat().join("")}"/><path fill="#5f5256" d="M0 0h${width}v1h-${width}zM0 ${height - 1.5}h${width}v1.5h-${width}z"/><path fill="${theme("surface")}" d="${pictures.join("")}"/>`;
}

writeFileSync(
  "assets/film-strip.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="1130" height="170" viewBox="0 0 1130 170">${drawFilm()}</svg>\n`,
);
