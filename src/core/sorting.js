/**
 * Sorting algorithms with step-by-step trace instrumentation
 * for visual playback and empirical complexity analysis.
 */

export function quickSortTrace(input) {
  const arr = [...input];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  function partition(low, high) {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({ type: 'compare', indices: [j, high], array: [...arr] });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          steps.push({ type: 'swap', indices: [i, j], array: [...arr] });
        }
      }
    }
    if (i + 1 !== high) {
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      swaps++;
      steps.push({ type: 'swap', indices: [i + 1, high], array: [...arr] });
    }
    return i + 1;
  }

  function sort(low, high) {
    if (low < high) {
      const p = partition(low, high);
      sort(low, p - 1);
      sort(p + 1, high);
    }
  }

  sort(0, arr.length - 1);
  return { sorted: arr, steps, metrics: { comparisons, swaps, complexity: 'O(n log n) avg' } };
}

export function mergeSortTrace(input) {
  const arr = [...input];
  const steps = [];
  let comparisons = 0;
  let writes = 0;

  function merge(left, mid, right) {
    const L = arr.slice(left, mid + 1);
    const R = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    while (i < L.length && j < R.length) {
      comparisons++;
      steps.push({ type: 'compare', indices: [left + i, mid + 1 + j], array: [...arr] });
      if (L[i] <= R[j]) {
        arr[k++] = L[i++];
      } else {
        arr[k++] = R[j++];
      }
      writes++;
      steps.push({ type: 'write', indices: [k - 1], array: [...arr] });
    }
    while (i < L.length) {
      arr[k++] = L[i++];
      writes++;
      steps.push({ type: 'write', indices: [k - 1], array: [...arr] });
    }
    while (j < R.length) {
      arr[k++] = R[j++];
      writes++;
      steps.push({ type: 'write', indices: [k - 1], array: [...arr] });
    }
  }

  function sort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  sort(0, arr.length - 1);
  return { sorted: arr, steps, metrics: { comparisons, swaps: writes, complexity: 'O(n log n) worst' } };
}

export function heapSortTrace(input) {
  const arr = [...input];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  function heapify(n, i) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < n) {
      comparisons++;
      if (arr[left] > arr[largest]) largest = left;
    }
    if (right < n) {
      comparisons++;
      if (arr[right] > arr[largest]) largest = right;
    }
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      swaps++;
      steps.push({ type: 'swap', indices: [i, largest], array: [...arr] });
      heapify(n, largest);
    }
  }

  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) {
    heapify(arr.length, i);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    swaps++;
    steps.push({ type: 'swap', indices: [0, i], array: [...arr] });
    heapify(i, 0);
  }

  return { sorted: arr, steps, metrics: { comparisons, swaps, complexity: 'O(n log n) in-place' } };
}
