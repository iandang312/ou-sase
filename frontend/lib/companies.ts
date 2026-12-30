import amazon from "@/assets/companies/amazon.svg";
import boeing from "@/assets/companies/boeing.svg";
import google from "@/assets/companies/google.svg";
import jpmorganchase from "@/assets/companies/jpmorganchase.svg";
import northropGrumman from "@/assets/companies/northrop-grumman.svg";
import phillips66 from "@/assets/companies/phillips-66.svg";
import rtx from "@/assets/companies/rtx.svg";
import salesforce from "@/assets/companies/salesforce.svg";
import spacex from "@/assets/companies/spacex.svg";
import valero from "@/assets/companies/valero.svg";
import type { Logo } from "@/components/logo-grid";

/** Where members have been placed, in the order they appear. Keep at least 8. The
    pictures are all 320 by 180 with no background, so the logos look equally big. */
export const companies: Logo[] = [
  { src: amazon, alt: "Amazon" },
  { src: google, alt: "Google" },
  { src: spacex, alt: "SpaceX" },
  { src: northropGrumman, alt: "Northrop Grumman" },
  { src: salesforce, alt: "Salesforce" },
  { src: phillips66, alt: "Phillips 66" },
  { src: jpmorganchase, alt: "JPMorganChase" },
  { src: boeing, alt: "Boeing" },
  { src: valero, alt: "Valero" },
  { src: rtx, alt: "RTX" },
];
