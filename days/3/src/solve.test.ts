import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

const maps = [
  `#...#
.....
.....
.....
#...#`,
  `.#..#
.....
.....
.#..#
.....`,
  `.....
.....
.##..
.##..
.....`,
  `#.###
.##.#
##.##
.#.#.
.##.#`,
  `#..#
.##.
.##.
#..#`,
  `#...#
.....
..#.#
.....
#.#.#`,
  `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
  `.##..
.##.#
.....
#.##.
..##.`,
  `#.#.#
.....
#.#.#
.....
#.#.#`,
  `#####
#####
#####
#####
#####`,
];
const mapsOutputA = [1, 1, 1, 1, 2, 2, 2, 2, 5, 30];

const mapsB = [
  `#...#
.....
.....
.....
#...#`,
  `.#...
....#
.....
#....
...#.`,
  `..#..
.....
#...#
.....
..#..`,
  `....#..
.......
#......
.......
......#
.......
..#....`,
  `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
  `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
  `#.###
.##.#
##.##
.#.#.
.##.#`,
  `#######
#######
#######
#######
#######
#######
#######`
];
const mapsOutputB = [
  1,
  1,
  1,
  1,
  6,
  6,
  5,
  196
];

const exampleInput = `

`;
const expectedOutputA = 0;
const expectedOutputB = 0;

describe("part A", () => {
  it("should pass", async () => {
    for (const map of maps) {
      const expected = mapsOutputA[maps.indexOf(map)];
      expect(
        await partA(map.trim().split("\n")),
        `failed on map at index ${maps.indexOf(map)}`
      ).toEqual(expected);
    }
  });
});

describe("part B", () => {
  it("should pass", async () => {
    for (const map of mapsB) {
      const expected = mapsOutputB[mapsB.indexOf(map)];
      console.log(`map at index ${mapsB.indexOf(map)}`)
      expect(
        await partB(map.trim().split("\n")),
        `failed on map at index ${mapsB.indexOf(map)}`
      ).toEqual(expected);
    }
  });
});
