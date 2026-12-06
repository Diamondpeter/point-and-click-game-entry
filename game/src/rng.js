// A tiny deterministic random-number generator (mulberry32) for the Clockmaker's Study.
// Every painted speckle, raindrop and floorboard grain comes from a seeded stream, so the
// same scene always paints the same pixels: screenshots are byte-identical run after run.

/** Make a seeded generator: each call returns a float in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh generator for one painted frame; the seed never changes between runs. */
export function frameRandom() {
  return mulberry32(0xC10C4B);
}
