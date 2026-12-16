/**
 * Searching Algorithms (CP352001 — Data Structures):
 * Binary Search O(log n) and Jump Search O(sqrt(n)) on sorted arrays.
 */

export function binarySearch(sortedArray, target) {
  let left = 0;
  let right = sortedArray.length - 1;
  let steps = 0;

  while (left <= right) {
    steps++;
    const mid = (left + right) >> 1;
    if (sortedArray[mid] === target) return { index: mid, steps };
    if (sortedArray[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return { index: -1, steps };
}

export function jumpSearch(sortedArray, target) {
  const n = sortedArray.length;
  if (n === 0) return { index: -1, steps: 0 };

  const blockSize = Math.floor(Math.sqrt(n));
  let prev = 0;
  let curr = blockSize;
  let steps = 0;

  while (prev < n && sortedArray[Math.min(curr, n) - 1] < target) {
    steps++;
    prev = curr;
    curr += blockSize;
    if (prev >= n) return { index: -1, steps };
  }

  const end = Math.min(curr, n);
  for (let i = prev; i < end; i++) {
    steps++;
    if (sortedArray[i] === target) return { index: i, steps };
    if (sortedArray[i] > target) break;
  }
  return { index: -1, steps };
}
