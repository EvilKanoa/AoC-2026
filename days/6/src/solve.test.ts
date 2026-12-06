import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

const exampleInput = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;
const expectedOutputA = 6;
const expectedOutputB = '12,22';

describe("part A", () => {
  it("should pass", async () => {
    expect(await partA(exampleInput.trim().split("\n"))).toEqual(
      expectedOutputA,
    );
  });
});

describe("part B", () => {
  it("should pass", async () => {
    expect(
      await partB(
        exampleInput.trim().split("\n"),
        [
          [11, 20],
          [10, 22],
          [12, 20],
        ],
        7,
      ),
    ).toEqual(expectedOutputB);
  });
});
