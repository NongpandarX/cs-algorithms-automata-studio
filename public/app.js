import { PRESET_DFAS } from '../src/core/automata.js';
import { findGridPath } from '../src/core/graphs.js';
import { heapSortTrace, mergeSortTrace, quickSortTrace } from '../src/core/sorting.js';

// Tab Switching
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('hidden');
  });
});

// 1. Sorting Visualizer
let currentArray = [];
const barsEl = document.getElementById('bars');

function shuffleArray() {
  currentArray = Array.from({ length: 28 }, () => Math.floor(Math.random() * 90) + 10);
  renderBars(currentArray);
  document.getElementById('sortMetrics').textContent = '';
}

function renderBars(arr, activeIndices = []) {
  barsEl.innerHTML = '';
  const activeSet = new Set(activeIndices);
  arr.forEach((val, idx) => {
    const bar = document.createElement('div');
    bar.className = `bar${activeSet.has(idx) ? ' active' : ''}`;
    bar.style.height = `${val}%`;
    barsEl.appendChild(bar);
  });
}

document.getElementById('shuffleBtn').addEventListener('click', shuffleArray);
document.getElementById('runSortBtn').addEventListener('click', async () => {
  const algo = document.getElementById('sortAlgo').value;
  const runner = algo === 'quick' ? quickSortTrace : algo === 'merge' ? mergeSortTrace : heapSortTrace;
  const { sorted, steps, metrics } = runner(currentArray);
  document.getElementById('sortMetrics').textContent =
    `${metrics.complexity} | Comparisons: ${metrics.comparisons} | Swaps/Writes: ${metrics.swaps}`;

  for (const step of steps) {
    renderBars(step.array, step.indices);
    await new Promise((r) => setTimeout(r, 18));
  }
  currentArray = sorted;
  renderBars(currentArray);
});

// 2. Grid Pathfinding Visualizer
const ROWS = 12;
const COLS = 20;
const START = [2, 2];
const GOAL = [9, 17];
let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
const gridEl = document.getElementById('grid');

function renderGrid(visited = [], path = []) {
  const visitedSet = new Set(visited.map(([r, c]) => `${r},${c}`));
  const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
  gridEl.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      const k = `${r},${c}`;
      cell.className = 'cell';
      if (r === START[0] && c === START[1]) cell.classList.add('start');
      else if (r === GOAL[0] && c === GOAL[1]) cell.classList.add('goal');
      else if (grid[r][c] === 1) cell.classList.add('wall');
      else if (pathSet.has(k)) cell.classList.add('path');
      else if (visitedSet.has(k)) cell.classList.add('visited');

      cell.addEventListener('click', () => {
        if ((r === START[0] && c === START[1]) || (r === GOAL[0] && c === GOAL[1])) return;
        grid[r][c] = grid[r][c] === 1 ? 0 : 1;
        renderGrid();
      });
      gridEl.appendChild(cell);
    }
  }
}

document.getElementById('clearWallsBtn').addEventListener('click', () => {
  grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  renderGrid();
});

document.getElementById('runPathBtn').addEventListener('click', () => {
  const algo = document.getElementById('pathAlgo').value;
  const result = findGridPath(grid, START, GOAL, algo);
  renderGrid(result.visitedOrder, result.path);
  document.getElementById('pathMetrics').textContent = result.found
    ? `Path found! Length: ${result.path.length - 1} steps | Visited nodes: ${result.visitedOrder.length}`
    : `No path found. Visited nodes: ${result.visitedOrder.length}`;
});

// 3. DFA Simulator
function evaluateDfa() {
  const presetKey = document.getElementById('dfaPreset').value;
  const preset = PRESET_DFAS[presetKey];
  const input = document.getElementById('dfaInput').value.trim();
  document.getElementById('dfaDesc').textContent = preset.description;

  const res = preset.dfa.evaluate(input);
  const box = document.getElementById('dfaResult');
  box.className = `result-box ${res.accepted ? 'accept' : 'reject'}`;
  box.textContent = res.error
    ? `ERROR: ${res.error}`
    : `${res.accepted ? 'ACCEPTED' : 'REJECTED'} — Final state: ${res.finalState}`;

  const tbody = document.getElementById('dfaTraceBody');
  tbody.innerHTML = res.trace
    .map((t) => `<tr><td>${t.step}</td><td>${t.symbol}</td><td>${t.from ?? 'START'}</td><td>${t.to}</td></tr>`)
    .join('');
}

document.getElementById('runDfaBtn').addEventListener('click', evaluateDfa);
document.getElementById('dfaPreset').addEventListener('change', evaluateDfa);

// Initial render
shuffleArray();
renderGrid();
evaluateDfa();
