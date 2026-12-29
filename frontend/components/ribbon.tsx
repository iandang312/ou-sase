import paths from "@/lib/ribbon-paths.json";
import styles from "./ribbon.module.css";

const name = "Society of Asian Scientists and Engineers";
const place = "at the University of Oklahoma";

// Letters of the name that lean a little, by position, in degrees. Pick ones with
// room, such as the end of a word, or they bump into their neighbors.
const leaning: Record<number, number> = { 9: 7, 40: -9 };

// The place ribbon curves the opposite way and passes behind the name ribbon. All
// paths run past the edges of their view box, so the ribbons still reach the sides
// of the screen when the screen is wider than the photos. `center` is how far along
// the path the middle of the text goes: the middle of the screen for the name, and
// the stretch that shows below the name ribbon for the place.
const layouts = {
  desktop: {
    viewBox: "0 0 1440 900",
    place: { path: paths.desktopUnder, width: 54, fontSize: 38, center: 1545 },
    name: { path: paths.desktop, width: 80, fontSize: 72, center: 1829 },
  },
  phone: {
    viewBox: "0 0 390 790",
    place: { path: paths.phoneUnder, width: 20, fontSize: 13.5, center: 527 },
    name: { path: paths.phone, width: 29, fontSize: 22, center: 622 },
  },
};

type Strip = (typeof layouts)["desktop"]["name"];

/** Two flat off-white ribbons that wave across the screen, one behind the other. */
export function Ribbon() {
  return (
    <>
      <h1 className="sr-only">{name}</h1>
      <h2 className="sr-only">{place}</h2>
      <Layout layout="phone" />
      <Layout layout="desktop" />
    </>
  );
}

function Layout({ layout }: { layout: keyof typeof layouts }) {
  const { viewBox, ...ribbons } = layouts[layout];

  return (
    <svg
      aria-hidden
      viewBox={viewBox}
      className={`${styles.ribbon} ${styles[layout]}`}
    >
      <RibbonStrip
        {...ribbons.place}
        id={`ribbon-${layout}-place`}
        text={place}
      />
      <RibbonStrip
        {...ribbons.name}
        id={`ribbon-${layout}-name`}
        text={name}
        leaning={leaning}
      />
    </svg>
  );
}

function RibbonStrip({
  id,
  text,
  path,
  width,
  fontSize,
  center,
  leaning = {},
}: Strip & {
  id: string;
  text: string;
  leaning?: Record<number, number>;
}) {
  return (
    <>
      {/* A tight shadow for the edge and a wide, soft one, sized to the ribbon. The
          filter area covers the whole path, however wide the screen is. */}
      <filter
        id={`${id}-shadow`}
        filterUnits="userSpaceOnUse"
        x="-1100"
        y="-100"
        width="3700"
        height="600"
        colorInterpolationFilters="sRGB"
      >
        <feDropShadow
          dx="0"
          dy={width * 0.015}
          stdDeviation={width * 0.015}
          floodColor="var(--color-foreground)"
          floodOpacity="0.08"
        />
        <feDropShadow
          dx="0"
          dy={width * 0.09}
          stdDeviation={width * 0.1}
          floodColor="var(--color-foreground)"
          floodOpacity="0.06"
        />
      </filter>
      <path
        id={id}
        d={path}
        fill="none"
        stroke="var(--color-surface)"
        strokeWidth={width}
        filter={`url(#${id}-shadow)`}
      />
      <text
        fill="#000"
        fontSize={fontSize}
        fontFamily="var(--font-instrument-serif)"
        fontWeight="400"
        letterSpacing={fontSize * -0.02}
        wordSpacing={fontSize * 0.14}
      >
        <textPath href={`#${id}`} startOffset={center} textAnchor="middle">
          {/* Capitals are about 0.7em tall, so this centers them. */}
          <tspan dy="0.35em">
            {[...text.toUpperCase()].map((letter, i) => (
              <tspan key={i} rotate={leaning[i]}>
                {letter}
              </tspan>
            ))}
          </tspan>
        </textPath>
      </text>
    </>
  );
}
