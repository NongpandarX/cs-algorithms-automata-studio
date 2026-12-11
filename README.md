# CS Algorithms & Automata Studio

An interactive computer science laboratory and verified algorithm library covering **Data Structures**, **Sorting & Graph Algorithms**, and **Theory of Computation (DFA / NFA-to-DFA Subset Construction)**.

> **Author:** Thananchai Pantharach (นายธนันชัย พันธราช) — Computer Science Year 3, Khon Kaen University  
> **Courses Applied:** Data Structure (`CP352001`), Analysis of Algorithms (`CP352006`), Theory of Computation (`CP353005`), Discrete Mathematics (`SC402401`), UX Design (`CP352002`)

## Modules Included

| Module | Implementations | Time Complexity |
| :--- | :--- | :--- |
| **Data Structures** | `MinHeap`, `DisjointSet` (Path Compression + Union by Rank), `Trie` (Autocomplete) | `O(log n)`, `O(α(n))`, `O(L)` |
| **Sorting Suite** | `QuickSort`, `MergeSort`, `HeapSort` with instrumented step tracing | `O(n log n)` |
| **Graph Algorithms** | `BFS`, `Dijkstra`, `A* Search` (Manhattan Heuristic), `Kruskal MST` | `O(V + E)`, `O((V+E) log V)`, `O(E log E)` |
| **Theory of Computation** | `DFA` Evaluator with transition trace + `nfaToDfa` Subset Construction (`ε`-closure) | Linear evaluation `O(|w|)` |

## Quick Start

```bash
# Run the automated unit test suite
npm test

# Launch the interactive browser studio at http://localhost:3001
npm start
```
