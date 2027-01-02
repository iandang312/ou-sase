import { expect, it } from "vitest";

import { bounce, type Box } from "@/lib/bounce";

const room = { width: 100, height: 75 };
const box = (x: number, y: number, right: 1 | -1, down: 1 | -1): Box => ({
  x,
  y,
  width: 20,
  height: 10,
  right,
  down,
});

it("turns around at the walls", () => {
  const boxes = [box(79.5, 64.5, 1, 1)];
  bounce(boxes, room, { x: 1, y: 1 });
  expect(boxes[0]).toMatchObject({ x: 80, y: 65, right: -1, down: -1 });
});

it("turns two boxes around when they meet, only on the side where they touch", () => {
  const boxes = [box(10, 30, 1, 1), box(31, 30, -1, 1)];
  bounce(boxes, room, { x: 1, y: 1 });
  expect(boxes[0]).toMatchObject({ x: 10.5, right: -1, down: 1 });
  expect(boxes[1]).toMatchObject({ x: 30.5, right: 1, down: 1 });
});

it("keeps nine boxes moving, inside and apart for ten minutes", () => {
  const boxes = Array.from({ length: 9 }, (_, i) =>
    box(
      5 + (i % 3) * 32,
      5 + Math.floor(i / 3) * 24,
      i % 2 ? 1 : -1,
      i % 4 < 2 ? 1 : -1,
    ),
  );
  let overlap = 0;
  let outside = 0;
  const areas = boxes.map(() => new Set<number>());
  for (let frame = 0; frame < 36_000; frame++) {
    bounce(boxes, room, { x: 0.24, y: 0.14 });
    boxes.forEach((a, i) => {
      if (a.x < 0 || a.y < 0 || a.x > 80 || a.y > 65) outside++;
      areas[i].add(Math.floor(a.x / 27) + 3 * Math.floor(a.y / 22));
      for (const b of boxes.slice(i + 1)) {
        overlap = Math.max(
          overlap,
          Math.min(20 - Math.abs(a.x - b.x), 10 - Math.abs(a.y - b.y)),
        );
      }
    });
  }
  expect(outside).toBe(0);
  expect(overlap).toBeLessThan(0.5);
  // Nobody gets stuck: every box has been everywhere.
  expect(areas.map((visited) => visited.size)).toEqual(Array(9).fill(9));
});
