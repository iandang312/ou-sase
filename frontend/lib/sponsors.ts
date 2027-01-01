import boeing from "@/assets/sponsors/boeing.svg";
import cocaCola from "@/assets/sponsors/coca-cola.svg";
import exxonmobil from "@/assets/sponsors/exxonmobil.svg";
import hobbyLobby from "@/assets/sponsors/hobby-lobby.png";
import lumen from "@/assets/sponsors/lumen.svg";
import redBull from "@/assets/sponsors/red-bull.svg";
import startupOu from "@/assets/sponsors/startup-ou.png";
import texasInstruments from "@/assets/sponsors/texas-instruments.png";
import valero from "@/assets/sponsors/valero.svg";
import type { Logo } from "@/components/logo-grid";

/** Everyone who has sponsored us. The pictures have no background and no empty space
    around them, so that the logos bounce off each other's visible edges. */
export const sponsors: Logo[] = [
  { src: boeing, alt: "Boeing" },
  { src: texasInstruments, alt: "Texas Instruments" },
  { src: valero, alt: "Valero" },
  { src: lumen, alt: "Lumen" },
  { src: exxonmobil, alt: "ExxonMobil" },
  { src: hobbyLobby, alt: "Hobby Lobby" },
  { src: redBull, alt: "Red Bull" },
  { src: cocaCola, alt: "Coca-Cola" },
  { src: startupOu, alt: "StartUp OU" },
];
