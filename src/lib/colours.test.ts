import { describe, expect, it } from 'vitest';
import { classifyPixel } from './colours';

describe('pixel colour classes', () => {
  it('identifies saturated primary colours', () => {
    expect(classifyPixel(0, 100, 255)).toBe('blue');
    expect(classifyPixel(255, 0, 0)).toBe('red');
    expect(classifyPixel(0, 180, 0)).toBe('green');
  });
  it('keeps grey, white, and black out of chromatic colour coverage', () => {
    expect(classifyPixel(120, 125, 130)).toBe('grey');
    expect(classifyPixel(250, 250, 250)).toBe('white');
    expect(classifyPixel(10, 12, 16)).toBe('black');
  });
});
