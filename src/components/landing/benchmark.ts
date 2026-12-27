// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 52152222661, 2026-12-27). Rerun it rather than editing these.
export const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    defaults: {
      first: { time: 0.030, cpu: 0.10, memory: 46 },
      repeat: { time: 0.005, cpu: 0.01, memory: 15 },
    },
    same: {
      first: { time: 0.030, cpu: 0.10, memory: 47 },
      repeat: { time: 0.005, cpu: 0.01, memory: 15 },
    },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    defaults: {
      first: { time: 2.310, cpu: 8.79, memory: 414 },
      repeat: { time: 2.300, cpu: 8.74, memory: 418 },
    },
    same: {
      first: { time: 0.119, cpu: 0.34, memory: 70 },
      repeat: { time: 0.120, cpu: 0.33, memory: 70 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    defaults: {
      first: { time: 9.396, cpu: 34.70, memory: 1072 },
      repeat: { time: 0.680, cpu: 1.91, memory: 138 },
    },
    same: {
      first: { time: 0.591, cpu: 1.52, memory: 149 },
      repeat: { time: 0.476, cpu: 1.11, memory: 110 },
    },
  },
];

/** A time in seconds, as people read it: 4 ms, 2.03 s. */
export const readableTime = (seconds: number) =>
  seconds < 1 ? `${Math.round(seconds * 1000)} ms` : `${seconds.toFixed(2)} s`;
