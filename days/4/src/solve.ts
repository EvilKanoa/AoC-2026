import type { Solver } from "shared";

// \--- Day 4: Perilous Pier ---
// -----------------------------
//
// The ever-growing train slowly rolls to a stop near an array of shipping containers at the top secret North Pole [port](https://en.wikipedia.org/wiki/Container_port). Although these containers surely hold many useful things, the Elves are specifically looking for a shipment of _parabolas_.
//
// The shipping containers are normally well-organized, but things have fallen into mild disarray due to the recent weather. Even the barcodes on the shipping containers have been too damaged to read clearly!
//
// You'll need to repair the shipping container barcodes before you can track down the parabolas. You go to make a list of all of the existing barcodes, but one of the Elves seems to have anticipated this situation and has already put together the list (your puzzle input) for you.
//
// Each line of text in the list represents a single _barcode_. Barcodes consist of an ordered list of any of six colors: _red_ (`r`), _orange_ (`o`), _yellow_ (`y`), _green_ (`g`), _blue_ (`b`), and _violet_ (`v`).
//
// However, none of the barcodes are in good condition, and parts of the barcodes can't be read at all; whenever a color can't be determined, a question mark (`?`) is given instead.
//
// For example:
//
//     rgbrgbrgbr
//     ?rv
//     o??v???y
//     ??bg?v??
//     ??b?????
//     ???
//
//
// Because of the damage, all of the barcodes need to be reprinted. There is a barcode printer available, but it costs money to use due to a licensing agreement nobody can quite remember.
//
// Strangely, the barcode printer charges money _per instruction_ and _not_ based on the length of the barcode being printed. Each instruction consists of a single color, and once you push "print", it will _repeat that list of instructions_ until it has produced a barcode of the desired length. (Once a barcode is printed, the printer's memory is cleared automatically, so you can't reuse instructions between barcodes.)
//
// So, to produce the barcode `rgbrgbrgbr`, you _could_ provide the printer with the instructions `rgbrgbrgbr`, but that would be more expensive than necessary. Instead, you'll need to give it the _shortest sequence of instructions_ possible. If you provide the printer with merely `rgb`, then it will repeat that sequence until the correct length is reached, producing exactly the desired output of `rgbrgbrgbr` (the final `gb` or any future `rgb`s are cut off automatically). So, the fewest instructions you could give the barcode printer to produce `rgbrgbrgbr` is `_3_`.
//
// The next barcode, `?rv`, contains an _illegible color_. These colors probably weren't important anyway, so you can have the barcode printer produce _any color you like_ in those positions. So, while instructions like `orv` would cause the barcode to produce output matching the two known colors in the correct positions, you can be more efficient; the instructions `vr` would cost only `_2_` and produce the barcode `vrv` (cutting off the next `rvrvrvr...`), matching all of the known colors in the barcode you're trying to replace.
//
// The barcode `o??v???y` requires a minimum of _five_ instructions to reproduce, such as `ovyvo`. These instructions would cause the barcode printer to produce `ovyvoovy`.
//
// The barcode `??bg?v??` requires a minimum of _four_ instructions; one way to do this is with `bvbg`, producing `bvbgbvbg`.
//
// The barcode `??b?????` requires a minimum of _one_ instruction, `b`, which produces `bbbbbbbb`.
//
// The fully-illegible barcode `???` can be replaced by sending the printer _any_ instructions, so the minimum number of required instructions is _one_ (like, for example, `r`, which would produce `rrr`).
//
// So, in this example, the total number of instructions required to produce every barcode is `_16_` (3 + 2 + 5 + 4 + 1 + 1).
//
// Figure out the fewest number of instructions required to reprint each barcode in the list. _What is the total number of required instructions?_

type Color = "r" | "o" | "y" | "g" | "b" | "v";
type BarcodePart = Color | "?";
type Barcode = BarcodePart[];

const parseBarcode = (line: string) => line.split("") as Barcode;

const permute = (code: Barcode): string[] => {
  let permutations = [""];
  for (let i = 0; i < code.length; i++) {
    const nextPermutations = [];
    for (const color of code[i] === "?"
      ? ["r", "o", "y", "g", "b", "v"]
      : code[i]) {
      for (const permutation of permutations) {
        nextPermutations.push(`${permutation}${color}`);
      }
    }
    permutations = nextPermutations;
  }
  return permutations;
};

const test = (code: Barcode, qualified: string): boolean => {
  for (let i = 0; i < code.length; i++) {
    if (code[i] === "?" || code[i] === qualified[i % qualified.length])
      continue;
    return false;
  }
  return true;
};

const shortest = (code: Barcode) => {
  const needles = new Set<string>();
  for (let i = 1; i <= code.length; i++) {
    for (let start = 0; start + i <= code.length; start++) {
      needles.add(code.slice(start, start + i).join(""));
    }
  }
  const sorted = [...needles].sort((a, b) => a.length - b.length);
  for (let i = 0; i < sorted.length; i++) {
    const needle = sorted[i];
    console.log(`testing needle ${i + 1} of ${sorted.length}`);
    const start = performance.now();
    const permutations = permute(needle.split("") as Barcode);
    const t1 = performance.now();
    for (const permutation of permutations) {
      if (test(code, permutation)) {
        return permutation.length;
      }
    }
    const duration = performance.now() - start;
    const wildcardCount = needle.split("").filter((c) => c === "?").length;
    console.log(
      `took ${duration}ms for ${wildcardCount} wildcards, rate of ${
        duration / wildcardCount
      }ms / wildcard, ${
        ((t1 - start) * 100) / duration
      }% of duration in permute`
    );
  }
  throw "no permutation found!";
};

export const partA: Solver = (lines: string[]) =>
  lines
    .map(parseBarcode)
    .map(shortest)
    .reduce((a, b) => a + b);

export const partB: Solver = (lines: string[]) =>
  shortest(parseBarcode(lines.join("")));
