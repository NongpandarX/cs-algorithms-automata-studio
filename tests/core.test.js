import assert from 'node:assert/strict';
import test from 'node:test';
import { PRESET_DFAS, nfaToDfa } from '../src/core/automata.js';
import { DisjointSet, MinHeap, Trie } from '../src/core/dataStructures.js';
import { findGridPath, kruskalMST } from '../src/core/graphs.js';
import { heapSortTrace, mergeSortTrace, quickSortTrace } from '../src/core/sorting.js';

test('MinHeap pops elements in ascending order', () => {
  const heap = new MinHeap();
  [12, 3, 19, 1, 7, 5].forEach((n) => heap.push(n));
  const out = [];
  while (heap.size > 0) out.push(heap.pop());
  assert.deepEqual(out, [1, 3, 5, 7, 12, 19]);
});

test('DisjointSet union/find merges components accurately', () => {
  const dsu = new DisjointSet(['A', 'B', 'C', 'D']);
  assert.equal(dsu.union('A', 'B'), true);
  assert.equal(dsu.union('B', 'C'), true);
  assert.equal(dsu.find('A'), dsu.find('C'));
  assert.notEqual(dsu.find('A'), dsu.find('D'));
  assert.equal(dsu.union('A', 'C'), false);
});

test('Trie supports exact lookup and prefix autocomplete', () => {
  const trie = new Trie();
  ['algorithm', 'automata', 'array', 'binary'].forEach((w) => trie.insert(w));
  assert.equal(trie.has('automata'), true);
  assert.equal(trie.has('auto'), false);
  assert.deepEqual(trie.autocomplete('a'), ['algorithm', 'array', 'automata']);
});

test('QuickSort, MergeSort, and HeapSort sort arrays identically', () => {
  const input = [42, 7, 19, 3, 88, 12, 3, 51, 0, 29];
  const expected = [...input].sort((a, b) => a - b);

  assert.deepEqual(quickSortTrace(input).sorted, expected);
  assert.deepEqual(mergeSortTrace(input).sorted, expected);
  assert.deepEqual(heapSortTrace(input).sorted, expected);
});

test('BFS, Dijkstra, and A* find optimal path around walls', () => {
  const grid = [
    [0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0],
  ];
  const bfs = findGridPath(grid, [0, 0], [3, 4], 'bfs');
  const dijkstra = findGridPath(grid, [0, 0], [3, 4], 'dijkstra');
  const astar = findGridPath(grid, [0, 0], [3, 4], 'astar');

  assert.equal(bfs.found, true);
  assert.equal(dijkstra.found, true);
  assert.equal(astar.found, true);
  assert.equal(bfs.path.length, dijkstra.path.length);
  assert.equal(astar.path.length, dijkstra.path.length);
});

test('Kruskal MST computes minimum spanning tree weight', () => {
  const vertices = ['A', 'B', 'C', 'D'];
  const edges = [
    { u: 'A', v: 'B', weight: 1 },
    { u: 'B', v: 'C', weight: 2 },
    { u: 'C', v: 'D', weight: 3 },
    { u: 'A', v: 'D', weight: 10 },
    { u: 'A', v: 'C', weight: 4 },
  ];
  const mst = kruskalMST(vertices, edges);
  assert.equal(mst.edges.length, 3);
  assert.equal(mst.totalWeight, 6);
});

test('DFA presets and NFA-to-DFA subset construction validate formal languages', () => {
  const div3 = PRESET_DFAS.divisibleBy3.dfa;
  assert.equal(div3.evaluate('0').accepted, true);
  assert.equal(div3.evaluate('11').accepted, true); // 3
  assert.equal(div3.evaluate('1001').accepted, true); // 9
  assert.equal(div3.evaluate('101').accepted, false); // 5

  // NFA accepting strings over {a, b} that contain "ab"
  const equivalentDfa = nfaToDfa({
    alphabet: ['a', 'b'],
    startState: 'q0',
    acceptStates: ['q2'],
    transitions: {
      q0: { a: ['q0', 'q1'], b: ['q0'] },
      q1: { b: ['q2'] },
      q2: { a: ['q2'], b: ['q2'] },
    },
  });

  assert.equal(equivalentDfa.evaluate('ab').accepted, true);
  assert.equal(equivalentDfa.evaluate('baabbb').accepted, true);
  assert.equal(equivalentDfa.evaluate('bbbaaa').accepted, false);
});
