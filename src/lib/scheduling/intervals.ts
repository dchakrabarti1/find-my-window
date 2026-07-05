export type Interval = {
  start: number;
  end: number;
};

/**
 * Merge overlapping or touching intervals into the smallest set of
 * non-overlapping intervals. Input is not mutated.
 */
export function mergeIntervals(intervals: Interval[]): Interval[] {
  if (intervals.length <= 1) {
    return intervals.map((interval) => ({ ...interval }));
  }

  const sorted = [...intervals].sort((left, right) => left.start - right.start);
  const merged: Interval[] = [{ ...sorted[0] }];

  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index];
    const last = merged[merged.length - 1];

    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}

/**
 * Clip an interval to the [windowStart, windowEnd] range. Returns null when
 * the interval falls entirely outside the window or has no positive length
 * inside it.
 */
export function clipInterval(
  interval: Interval,
  windowStart: number,
  windowEnd: number,
): Interval | null {
  const start = Math.max(interval.start, windowStart);
  const end = Math.min(interval.end, windowEnd);
  return start < end ? { start, end } : null;
}

/**
 * Total covered length (in milliseconds) of a set of intervals, after merging
 * to remove double-counting of overlaps.
 */
export function coveredLength(intervals: Interval[]): number {
  return mergeIntervals(intervals).reduce(
    (total, interval) => total + (interval.end - interval.start),
    0,
  );
}
