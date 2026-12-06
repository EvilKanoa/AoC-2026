import type { Solver, Tuple, Tuple3 } from "shared";

// \--- Day 6: Obscured Airfield ---
// ---------------------------------
//
// Visibility from the storms is so bad that you don't even notice the towering [control tower](https://en.wikipedia.org/wiki/Air_traffic_control#Airport_traffic_control_tower) until you're almost right next to it. Although there haven't been any planes in or out recently, an entire delivery of _pixie dust_ is still here from one of the last planes that made it in. Since it's not a very safe substance to handle, the Elves shoo you away while they transfer it to the train.
//
// Because no planes are flying, the airfield staff are taking this opportunity to install a completely new airfield lighting system. The lighting system is a _large, square grid of lights_; each light is connected to the orthogonally (not diagonally) adjacent lights by _wires_.
//
// There's just one problem: the lighting system is currently _all tangled up_, and the Elves are having trouble untangling it. Fortunately, it comes with an _instruction manual_ (your puzzle input) which describes _which lights are connected_ to which other lights.
//
// For example, suppose you had the following instruction manual:
//
//     7-8
//     6-9,8
//     1-4,6
//     5-7,6,2
//     9-2,4
//     3-1
//     8-3
//
//
// Each line of text contains the ID of a light, a dash, and then a comma-separated list of other light IDs that the first light is connected to. So, the line `7-8` means "light `7` is connected to light `8`", while the line `5-7,6,2` means "light `5` is connected to light `7`, light `6`, and light `2`" (but says nothing about whether lights `7`, `6`, or `2` are connected with each other). Connections aren't directional; `1-2` means the same thing as `2-1`.
//
// Visually, the above example unfolds into the following shape:
//
//     4--9--2
//     |  |  |
//     1--6--5
//     |  |  |
//     3--8--7
//
//
// To begin, the Elves would like to know the ID of the light which is _exactly in the middle of the grid_. In the above example, the ID of the light in the middle of the grid is `_6_`.
//
// Analyze the wire connections described in the instruction manual. _What is the ID of the light which is exactly in the middle of the grid?_

type Node = {
  id: number;
  edges: Set<number>;
};

type Graph = Map<number, Node>;

const addEdge = (graph: Graph, id1: number, id2: number) => {
  if (!graph.has(id1)) {
    graph.set(id1, { id: id1, edges: new Set() });
  }
  graph.get(id1)!.edges.add(id2);

  if (!graph.has(id2)) {
    graph.set(id2, { id: id2, edges: new Set() });
  }
  graph.get(id2)!.edges.add(id1);

  return graph;
};

const removeEdge = (graph: Graph, id1: number, id2: number) => {
  graph.get(id1)?.edges?.delete(id2);
  graph.get(id2)?.edges?.delete(id1);
  return graph;
};

const removeNode = (graph: Graph, id: number) => {
  for (const edge of graph.get(id)?.edges || []) {
    removeEdge(graph, id, edge);
  }
  graph.delete(id);
  return graph;
};

const parseGraph = (lines: string[]) =>
  lines.reduce((acc, line) => {
    const [start, endSet] = line.split("-");
    const startId = parseInt(start, 10);
    const endIds = endSet.split(",").map((n) => parseInt(n, 10));
    for (const endId of endIds) {
      addEdge(acc, startId, endId);
    }
    return acc;
  }, new Map<number, Node>());

export const partA: Solver = (lines: string[]) => {
  const graph = parseGraph(lines);
  // just keep removing the outer ring until we're only left with one node
  while (graph.size > 1) {
    [...graph.values()]
      .filter((n) => n.edges.size < 4)
      .forEach((n) => removeNode(graph, n.id));
  }
  return graph.values().next().value!.id;
};

export const partB = ((
  lines: string[],
  startPositions: Tuple3<Tuple<number>> = [
    [47, 30],
    [29, 59],
    [56, 35],
  ],
  targetId = 2026
) => {
  return 0;
}) satisfies Solver;
