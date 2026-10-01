export const COLOUR_NAMES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink', 'brown', 'black', 'white', 'grey'] as const;
export type ColourName = typeof COLOUR_NAMES[number];

export function classifyPixel(red: number, green: number, blue: number): ColourName {
  const r = red / 255, g = green / 255, b = blue / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  const saturation = max === 0 ? 0 : delta / max;
  if (max < 0.12) return 'black';
  if (saturation < 0.18) return max > 0.88 ? 'white' : 'grey';
  let hue = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  hue = ((hue * 60) + 360) % 360;
  if (hue < 15 || hue >= 345) return 'red';
  if (hue < 45) return max < 0.65 ? 'brown' : 'orange';
  if (hue < 70) return 'yellow';
  if (hue < 165) return 'green';
  if (hue < 190) return 'cyan';
  if (hue < 255) return 'blue';
  if (hue < 290) return 'purple';
  return 'pink';
}
