import { DisjointSet, MinHeap } from './dataStructures.js';

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

const keyOf = (r, c) => `${r},${c}`;

function reconstructPath(parent, endKey) {
  const path = [];
  let curr = endKey;
  while (curr !== undefined) {
    const [r, c] = curr.split(',').map(Number);
    path.push([r, c]);
    curr = parent.get(curr);
  }
  return path.reverse();
}

/**
 * Grid pathfinding supporting BFS, Dijkstra, and A* (Manhattan heuristic).
 * grid[r][c] === 1 represents a wall; 0 represents an open cell.
 */
export function findGridPath(grid, start, goal, algorithm = 'astar') {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const startKey = keyOf(start[0], start[1]);
  const goalKey = keyOf(goal[0], goal[1]);

  const visitedOrder = [];
  const parent = new Map();

  if (algorithm === 'bfs') {
    const queue = [start];
    const visited = new Set([startKey]);

    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const k = keyOf(r, c);
      visitedOrder.push([r, c]);
      if (k === goalKey) {
        return { found: true, path: reconstructPath(parent, goalKey), visitedOrder };
      }
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 0 && !visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, k);
          queue.push([nr, nc]);
        }
      }
    }
    return { found: false, path: [], visitedOrder };
  }

  const dist = new Map([[startKey, 0]]);
  const closed = new Set();
  const pq = new MinHeap((a, b) => a.f - b.f);
  const heuristic = (r, c) =>
    algorithm === 'astar' ? Math.abs(r - goal[0]) + Math.abs(c - goal[1]) : 0;

  pq.push({ r: start[0], c: start[1], g: 0, f: heuristic(start[0], start[1]) });

  while (pq.size > 0) {
    const { r, c, g } = pq.pop();
    const k = keyOf(r, c);
    if (closed.has(k)) continue;
    closed.add(k);
    visitedOrder.push([r, c]);

    if (k === goalKey) {
      return { found: true, path: reconstructPath(parent, goalKey), visitedOrder, cost: g };
    }

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 1) continue;
      const nk = keyOf(nr, nc);
      const nextG = g + 1;
      if (nextG < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, nextG);
        parent.set(nk, k);
        pq.push({ r: nr, c: nc, g: nextG, f: nextG + heuristic(nr, nc) });
      }
    }
  }

  return { found: false, path: [], visitedOrder, cost: Infinity };
}

/**
 * Kruskal's Minimum Spanning Tree — O(E log E).
 * edges: Array<{ u: string, v: string, weight: number }>
 */
export function kruskalMST(vertices, edges) {
  const dsu = new DisjointSet(vertices);
  const sorted = [...edges].sort((a, b) => a.weight - b.weight);
  const mstEdges = [];
  let totalWeight = 0;

  for (const edge of sorted) {
    if (dsu.union(edge.u, edge.v)) {
      mstEdges.push(edge);
      totalWeight += edge.weight;
      if (mstEdges.length === vertices.length - 1) break;
    }
  }

  return { edges: mstEdges, totalWeight };
}

/**
 * Prim's Minimum Spanning Tree using MinHeap — O(E log V).
 */
export function primMST(vertices, edges) {
  if (vertices.length === 0) return { edges: [], totalWeight: 0 };
  const adj = new Map(vertices.map((v) => [v, []]));
  for (const e of edges) {
    adj.get(e.u)?.push({ to: e.v, weight: e.weight, edge: e });
    adj.get(e.v)?.push({ to: e.u, weight: e.weight, edge: e });
  }

  const visited = new Set([vertices[0]]);
  const pq = new MinHeap((a, b) => a.weight - b.weight);
  for (const next of adj.get(vertices[0]) || []) pq.push(next);

  const mstEdges = [];
  let totalWeight = 0;

  while (pq.size > 0 && mstEdges.length < vertices.length - 1) {
    const { to, weight, edge } = pq.pop();
    if (visited.has(to)) continue;
    visited.add(to);
    mstEdges.push(edge);
    totalWeight += weight;
    for (const next of adj.get(to) || []) {
      if (!visited.has(next.to)) pq.push(next);
    }
  }

  return { edges: mstEdges, totalWeight };
}

/**
 * Kahn's Topological Sort for Directed Acyclic Graphs (DAG) — O(V + E).
 */
export function kahnTopologicalSort(vertices, directedEdges) {
  const inDegree = new Map(vertices.map((v) => [v, 0]));
  const adj = new Map(vertices.map((v) => [v, []]));

  for (const { u, v } of directedEdges) {
    adj.get(u)?.push(v);
    inDegree.set(v, (inDegree.get(v) || 0) + 1);
  }

  const queue = vertices.filter((v) => inDegree.get(v) === 0).sort();
  const order = [];

  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    for (const v of adj.get(u) || []) {
      const deg = inDegree.get(v) - 1;
      inDegree.set(v, deg);
      if (deg === 0) queue.push(v);
    }
  }

  return { hasCycle: order.length !== vertices.length, order };
}

