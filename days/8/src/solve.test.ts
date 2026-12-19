import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

const exampleInput = `Seed: abcde
Password start: 60
Password length: 8`;
const expectedOutputA = 'dceacbed';
const expectedOutputB = 'edebcaac';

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
