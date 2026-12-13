import { MEMO_KEY_STATS, memoize, type Solver, type Tuple } from "shared";

// \--- Day 7: Lava Flows ---
// --------------------------
//
// The Elves bring the train to a stop at the base of a large volcano. An entire barrel of _quantum uncertainty_ has been buried here under the ash and volcanic rock for security reasons.
//
// For additional security reasons (and definitely not just because the Elf responsible for bringing the shovel forgot to bring the shovel), the Elves didn't bring the shovel.
//
// Fortunately, there is an emergency backup shovel nearby, which can be found by following the very convenient emergency backup shovel _location instructions_ (your puzzle input) that one of the Elves keeps taped to the inside of his hat at all times.
//
// The location instructions describe a set of 2D _locations_, each named by a unique sequence of capital letters. The locations are described in the following ways:
//
// *   _`X is at 123,456`_ means that location `X` is at coordinates `123,456`.
// *   _`Y is -2,+8 from X`_ means that location `Y`'s coordinates can be found by starting at location `X` and then going `-2,+8` from there. (So, if `X` were at `123,456`, then `Y` would be at `121,464`.)
// *   _`Z is between X and Y`_ means that location `Z` is _exactly halfway between_ locations `X` and `Y`. (So, if `X` were at `123,456` and `Y` were at `121,464`, then `Z` would be at `122,460`.)
//
// For example:
//
//     A is at 10606,13707
//     B is +17,-161 from A
//     C is -91,+60 from D
//     E is at 10379,13888
//     G is +0,-0 from H
//     SHOVEL is between F and C
//     F is at 9960,13817
//     D is between E and B
//
//
// You can find the `SHOVEL` by following the instructions as necessary:
//
// *   `SHOVEL` is between `F` and `C`. `F` is at `9960,13817`, but `C` is unknown.
// *   `C` is `-91,+60` from `D`, but the location of `D` is unknown.
// *   `D` is between `E` (at `10379,13888`) and `B` (unknown).
// *   `B` is `+17,-161` from `A` (which is at `10606,13707`). So, `B` must be at `10623,13546`.
// *   Now that `B` and `E` are known, `D` must be exactly halfway between them at `10501,13717`.
// *   That means `C` must be at `10410,13777` (`-91,+60` from `D`).
// *   Since `SHOVEL` is exactly halfway between `F` (`9960,13817`) and `C`, `SHOVEL` must be at `10185,13797`.
//
// So, in this example, the `SHOVEL` is at `_10185,13797_`.
//
// As he hands you the document from the inside of his hat, the Elf warns you to be careful; there are a lot of extra unrelated instructions in there for non-shovel things. _What are the coordinates of the `SHOVEL`?_

export const partA = (lines: string[]) => {
  const instr = Object.fromEntries(
    lines
      .map((l) => {
        const [id /*is*/, , u1, u2, u3, u4] = l.split(" ");
        if (u1 === "at") {
          return {
            id,
            t: "const",
            coords: u2.split(",").map((x) => parseInt(x, 10)) as Tuple<number>,
          } as const;
        } else if (u1 === "between") {
          return {
            id,
            t: "between",
            between: [u2, u4],
          } as const;
        }

        return {
          id,
          t: "offset",
          offset: u1.split(",").map((x) => parseInt(x, 10)) as Tuple<number>,
          from: u3,
        } as const;
      })
      .map((i) => [i.id, i]),
  );

  const get = (id: string): Tuple<number> => {
    const i = instr[id];
    if (i.t === "const") return i.coords;
    if (i.t === "between") {
      const [i1, i2] = i.between.map(get);
      return [(i1[0] + i2[0]) / 2, (i1[1] + i2[1]) / 2];
    }

    const i1 = get(i.from);
    return [i1[0] + i.offset[0], i1[1] + i.offset[1]];
  };

  return get("SHOVEL").join(",");
};

type Instruction =
  | { id: string; t: "const"; coords: Tuple<number> }
  | { id: string; t: "between"; between: Tuple<string> }
  | { id: string; t: "offset"; from: string; offset: Tuple<number> }
  | { id: string; t: "along"; along: Tuple<string> };

export const partB = (lines: string[]) => {
  const instr = lines
    .map<Instruction>((l) => {
      const [id /*is*/, , u1, u2, u3, u4] = l.split(" ");
      if (u1 === "at") {
        return {
          id,
          t: "const",
          coords: u2.split(",").map((x) => parseInt(x, 10)) as Tuple<number>,
        };
      } else if (u1 === "between") {
        return {
          id,
          t: "between",
          between: [u2, u4],
        };
      }

      return {
        id,
        t: "offset",
        offset: u1.split(",").map((x) => parseInt(x, 10)) as Tuple<number>,
        from: u3,
      };
    })
    .reduce(
      (acc, i) => {
        acc[i.id] = [...(acc[i.id] ?? []), i];
        return acc;
      },
      {} as Record<string, Instruction[]>,
    );

  const add = (i: Instruction) => {
    instr[i.id] = [...(instr[i.id] ?? []), i];
  };

  // add inverse mappings for offset
  Object.values(instr)
    .flat()
    .filter((i) => i.t === "offset")
    .forEach(({ id, from, offset }) => {
      add({
        id: from,
        t: "offset",
        from: id,
        offset: [-offset[0], -offset[1]],
      });
    });

  // TODO: do we need inverse between mappings? how does that work?
  Object.values(instr)
    .flat()
    .filter((i) => i.t === "between")
    .forEach(({ id, between }) => {
      add({
        id: between[0],
        t: "along",
        along: [between[1], id],
      });
      add({
        id: between[1],
        t: "along",
        along: [between[0], id],
      });
    });

  // prioritize const -> offset -> between
  const p = ["const", "offset", "between", "along"];
  for (const id in instr) {
    instr[id].sort((a, b) => p.indexOf(a.t) - p.indexOf(b.t));
  }

  const get = memoize(
    (id: string, seen: Set<string> = new Set()): Tuple<number> | null => {
      if (seen.has(id)) return null;

      const is = instr[id];
      if (is == null || is.length === 0) return null;

      const nowSeen = new Set(seen).add(id);
      for (const i of is) {
        if (i.t === "const") return i.coords;
        if (i.t === "offset") {
          const i1 = get(i.from, nowSeen);
          if (i1 == null) continue;
          return [i1[0] + i.offset[0], i1[1] + i.offset[1]];
        }
        if (i.t === "between") {
          const [i1, i2] = i.between.map((b) => get(b, nowSeen));
          if (i1 == null || i2 == null) continue;
          return [(i1[0] + i2[0]) / 2, (i1[1] + i2[1]) / 2];
        }
        if (i.t === "along") {
          const [i1, i2] = i.along.map((a) => get(a, nowSeen));
          if (i1 == null || i2 == null) continue;
          return [i2[0] * 2 - i1[0], i2[1] * 2 - i1[1]];
        }
      }

      return null;
    },
    (args) => args[0],
    true,
  );

  const result = get("X");
  console.log(result);
  console.log(get[MEMO_KEY_STATS]);
  return result?.join(",");
};
