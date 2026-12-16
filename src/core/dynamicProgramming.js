/**
 * Dynamic Programming Algorithms (AA68_Sec1 — Analysis of Algorithms):
 * 0/1 Knapsack with item reconstruction & Floyd-Warshall All-Pairs Shortest Path.
 */

export function knapsack01(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (weight <= w) {
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weight] + value);
      }
    }
  }

  const chosen = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      chosen.push(items[i - 1]);
      w -= items[i - 1].weight;
    }
  }

  return { maxValue: dp[n][capacity], chosenItems: chosen.reverse() };
}

export function floydWarshall(vertices, edges) {
  const n = vertices.length;
  const idx = new Map(vertices.map((v, i) => [v, i]));
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))
  );

  for (const { u, v, weight } of edges) {
    const i = idx.get(u);
    const j = idx.get(v);
    if (i !== undefined && j !== undefined && weight < dist[i][j]) {
      dist[i][j] = weight;
    }
  }

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }

  return { vertices, dist };
}
