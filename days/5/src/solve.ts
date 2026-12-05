import type { Solver } from "shared";

// \--- Day 5: Rhythmic Factory ---
// --------------------------------
//
// You exit the mountain pass and turn the corner to arrive at some kind of large manufacturing facility. Although the facility produces a vast assortment of useful components, what you're here for today is multiple large tanks of _magic smoke_.
//
// The Elves don't need any help loading the [magic smoke](https://en.wikipedia.org/wiki/Magic_smoke) onto the train, so you spend a few minutes exploring the interesting machines in the facility. In one room, a group of Elves is struggling to operate what appears to be a normal [microwave](https://en.wikipedia.org/wiki/Microwave_oven).
//
// As you approach, you discover that the Elves are just trying to figure out how to input the appropriate cook time for their lunch. Once you're close enough to read the button labels, you immediately realize the problem: this isn't actually a normal microwave at all. It's a _fancy microwave_.
//
// Fancy microwaves are similar to normal microwaves. They have a screen which can display digits, and they have buttons that let you input the cook time. However, one important difference is that fancy microwaves have _unusual buttons_ (for optimized product experience ergonomics, apparently).
//
// The screen initially displays the value `0`. The available buttons (your puzzle input) might be any of the following, where `A` and `B` are placeholders for numbers:
//
// *   `_[A]_`: When pressed, appends `A` to the displayed value. (If the displayed value was `0`, it is replaced with `A` instead.) So, if the screen currently shows `0`, pushing `[3]` once would change the value to `3`, and pushing it a second time would change the value to `33`.
// *   `_[*A]_`: When pressed, multiplies the displayed value by `A`. If the screen currently shows `0`, pushing `[*11]` once would leave the value as `0`; if the screen currently shows `123`, pushing `[*11]` would change the value to `1353`.
// *   `_[/A]_`: When pressed, divides the displayed value by `A`, rounded down. If the screen currently shows `118`, pushing `[/7]` would change the value to `16`; pushing `[/7]` again would change the value to `2`.
// *   `_[A->B]_`: When pressed, replaces all instances of `A` in the displayed value with `B`. If the screen currently shows `101`, pushing `[1->8]` would change the value to `808`. If the screen currently shows `0`, pushing `[0->8]` would change the value to `8`.
// *   `_[oct]_`: When pressed, replaces the displayed value with the digits of its [octal](https://en.wikipedia.org/wiki/Octal) representation. If the screen currently shows `123`, pushing `[oct]` would change the value to `173`; pushing `[oct]` a second time would change the value to `255`.
// *   `_[bksp]_`: When pressed, removes the rightmost digit of the displayed value. (If the displayed value only had one digit, the value becomes `0` instead.) If the screen currently shows `26`, pushing `[bksp]` would change the value to `2`; pushing `[bksp]` a second time would change the value to `0`, and pushing `[bksp]` again would leave the value as `0`.
//
// Rather than call you every time they want to cook something in the microwave, the Elves would like to know _every number that they can reach with at most three button presses_ (starting from the screen displaying `0`).
//
// For example, suppose the fancy microwave had these buttons:
//
//     [9] [*9] [/2] [1->9] [oct] [bksp]
//
//
// Starting from `0`, you could obtain the following numbers with _at most three button presses_ (where each number is followed by an example method to obtain it):
//
//     0: (no buttons pushed)
//     1: [9][oct][bksp]
//     2: [9][/2][/2]
//     4: [9][/2]
//     5: [9][oct][/2]
//     8: [9][*9][bksp]
//     9: [9]
//     11: [9][oct]
//     13: [9][oct][oct]
//     36: [9][/2][*9]
//     40: [9][*9][/2]
//     49: [9][9][/2]
//     81: [9][*9]
//     89: [9][*9][1->9]
//     99: [9][9]
//     119: [9][oct][9]
//     121: [9][*9][oct]
//     143: [9][9][oct]
//     729: [9][*9][*9]
//     819: [9][*9][9]
//     891: [9][9][*9]
//     999: [9][9][9]
//
//
// The sum of all of these numbers (counting each distinct number only once) is `_4268_`.
//
// Considering just the buttons on the Elves' fancy microwave, _what is the sum of every number reachable in at most three button presses?_

