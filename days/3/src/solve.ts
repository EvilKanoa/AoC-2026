import { GridCell, SparseGrid, type Solver } from "shared";

// \--- Day 3: Foggy Forest ---
// ----------------------------
//
// The train comes to a stop in a large, misty forest. The Elves are here for _petrichor_, and they need the highest quality petrichor possible. The best petrichor comes from natural forests, but the Elves are having trouble remembering whether this part of the forest is [natural](https://en.wikipedia.org/wiki/Old-growth_forest) or [artificial](https://en.wikipedia.org/wiki/Tree_plantation).
//
// The local [afforestation](https://en.wikipedia.org/wiki/Afforestation) protocols call for trees in artificial forests to be somewhat evenly spaced, causing them to sometimes appear in predictable arrangements. Even if the forest has been left unattended for a while, these predictable arrangements can sometimes still be detected.
//
// That's where you come in. The Elves hand you a map of all of the trees in the area (your puzzle input).
//
// The map is a grid where each position either contains a tree (`#`) or just ground (`.`). Your job is to count the number of times that four trees occur exactly at the four corners of a grid-aligned [square](https://en.wikipedia.org/wiki/Square).
//
// For example, each of these small maps contains one square:
//
//     #...#
//     .....
//     .....
//     .....
//     #...#
//
//
//     .#..#
//     .....
//     .....
//     .#..#
//     .....
//
//
//     .....
//     .....
//     .##..
//     .##..
//     .....
//
//
//     #.###
//     .##.#
//     ##.##
//     .#.#.
//     .##.#
//
//
// These maps each contain two squares:
//
//     #..#
//     .##.
//     .##.
//     #..#
//
//
//     #...#
//     .....
//     ..#.#
//     .....
//     #.#.#
//
//
//     #...#..
//     .......
//     ..#...#
//     .......
//     #...#..
//     .......
//     ..#...#
//
//
//     .##..
//     .##.#
//     .....
//     #.##.
//     ..##.
//
//
// This map contains `_5_` squares (four small and one large):
//
//     #.#.#
//     .....
//     #.#.#
//     .....
//     #.#.#
//
//
// This map contains `_30_` squares:
//
//     #####
//     #####
//     #####
//     #####
//     #####
//
//
// Analyze your map of all the trees in the area. _How many squares does the map contain?_

type Cell = "#" | ".";

export const partA: Solver = (lines: string[]) => {
  const map = SparseGrid.fromLines(lines, (c) => c as Cell, ".", undefined, 0);
  let seen = 0;
  map
    .allCells(0)
    .filter((c) => c.value === "#")
    .forEach(({ x, y }) => {
      for (let i = x + 1; i < lines.length; i++) {
        const [x2, y2, x3, y3, x4, y4] = [i, y, x, y + (i - x), i, y + (i - x)];
        if (
          map.get(x2, y2) === "#" &&
          map.get(x3, y3) === "#" &&
          map.get(x4, y4) === "#"
        ) {
          seen++;
        }
      }
    });
  return seen;
};

export const partB: Solver = (lines: string[]) => {
  const map = SparseGrid.fromLines(lines, (c) => c as Cell, ".", undefined, 0);
  const cells = map.allCells(0).filter((c) => c.value === "#");
  let seen = 0;

  for (const c1 of cells) {
    for (const c2 of cells) {
      if (c1 === c2) continue;
      const [dx, dy] = [c2.x - c1.x, c2.y - c1.y];
      // console.log("\nchecking");
      // console.log(
      //   (map.clone() as SparseGrid<Cell | "O" | "X" | "*">)
      //     .set(c1.x - dy, c1.y + dx, "O")
      //     .set(c2.x - dy, c2.y + dx, "O")
      //     .set(c1.x, c1.y, "X")
      //     .set(c2.x, c2.y, "*")
      //     .toString()
      // );
      // console.log(
      //   dx > 0,
      //   dy >= 0,
      //   map.get(c1.x - dy, c1.y + dx) === "#",
      //   map.get(c2.x - dy, c2.y + dx) === "#"
      // );

      if (
        dx > 0 &&
        dy >= 0 &&
        map.get(c1.x - dy, c1.y + dx) === "#" &&
        map.get(c2.x - dy, c2.y + dx) === "#"
      ) {
        seen++;
      }
    }
  }

  return seen;
};
