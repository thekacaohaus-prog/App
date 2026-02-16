// Warm, bakery-inspired palette for The Kacao Haus.
// Light mode is what you will mainly see on Android.
const palette = {
  cocoa: '#5c3621', // primary deep chocolate
  cocoaSoft: '#8b5a3a',
  cream: '#f7f2ea',
  creamSoft: '#fdf8f1',
  accentBeige: '#f3dfc8',
  accentPink: '#f2cbc6',
  sage: '#3f7c5a', // success (completed)
  amber: '#c28a32', // warning (pending)
  danger: '#c0392b',
  textDark: '#3a2517',
  textMuted: '#7c6452',
  borderSoft: 'rgba(0,0,0,0.06)',
};

const tintColorLight = palette.cocoa;
const tintColorDark = '#fff';

export default {
  light: {
    text: palette.textDark,
    background: palette.cream,
    card: palette.creamSoft,
    tint: tintColorLight,
    tabIconDefault: '#b9a89a',
    tabIconSelected: tintColorLight,
    border: palette.borderSoft,
    success: palette.sage,
    warning: palette.amber,
    danger: palette.danger,
    muted: palette.textMuted,
  },
  dark: {
    text: '#fff',
    background: '#000',
    card: '#151515',
    tint: tintColorDark,
    tabIconDefault: '#999',
    tabIconSelected: tintColorDark,
    border: 'rgba(255,255,255,0.16)',
    success: '#7fd1a1',
    warning: '#ffd27a',
    danger: '#ff8a80',
    muted: '#cccccc',
  },
};
