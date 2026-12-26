import regular from "./node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2?inline";
import italic from "./node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2?inline";
import sans from "./node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?inline";
// Binary FontFace keeps the public typography local under the existing CSP.
for (const [family, source, weight, style] of [
  ["Manrope", sans, "200 800", "normal"],
  ["Cormorant", regular, "500", "normal"],
  ["Cormorant", italic, "500", "italic"],
]) {
  const bytes = Uint8Array.from(atob(source.split(",")[1]), (c) =>
    c.charCodeAt(0),
  );
  document.fonts.add(new FontFace(family, bytes, { weight, style }));
}
