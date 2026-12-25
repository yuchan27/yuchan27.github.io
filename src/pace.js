/** Watches the frame rate and steps the resolution down on devices that cannot keep up. */
export function createPace(renderer, resize) {
  let frames = 0, total = 0, factor = 1;
  return {
    ratio: limit => Math.max(.6, Math.min(devicePixelRatio || 1, limit) * factor),
    tick(seconds) {
      if (seconds > .055) seconds = .055; // a pause is not a slow frame
      total += seconds;
      if (++frames < 50) return;
      const average = total / frames;
      frames = total = 0;
      if (average > 1 / 34 && factor > .45) { factor *= .72; resize(); }
    },
  };
}
