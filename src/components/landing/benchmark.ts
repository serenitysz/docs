// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 52135851023, 2026-12-27). Rerun it rather than editing these. That run measured everything and
// then failed the check of its issue counts, which were from before serenity#74 and #78.
export const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    defaults: {
      first: { time: 0.030, cpu: 0.10, memory: 47 },
      repeat: { time: 0.004, cpu: 0.01, memory: 15 },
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
      first: { time: 2.034, cpu: 7.81, memory: 429 },
      repeat: { time: 2.008, cpu: 7.66, memory: 399 },
    },
    same: {
      first: { time: 0.115, cpu: 0.35, memory: 70 },
      repeat: { time: 0.115, cpu: 0.35, memory: 67 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    defaults: {
      first: { time: 10.115, cpu: 37.62, memory: 1064 },
      repeat: { time: 0.696, cpu: 1.99, memory: 137 },
    },
    same: {
      first: { time: 0.596, cpu: 1.58, memory: 153 },
      repeat: { time: 0.483, cpu: 1.17, memory: 105 },
    },
  },
];

/** A time in seconds, as people read it: 4 ms, 2.03 s. */
export const readableTime = (seconds: number) =>
  seconds < 1 ? `${Math.round(seconds * 1000)} ms` : `${seconds.toFixed(2)} s`;
