// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 52137495801, 2026-12-27). Rerun it rather than editing these.
export const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    defaults: {
      first: { time: 0.031, cpu: 0.11, memory: 47 },
      repeat: { time: 0.005, cpu: 0.01, memory: 15 },
    },
    same: {
      first: { time: 0.030, cpu: 0.10, memory: 47 },
      repeat: { time: 0.004, cpu: 0.01, memory: 15 },
    },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    defaults: {
      first: { time: 2.189, cpu: 8.34, memory: 420 },
      repeat: { time: 2.193, cpu: 8.41, memory: 414 },
    },
    same: {
      first: { time: 0.118, cpu: 0.35, memory: 68 },
      repeat: { time: 0.117, cpu: 0.35, memory: 68 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    defaults: {
      first: { time: 10.734, cpu: 39.85, memory: 1057 },
      repeat: { time: 0.734, cpu: 2.10, memory: 137 },
    },
    same: {
      first: { time: 0.643, cpu: 1.68, memory: 150 },
      repeat: { time: 0.513, cpu: 1.24, memory: 104 },
    },
  },
];

/** A time in seconds, as people read it: 4 ms, 2.03 s. */
export const readableTime = (seconds: number) =>
  seconds < 1 ? `${Math.round(seconds * 1000)} ms` : `${seconds.toFixed(2)} s`;
