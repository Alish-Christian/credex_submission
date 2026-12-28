import { describe, it, expect } from 'vitest';
import { Resvg } from '@resvg/resvg-js';
import { clearInference, resultAction } from '../shared/results';
import { reportPreviewSvg } from '../server/preview';

describe('results actions', () => {
  it('offers alerts below $50 and Meterline above $1,000', () => {
    expect(resultAction(49.99)).toBe('efficient');
    expect(resultAction(50)).toBe('report');
    expect(resultAction(1000)).toBe('report');
    expect(resultAction(1000.01)).toBe('meterline');
  });
  it('clears only the edited inferred field', () => {
    expect(clearInference(['model','requests'],'requests')).toEqual(['model']);
    expect(clearInference(undefined,'requests')).toBeUndefined();
  });
  it('renders the annual savings in a PNG preview', () => {
    const svg = reportPreviewSvg(1234);
    expect(svg).toContain('$1,234');
    const png = new Resvg(svg).render().asPng();
    expect(png.subarray(1,4).toString()).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
