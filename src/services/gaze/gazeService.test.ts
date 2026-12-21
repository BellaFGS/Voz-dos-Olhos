import { describe, expect, it } from 'vitest';
import { fitCalibration, GazeSmoother, projectGaze } from './gazeService';

describe('GazeSmoother', () => {
  it('reduces an isolated coordinate spike', () => {
    const smoother = new GazeSmoother();
    for (let index = 0; index < 5; index++) smoother.filter({ x: 0.5, y: 0.5 });
    const result = smoother.filter({ x: 0.95, y: 0.05 });
    expect(result.x).toBeCloseTo(0.5, 2);
    expect(result.y).toBeCloseTo(0.5, 2);
  });

  it('responds to a sustained intentional movement', () => {
    const smoother = new GazeSmoother();
    for (let index = 0; index < 5; index++) smoother.filter({ x: 0.2, y: 0.2 });
    let result = { x: 0.2, y: 0.2 };
    for (let index = 0; index < 8; index++) result = smoother.filter({ x: 0.8, y: 0.8 });
    expect(result.x).toBeGreaterThan(0.65);
    expect(result.y).toBeGreaterThan(0.65);
  });
});

describe('gaze calibration', () => {
  it('fits and projects a nine-point identity calibration', () => {
    const values = [0.1, 0.5, 0.9];
    const samples = values.flatMap((x) => values.map((y) => ({ eye: { x, y }, target: { x, y } })));
    const calibration = fitCalibration(samples);
    const projected = projectGaze({ x: 0.35, y: 0.72 }, calibration);
    expect(projected.x).toBeCloseTo(0.35, 4);
    expect(projected.y).toBeCloseTo(0.72, 4);
  });
});