type Operation =
  | { o: "append"; a: number }
  | { o: "multiply"; a: number }
  | { o: "divide"; a: number }
  | { o: "replace"; a: number; b: number }
  | { o: "octal" }
  | { o: "backspace" };

interface Sequence {
  ops: Operation[];
  state: string;
}

const opToString = (op: Operation) => {
  switch (op.o) {
    case "append":
      return `[${op.a}]`;
    case "multiply":
      return `[*${op.a}]`;
    case "divide":
      return `[/${op.a}]`;
    case "replace":
      return `[${op.a}->${op.b}]`;
    case "octal":
      return "[oct]";
    case "backspace":
      return "[bksp]";
  }
};

const sequenceToString = ({ state, ops }: Sequence) =>
  `${state}: ${
    ops.length === 0 ? "(no buttons pushed)" : ops.map(opToString).join("")
  }`;

const execute = (state: string, op: Operation): string => {
  switch (op.o) {
    case "append":
      return `${state === "0" ? "" : state}${op.a}`;
    case "multiply":
      return `${parseInt(state, 10) * op.a}`;
    case "divide":
      return `${Math.floor(parseInt(state, 10) / op.a)}`;
    case "replace":
      return state.replaceAll(`${op.a}`, `${op.b}`);
    case "octal":
      return new Number(parseInt(state, 10)).toString(8);
    case "backspace":
      return state.length <= 1 ? "0" : state.slice(0, state.length - 1);
  }
};

const parseButtons = (lines: string[]): Operation[] =>
  lines
    .join("")
    .trim()
    .split(" ")
    .map((raw) => {
      if (raw === "[oct]") return { o: "octal" };
      if (raw === "[bksp]") return { o: "backspace" };
      if (raw.startsWith("[*"))
        return { o: "multiply", a: parseInt(raw.slice(2, raw.length - 1), 10) };
      if (raw.startsWith("[/"))
        return { o: "divide", a: parseInt(raw.slice(2, raw.length - 1), 10) };
      if (raw.includes("->"))
        return {
          o: "replace",
          a: parseInt(raw.slice(1, raw.indexOf("->")), 10),
          b: parseInt(raw.slice(raw.indexOf("->") + 2, raw.length - 1), 10),
        };

      return { o: "append", a: parseInt(raw.slice(1, raw.length - 1), 10) };
    });

const permute = (ops: Operation[], startState = "0", steps = 3) => {
  const sequencesBySteps: Record<number, Sequence[]> = {
    0: [{ ops: [], state: startState }],
  };
  for (let i = 0; i < steps; i++) {
    sequencesBySteps[i + 1] = [];
    for (const start of sequencesBySteps[i]) {
      for (const op of ops) {
        sequencesBySteps[i + 1].push({
          ops: [...start.ops, op],
          state: execute(start.state, op),
        });
      }
    }
  }
  const sequencesByState: Record<string, Sequence> = {};
  for (const step in sequencesBySteps) {
    for (const sequence of sequencesBySteps[step]) {
      if (!(sequence.state in sequencesByState)) {
        sequencesByState[sequence.state] = sequence;
      }
    }
  }

  return Object.values(sequencesByState);
};

export const partA: Solver = (lines: string[]) => {
  const buttons = parseButtons(lines);
  const sequences = permute(buttons);
  return sequences.map((s) => parseInt(s.state, 10)).reduce((a, b) => a + b);
};

const simulate = (buttons: Operation[]) => {
  // need exit condition!
  // - if an op does nothing (result is more than four digits), that seq + op combo ends.
  // - if the state after an op is already seen, that seq + op combo ends.
  // so:
  // - need to track results for each iteration, only add if state not already seen
  // - also track sequence by steps still?

  const seen: Record<string, Operation[]> = {};
  const queue: Sequence[] = [{ ops: [], state: "0" }];
  while (queue.length) {
    const next = queue.shift()!;
    if (next.state in seen) continue;
    seen[next.state] = next.ops;

    for (const button of buttons) {
      const applied = execute(next.state, button);
      if (applied === next.state || applied.length > 4) continue;
      queue.push({ ops: [...next.ops, button], state: applied });
    }
  }
  return seen;
};

export const partB: Solver = (lines: string[]) =>
  Object.keys(simulate(parseButtons(lines)))
    .map((n) => parseInt(n, 10))
    .reduce((a, b) => a + b);
