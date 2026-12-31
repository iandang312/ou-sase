type PixelIcon = {
  /** Width and height, in cells. */
  size: [number, number];
  /** The path of an SVG where every cell is one unit. */
  icon: string;
};

export const linkedinIcon: PixelIcon = {
  size: [15, 15],
  icon: "M1 0h13v1h1v13h-1v1h-13v-1h-1v-13h1zM2 3v2h2v-2zM2 6v7h2v-7zM6 6v7h2v-5h3v5h2v-6h-1v-1h-3v1h-1v-1z",
};

/** A page of text with a cut corner. */
export const resumeIcon: PixelIcon = {
  size: [13, 15],
  icon: "M1 0h8v1h1v1h1v1h1v1h1v10h-1v1h-11v-1h-1v-13h1zM3 5v1h7v-1zM3 8v1h7v-1zM3 11v1h5v-1z",
};
