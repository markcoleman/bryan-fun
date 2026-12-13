// Metres in the Deck 5 atrium. The stairs sit across the aisle from the kiosk.
export const bayWidth = 21.5;
export const galleryHeight = 4.8;
export const stairs = {
  foot: -7.75,
  top: 2.25,
  end: 4.5,
  inner: 3.65,
  outer: 5.75,
  steps: 28,
};
export const galleryEdge = (x) =>
  6.35 - 0.48 * Math.cos((2 * Math.PI * x) / bayWidth);

export function promenadeBounds(stops) {
  const start = stops.find((s) => s.name === "Starbucks").x / 20;
  return {
    start,
    front: start - bayWidth / 2,
    aft: stops.find((s) => s.name === "Bionic Bar").x / 20 + bayWidth / 2,
  };
}

export const inAtrium = (deck, x) =>
  !!deck.promenade &&
  x / 20 >= deck.promenade.front &&
  x / 20 < deck.promenade.aft;

// null is outside the stair and gallery. The same surface drives movement,
// foot shadows and camera height. At ground level only the bottom tread admits entry.
export function gallerySurface(bounds, x, z, upstairs) {
  if (!bounds) return null;
  const u = x - bounds.start;
  const { foot, top, end, inner, outer } = stairs;
  if (u >= foot && u <= end && z >= inner && z <= outer) {
    const rise = galleryHeight * Math.min(1, (u - foot) / (top - foot));
    return upstairs || rise < 0.18 ? rise : null;
  }
  if (!upstairs) return null;
  if (u < foot && u >= foot - 0.5 && z >= inner && z <= outer) return 0;
  if (u >= top && u <= end && z > outer && z <= 9.7) return galleryHeight;
  if (x < bounds.front + 0.3 || x > bounds.aft - 0.3 || z > 9.7) return null;
  if (z < galleryEdge(u) + 0.22) return null;
  // The port-side structural rib rises through the gallery near each bay joint.
  const localX = u - bayWidth * Math.round(u / bayWidth);
  if (Math.hypot(localX - 9.96, z - 7.56) < 0.63) return null;
  return galleryHeight;
}
