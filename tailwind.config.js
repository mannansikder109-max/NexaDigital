/**
 * Tailwind config — design tokens are consumed from ./tokens.json
 * (project root). Edit tokens.json, not values here.
 */
const tokens = require('./tokens.json');

const fontSizeFromScale = Object.fromEntries(
  Object.entries(tokens.typeScale).map(([name, t]) => [
    name,
    [
      t.size,
      { lineHeight: t.lh, fontWeight: String(t.wt), letterSpacing: t.ls },
    ],
  ])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './app.js', './src/**/*.{html,js}'],
  theme: {
    extend: {
      colors: {
        ...tokens.colors,
        action: tokens.colors.action,
        accent: tokens.themes.default.accent,
      },
      fontFamily: {
        sans: [tokens.fontStack.en.replaceAll('"', '').split(',').map((s) => s.trim()).join(', ')],
        en: [tokens.fontStack.en.replaceAll('"', '').split(',').map((s) => s.trim()).join(', ')],
        ar: [tokens.fontStack.ar.replaceAll('"', '').split(',').map((s) => s.trim()).join(', ')],
      },
      fontSize: fontSizeFromScale,
      borderRadius: { ...tokens.radii },
      boxShadow: { ...tokens.shadows },
      screens: { ...tokens.breakpoints },
      zIndex: {
        base: String(tokens.zIndices.base),
        docked: String(tokens.zIndices.docked),
        modal: String(tokens.zIndices.modal),
      },
      transitionTimingFunction: {
        fast: tokens.motion.fast,
        normal: tokens.motion.normal,
        slow: tokens.motion.slow,
      },
    },
  },
  plugins: [],
};
