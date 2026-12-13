import {
  flipAroundX,
  flipAroundY,
  GridCell,
  permute,
  rotateRight,
  SparseGrid,
  TransformFn,
  translate,
  type Solver,
  type Tuple,
  type Tuple3,
} from "shared";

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
  position?: Tuple<number>;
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

const None = Symbol();

const DIRECTIONS = {
  up: [0, -1],
  right: [1, 0],
  down: [0, 1],
  left: [-1, 0],
} as const;
type Direction = keyof typeof DIRECTIONS;
const moveOnce = (start: Tuple<number>, d: Direction): Tuple<number> => [
  start[0] + DIRECTIONS[d][0],
  start[1] + DIRECTIONS[d][1],
];
const move = (start: Tuple<number>, ...ds: Direction[]): Tuple<number> => {
  let pos = start;
  for (const d of ds) {
    pos = moveOnce(pos, d);
  }
  return pos;
};

export const partB = (
  lines: string[],
  startPositions: Tuple3<Tuple<number>> = [
    [47, 30],
    [29, 59],
    [56, 35],
  ],
  targetId = 2026,
) => {
  // 1. use part 1 logic to build a 2d sparse grid of raw positions
  //    a. find center using part 1, keep/remember all nodes though
  //    b. build out bf using edges, arbitrary rotation assumed
  //    c. results in a center at 0,0, arbitrary rotation, arbitrary reflection of the intended map.
  // 2. use each of the 3 known points to solve for each of the unknown properties (translate, rotate, reflect).
  // 3. ???
  // 4. profit, ez

  // actually for 4 track rings

  let graph = parseGraph(lines);
  const rings: number[][] = [];
  // just keep removing the outer ring until we're only left with one node
  while (graph.size > 1) {
    const ring = [...graph.values()].filter((n) => n.edges.size < 4);
    rings.push(ring.map((n) => n.id));
    ring.forEach((n) => removeNode(graph, n.id));
  }
  rings.push([graph.values().next().value!.id]);

  const grid = new SparseGrid<Node | typeof None>(None, (n) =>
    n === None ? "." : ` [${n.id}] `,
  );
  // rebuild graph to reset edges
  graph = parseGraph(lines);
  const place = (p: Tuple<number>, idOrNode: number | Node) => {
    const node = typeof idOrNode === "number" ? graph.get(idOrNode)! : idOrNode;
    grid.set(p[0], p[1], node);
    node.position = p;
  };
  // now rebuild from the center ring?
  while (rings.length) {
    const ring = rings.pop()!;

    // case 1: center only
    if (ring.length === 1) {
      place([0, 0], ring[0]);
      continue;
    }

    const [edges, corners] = ring
      .map((id) => graph.get(id)!)
      .reduce(
        ([edges, corners], n) => {
          if ([...n.edges].some((e) => graph.get(e)!.position != null)) {
            edges.push(n);
          } else {
            corners.push(n);
          }
          return [edges, corners];
        },
        [[], []] as Tuple<Node[]>,
      );
    const ringSet = new Set(ring);

    // case 2: innermost ring
    if (ring.length === 8) {
      // place first edge up
      const top = edges[0];
      place(move([0, 0], "up"), top);
      // place top right corner
      const topRight = corners.find((c) => c.edges.has(top.id))!;
      place(move(top.position!, "right"), topRight);
      // place right edge
      const right = edges.find(
        (e) => e.position == null && topRight.edges.has(e.id),
      )!;
      place(move([0, 0], "right"), right);
      // place bottom right corner
      const bottomRight = corners.find(
        (c) => c.position == null && right.edges.has(c.id),
      )!;
      place(move(right.position!, "down"), bottomRight);
      // place bottom edge
      const bottom = edges.find(
        (e) => e.position == null && bottomRight.edges.has(e.id),
      )!;
      place(move([0, 0], "down"), bottom);
      // place bottom left corner
      const bottomLeft = corners.find(
        (c) => c.position == null && bottom.edges.has(c.id),
      )!;
      place(move(bottom.position!, "left"), bottomLeft);
      // place left edge
      const left = edges.find((e) => e.position == null)!;
      place(move([0, 0], "left"), left);
      // place top left corner
      const topLeft = corners.find((c) => c.position == null)!;
      place(move(left.position!, "up"), topLeft);
      continue;
    }

    // case 3: remaining rings
    const neighbours = (p: Tuple<number>): Tuple<number>[] => [
      move(p, "up"),
      move(p, "right"),
      move(p, "down"),
      move(p, "left"),
    ];
    const fits = (node: Node, c: Tuple<number>) =>
      !grid.has(c[0], c[1]) &&
      neighbours(c).every(([x, y]) => {
        const v = grid.get(x, y);
        return v === None || node.edges.has(v.id);
      });
    const pending = [...edges];
    while (pending.length) {
      const i = pending.findIndex((edge) => {
        const inner = graph.get(
          [...edge.edges].find(
            (e) => !ringSet.has(e) && graph.get(e)!.position != null,
          )!,
        )!;
        return (
          neighbours(inner.position!).filter((c) => fits(edge, c)).length === 1
        );
      });
      if (i === -1) throw "ambiguous edge placement";
      const edge = pending.splice(i, 1)[0];
      const inner = graph.get(
        [...edge.edges].find(
          (e) => !ringSet.has(e) && graph.get(e)!.position != null,
        )!,
      )!;
      place(neighbours(inner.position!).find((c) => fits(edge, c))!, edge);
    }

    // place corners now
    corners
      .map(
        (c) =>
          [
            c,
            [...c.edges].filter(
              (e) => graph.get(e)!.position != null,
            ) as Tuple<number>,
          ] as const,
      )
      .forEach(([c, refs]) => {
        const pairs = [
          [refs[0], refs[1]],
          [refs[1], refs[0]],
        ] as const;

        const topLeftInfo = pairs.find(([down, right]) => {
          const test = grid.get(
            ...move(graph.get(down)!.position!, "right", "up"),
          );
          return (
            test !== None &&
            test.id === right &&
            !grid.has(...move(graph.get(down)!.position!, "up"))
          );
        });
        if (topLeftInfo) {
          place(move(graph.get(topLeftInfo[0])!.position!, "up"), c);
          return;
        }

        const topRightInfo = pairs.find(([down, left]) => {
          const test = grid.get(
            ...move(graph.get(down)!.position!, "left", "up"),
          );
          return (
            test !== None &&
            test.id === left &&
            !grid.has(...move(graph.get(down)!.position!, "up"))
          );
        });
        if (topRightInfo) {
          place(move(graph.get(topRightInfo[0])!.position!, "up"), c);
          return;
        }

        const bottomLeftInfo = pairs.find(([up, right]) => {
          const test = grid.get(
            ...move(graph.get(up)!.position!, "right", "down"),
          );
          return (
            test !== None &&
            test.id === right &&
            !grid.has(...move(graph.get(up)!.position!, "down"))
          );
        });
        if (bottomLeftInfo) {
          place(move(graph.get(bottomLeftInfo[0])!.position!, "down"), c);
          return;
        }

        const bottomRightInfo = pairs.find(([up, left]) => {
          const test = grid.get(
            ...move(graph.get(up)!.position!, "left", "down"),
          );
          return (
            test !== None &&
            test.id === left &&
            !grid.has(...move(graph.get(up)!.position!, "down"))
          );
        });
        if (bottomRightInfo) {
          place(move(graph.get(bottomRightInfo[0])!.position!, "down"), c);
          return;
        }

        throw "this shant happen";
      });
  }

  // NOW: use known points to solve grid
  // 1. use node ID 1 position to find translation
  // 2. then just test every possible rotate and flip

  // 1. translation
  const node1 = grid
    .sparseCells()
    .find((c) => c.value !== None && c.value.id === 1)!;
  const translation: Tuple<number> = [
    startPositions[0][0] - node1.x,
    startPositions[0][1] - node1.y,
  ];
  grid.transformBy(translate(translation));

  // 2. test em
  for (const rotation of [0, 1, 2, 3]) {
    for (const flip of [
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ] as const) {
      const ops: TransformFn[] = [];
      if (flip[0]) ops.push(flipAroundX(startPositions[0]));
      if (flip[1]) ops.push(flipAroundY(startPositions[0]));
      for (let i = 0; i < rotation; i++) {
        ops.push(rotateRight(startPositions[0]));
      }

      const orderings = permute(ops);
      for (const order of orderings) {
        const g = grid.clone();
        order.forEach((op) => g.transformBy(op));

        const [test1, test2] = g.sparseCells().reduce(
          (acc, n) => {
            if (n.value !== None && n.value.id <= 3 && n.value.id > 1) {
              acc[n.value.id - 2] = n as GridCell<Node>;
            }
            return acc;
          },
          [null, null] as unknown as Tuple<GridCell<Node>>,
        );
        if (
          test1.x === startPositions[1][0] &&
          test1.y === startPositions[1][1] &&
          test2.x === startPositions[2][0] &&
          test2.y === startPositions[2][1]
        ) {
          console.log("FOUND!!!");
          console.log(g.toString());
          console.log({ rotation, flip });

          const target = g
            .sparseCells()
            .find((n) => n.value !== None && n.value.id === targetId)!;

          return `${target.x},${target.y}`;
        }
      }
    }
  }

  throw "this shalt not happen";
};
