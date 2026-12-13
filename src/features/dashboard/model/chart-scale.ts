export interface Scale {
  max: number;
  ticks: number[];
}

/** Round axis for counts: whole-number steps (1, 2, 5, 10, ...) with `tickCount` intervals. */
export function niceScale(maxValue: number, tickCount = 4): Scale {
  const rough = maxValue > 0 ? maxValue / tickCount : 1;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / magnitude;
  const factor = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  const step = Math.max(1, factor * magnitude);
  return {
    max: step * tickCount,
    ticks: Array.from({ length: tickCount + 1 }, (_, index) => index * step),
  };
}

const VIEW = 100;

/**
 * SVG path (viewBox 0..100 on both axes) for one series. Points sit at the centre of equal-width
 * columns so HTML axis labels in a matching grid line up with them.
 */
export function seriesPath(values: readonly number[], max: number): { line: string; area: string } {
  const count = values.length;
  if (count === 0 || max <= 0) return { line: '', area: '' };
  const points = values.map((value, index) => ({
    x: ((index + 0.5) / count) * VIEW,
    y: VIEW - (Math.min(value, max) / max) * VIEW,
  }));
  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return { line: '', area: '' };
  const area = `${line} L${last.x.toFixed(2)} ${VIEW} L${first.x.toFixed(2)} ${VIEW} Z`;
  return { line, area };
}

/** "Jan 2026" -> "Jan"; other labels are kept as they are. */
export function shortLabel(label: string): string {
  const match = /^([A-Za-z]+) \d{4}$/.exec(label);
  return match?.[1] ?? label;
}
