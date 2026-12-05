import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

const exampleInput = `[9] [*9] [/2] [1->9] [oct] [bksp]`;
const expectedOutputA = 4268;
const expectedOutputB = 35332647;

describe("part A", () => {
  it("should pass", async () => {
    expect(await partA(exampleInput.trim().split("\n"))).toEqual(
      expectedOutputA
    );
  });
});

describe("part B", () => {
  it("should pass", async () => {
    expect(await partB(exampleInput.trim().split("\n"))).toEqual(
      expectedOutputB
    );
  });
});
