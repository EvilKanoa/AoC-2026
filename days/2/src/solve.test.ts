import { describe, expect, it } from "bun:test";
import { partA, partB } from "./solve";

describe("part A", () => {
  it("should pass", async () => {
    expect(await partA(["obbvb"])).toEqual(16);
    expect(await partA(["roygbv"])).toEqual(11);
    expect(await partA(["vbgyor"])).toEqual(30);
    expect(await partA(["vvvvvv"])).toEqual(35);
  });
});

describe("part B", () => {
  it("should pass", async () => {
    expect(await partB(["rybryb"])).toEqual(32);
    expect(await partB(["vrvbvg"])).toEqual(33);
    expect(await partB(["groovyyoyo"])).toEqual(55);
    expect(await partB(["roygbvroygbvroygbv"])).toEqual(103);
  });
});
