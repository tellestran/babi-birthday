// Self-hosted fonts (from @fontsource): the build never needs to reach Google Fonts.
import localFont from "next/font/local";

export const Courier_Prime = localFont({
  src: [
    { path: "./fonts/courier-prime-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/courier-prime-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
});
export const Playwrite_VN = localFont({ src: "./fonts/playwrite-vn-latin-400-normal.woff2", weight: "400", display: "swap" });
export const DM_Sans = localFont({
  src: [
    { path: "./fonts/dm-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/dm-sans-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/dm-sans-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
});
export const Cormorant_Garamond = localFont({ src: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", display: "swap" });
export const Inter_Tight = localFont({
  src: [
    { path: "./fonts/inter-tight-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/inter-tight-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
});
export const Caveat = localFont({ src: "./fonts/caveat-latin-500-normal.woff2", weight: "500", display: "swap" });
export const Dancing_Script = localFont({ src: "./fonts/dancing-script-latin-600-normal.woff2", weight: "600", display: "swap" });
