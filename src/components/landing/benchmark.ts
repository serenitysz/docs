// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 52366335271, 2026-12-28). Rerun it rather than editing these.
export const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    defaults: {
      first: { time: 0.045, cpu: 0.16, memory: 46 },
      repeat: { time: 0.006, cpu: 0.01, memory: 15 },
    },
    same: {
      first: { time: 0.050, cpu: 0.18, memory: 49 },
      repeat: { time: 0.006, cpu: 0.01, memory: 15 },
    },
    all: {
      first: { time: 0.074, cpu: 0.27, memory: 55 },
      repeat: { time: 0.008, cpu: 0.02, memory: 15 },
    },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    defaults: {
      first: { time: 2.884, cpu: 11.09, memory: 416 },
      repeat: { time: 2.854, cpu: 11.01, memory: 418 },
    },
    same: {
      first: { time: 2.873, cpu: 11.06, memory: 412 },
      repeat: { time: 2.868, cpu: 11.01, memory: 412 },
    },
    all: {
      first: { time: 3.314, cpu: 12.84, memory: 528 },
      repeat: { time: 3.316, cpu: 12.84, memory: 531 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    defaults: {
      first: { time: 13.592, cpu: 50.69, memory: 1062 },
      repeat: { time: 0.974, cpu: 2.84, memory: 138 },
    },
    same: {
      first: { time: 3.472, cpu: 12.28, memory: 435 },
      repeat: { time: 0.603, cpu: 1.53, memory: 106 },
    },
    all: {
      first: { time: 4.061, cpu: 14.38, memory: 554 },
      repeat: { time: 0.738, cpu: 1.73, memory: 114 },
    },
  },
];

/** A time in seconds, as people read it: 4 ms, 2.03 s. */
export const readableTime = (seconds: number) =>
  seconds < 1 ? `${Math.round(seconds * 1000)} ms` : `${seconds.toFixed(2)} s`;
