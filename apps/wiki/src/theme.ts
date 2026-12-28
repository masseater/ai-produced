import { defineTheme, palettesFromSeed } from "@r_masseater/plover/theme";

/** @hime5 wiki.theme.hue */
const HUE = 275;

/**
 * @hime5 wiki.theme.theme
 * @stability experimental
 */
export const theme = defineTheme({
  colorScheme: "light dark",
  ...palettesFromSeed({ primaryHue: HUE }),
});
