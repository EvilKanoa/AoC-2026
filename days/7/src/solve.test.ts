import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

const exampleInput = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;
const expectedOutputA = "10185,13797";
const expectedOutputB = "";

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
        `A is at 0,0
A is between A1 and A2
AX is between A1 and A2
A3 is between AX and A4
A3 is between AY and A4
AY is between B and M
B is 10,-10 from C
M is -20,+4 from N
X is between C and N`
          .trim()
          .split("\n"),
      ),
    ).toEqual("5,3");
  });
});
