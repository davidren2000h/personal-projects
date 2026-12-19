// ── Collision Detection ─────────────────────────────────────

/**
 * Circle vs axis-aligned rectangle collision.
 * @param {{ x: number, y: number, radius: number }} circle
 * @param {{ x: number, y: number, w: number, h: number }} rect
 * @returns {'none' | 'top' | 'bottom' | 'left' | 'right'}
 */
export function circleRect(circle, rect) {
  // Closest point on the rectangle to the circle centre
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));

  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq > circle.radius * circle.radius) return 'none';

  // Determine dominant collision side
  const overlapX = circle.radius - Math.abs(dx);
  const overlapY = circle.radius - Math.abs(dy);

  if (overlapX < overlapY) {
    return dx > 0 ? 'left' : 'right'; // ball is to the left/right of the brick
  } else {
    return dy > 0 ? 'top' : 'bottom'; // ball is above/below the brick
  }
}
