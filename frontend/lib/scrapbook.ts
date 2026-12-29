import type { StaticImageData } from "next/image";
// Smaller copy of chrimmuh.JPEG. Next.js cannot import uppercase extensions.
import sasemas from "@/assets/chrimmuh-web.jpg";
import groupPhoto from "@/assets/nc-exec1.jpg";
import sasegiving from "@/assets/sasegiving.webp";
// saseterns26.jpg without the white border of the print it was taken from.
import saseterns from "@/assets/saseterns26-cropped.jpg";
// Smaller copy of triv-night.JPG, which is 25 MB.
import triviaNight from "@/assets/triv-night-web.jpg";

/** Left, top and width as a percentage of the spread; tilt in degrees. */
type Spot = { left: number; top: number; width: number; tilt: number };

export type Polaroid = {
  /** Cropped to 3:2. */
  src: StaticImageData;
  /** Describes the picture for screen readers. */
  alt: string;
  /** Notes in the white strip: date on the left, caption on the right. */
  date: string;
  caption: string;
  desktop: Spot;
  phone: Spot;
};

/** The big one in the middle. It sits on top, so nobody is covered. */
export const mainPolaroid: Polaroid = {
  src: groupPhoto,
  alt: "OU SASE members posing together on a waterfront deck at sunset, with a Ferris wheel and city skyline behind them",
  date: "Oct. 2026",
  caption: "SASE in Seattle!",
  desktop: { left: 28.1, top: 22.9, width: 43.7, tilt: -1.5 },
  phone: { left: 11.5, top: 32.6, width: 77.1, tilt: -1.5 },
};

/** Tucked under the main one, clockwise from the top left. */
export const polaroids: Polaroid[] = [
  {
    src: sasegiving,
    alt: "SASE members lined up in a park on a cloudy day, holding their fingertips together",
    date: "Nov. 2026",
    caption: "sasegiving",
    desktop: { left: 6.9, top: 21.8, width: 21, tilt: -4 },
    phone: { left: 4.5, top: 13.7, width: 43, tilt: -3 },
  },
  {
    src: sasemas,
    alt: "Thirteen SASE members packed together in a living room, smiling and making peace signs",
    date: "Dec. 2026",
    caption: "sasemas",
    desktop: { left: 71.8, top: 22.6, width: 21, tilt: 3 },
    phone: { left: 51, top: 13.6, width: 45, tilt: 3 },
  },
  {
    src: saseterns,
    alt: "Ten SASE members smiling around a white cake in front of a whiteboard",
    date: "Sept. 2026",
    caption: "saseterns '26-'27",
    desktop: { left: 70.4, top: 52, width: 21.5, tilt: -5 },
    phone: { left: 50, top: 59.8, width: 46, tilt: -5 },
  },
  {
    src: triviaNight,
    alt: "A room full of SASE members holding their fingertips together, with a screen behind them that says SASE Trivia Night",
    date: "Sept. 2026",
    caption: "trivia night",
    desktop: { left: 7.6, top: 51.6, width: 21, tilt: 4 },
    phone: { left: 3.5, top: 61.2, width: 45, tilt: 4 },
  },
];
