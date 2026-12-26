// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 50525310121, 2026-12-19). Rerun it rather than editing these.
export const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    defaults: {
      first: { time: 0.05, cpu: 0.17, memory: 42 },
      repeat: { time: 0.01, cpu: 0.02, memory: 15 },
    },
    same: {
      first: { time: 0.05, cpu: 0.17, memory: 42 },
      repeat: { time: 0.01, cpu: 0.02, memory: 15 },
    },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    defaults: {
      first: { time: 2.75, cpu: 10.56, memory: 415 },
      repeat: { time: 2.78, cpu: 10.60, memory: 419 },
    },
    same: {
      first: { time: 0.14, cpu: 0.41, memory: 69 },
      repeat: { time: 0.14, cpu: 0.39, memory: 68 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    defaults: {
      first: { time: 10.92, cpu: 40.13, memory: 1069 },
      repeat: { time: 0.84, cpu: 2.42, memory: 137 },
    },
    same: {
      first: { time: 0.72, cpu: 1.86, memory: 146 },
      repeat: { time: 0.58, cpu: 1.38, memory: 106 },
    },
  },
];
