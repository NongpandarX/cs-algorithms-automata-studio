import assert from 'node:assert/strict';
import test from 'node:test';
import { floydWarshall, knapsack01 } from '../src/core/dynamicProgramming.js';
import { kahnTopologicalSort, primMST } from '../src/core/graphs.js';
import { binarySearch, jumpSearch } from '../src/core/searching.js';

test('Prim MST produces same minimum weight as Kruskal', () => {
  const vertices = ['A', 'B', 'C', 'D', 'E'];
  const edges = [
    { u: 'A', v: 'B', weight: 2 },
    { u: 'A', v: 'C', weight: 3 },
    { u: 'B', v: 'C', weight: 1 },
    { u: 'B', v: 'D', weight: 4 },
    { u: 'C', v: 'E', weight: 5 },
    { u: 'D', v: 'E', weight: 2 },
  ];
  const mst = primMST(vertices, edges);
  assert.equal(mst.edges.length, 4);
  assert.equal(mst.totalWeight, 9);
});

test('Kahn Topological Sort orders DAG and detects cycles', () => {
  const dag = kahnTopologicalSort(
    ['CP101', 'CP201', 'CP206', 'CP304'],
    [
      { u: 'CP101', v: 'CP201' },
      { u: 'CP201', v: 'CP206' },
      { u: 'CP206', v: 'CP304' },
    ]
  );
  assert.equal(dag.hasCycle, false);
  assert.deepEqual(dag.order, ['CP101', 'CP201', 'CP206', 'CP304']);

  const cyclic = kahnTopologicalSort(
    ['A', 'B'],
    [
      { u: 'A', v: 'B' },
      { u: 'B', v: 'A' },
    ]
  );
  assert.equal(cyclic.hasCycle, true);
});

test('0/1 Knapsack computes optimal subset value', () => {
  const items = [
    { name: 'Laptop', weight: 3, value: 40 },
    { name: 'Camera', weight: 2, value: 30 },
    { name: 'Drone', weight: 4, value: 50 },
    { name: 'Book', weight: 1, value: 15 },
  ];
  const res = knapsack01(items, 5);
  assert.equal(res.maxValue, 70);
  assert.equal(res.chosenItems.reduce((s, x) => s + x.weight, 0), 5);
});

test('Floyd-Warshall computes all-pairs shortest paths', () => {
  const res = floydWarshall(
    ['A', 'B', 'C', 'D'],
    [
      { u: 'A', v: 'B', weight: 3 },
      { u: 'B', v: 'C', weight: 2 },
      { u: 'A', v: 'C', weight: 10 },
      { u: 'C', v: 'D', weight: 1 },
    ]
  );
  assert.equal(res.dist[0][2], 5); // A -> B -> C
  assert.equal(res.dist[0][3], 6); // A -> B -> C -> D
});

test('Binary Search and Jump Search locate targets accurately', () => {
  const arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
  assert.equal(binarySearch(arr, 23).index, 5);
  assert.equal(binarySearch(arr, 99).index, -1);
  assert.equal(jumpSearch(arr, 56).index, 7);
  assert.equal(jumpSearch(arr, 1).index, -1);
});
