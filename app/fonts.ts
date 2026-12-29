import { preload } from "react-dom";
import "./fonts.css";

// The font files are in public/fonts, their CSS in fonts.css. The classes set the --font-* variables.
// The font variables sit on <html>: the gallery tokens live on :root and read them from there.
// Jost for wall text and controls; Cormorant Garamond for titles and placards.
export const jost = {
  variable: "ff-jost",
  preload: ["/fonts/jost-latin.235d8f89.woff2"],
};

export const cormorant = {
  variable: "ff-cormorant",
  preload: [
    "/fonts/cormorant-garamond-italic-latin.e6d6d1d7.woff2",
    "/fonts/cormorant-garamond-latin.5d618c46.woff2",
  ],
};

/** Asks for the main files before the CSS is read. Call it in the layout with the fonts the page uses. */
export function preloadFonts(...fonts: { readonly preload: readonly string[] }[]) {
  for (const href of fonts.flatMap((font) => font.preload)) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
