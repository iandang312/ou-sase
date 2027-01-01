export type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Which way it is going: 1 is right or down, and -1 is left or up. */
  right: 1 | -1;
  down: 1 | -1;
};

/** Moves every box diagonally by one `step`, like the DVD screensaver. Boxes that touch
    a wall or each other turn around, and never speed up or slow down. */
export function bounce(
  boxes: Box[],
  room: { width: number; height: number },
  step: { x: number; y: number },
) {
  for (const box of boxes) {
    box.x += box.right * step.x;
    box.y += box.down * step.y;
  }

  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1)) {
      const overlapX =
        Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY =
        Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (overlapX <= 0 || overlapY <= 0) continue;

      // The side they touch on is where they overlap the least. Both turn away from
      // each other there, and move apart until they only just touch.
      if (overlapX < overlapY) {
        const way = a.x + a.width / 2 < b.x + b.width / 2 ? 1 : -1;
        b.right = way;
        a.right = way === 1 ? -1 : 1;
        a.x -= (way * overlapX) / 2;
        b.x += (way * overlapX) / 2;
      } else {
        const way = a.y + a.height / 2 < b.y + b.height / 2 ? 1 : -1;
        b.down = way;
        a.down = way === 1 ? -1 : 1;
        a.y -= (way * overlapY) / 2;
        b.y += (way * overlapY) / 2;
      }
    }
  });

  // Walls come last, so nothing ends up outside.
  for (const box of boxes) {
    const maxX = room.width - box.width;
    const maxY = room.height - box.height;
    if (box.x >= maxX) [box.x, box.right] = [maxX, -1];
    if (box.x <= 0) [box.x, box.right] = [0, 1];
    if (box.y >= maxY) [box.y, box.down] = [maxY, -1];
    if (box.y <= 0) [box.y, box.down] = [0, 1];
  }
}
