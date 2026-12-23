/**
 * Exact anatomical landmark coordinates measured directly from approved
 * 1536 x 2048 atls-base.webp raster (midline cx = 768).
 * Never modify without re-measuring against an updated raster.
 */
export const ATLS_VIEWBOX = '0 0 1536 2048';

export const ATLS_LANDMARKS = {
  overall: { minX: 308, maxX: 1228, minY: 124, maxY: 1937, cx: 768 },
  cranial: { minX: 618, maxX: 917, minY: 124, maxY: 413, cx: 768 },
  orbits: { leftX: 830, rightX: 706, y: 274 },
  neck: { minX: 664, maxX: 871, minY: 487, maxY: 631, cx: 768 },
  thorax: { minX: 353, maxX: 1182, minY: 668, maxY: 1120, cx: 768 },
  pelvis: { minX: 463, maxX: 1072, minY: 1393, maxY: 1791, cx: 768 },
} as const;
