import type { Notes } from ".";

export default {
  "no-dot-imports": {
    checks: [
      "Every import written as `import . \"path\"`, including in test files.",
      "An entry of `allow` is one package. With `/...` at the end, as in `github.com/onsi/...`, it is also every package below it.",
    ],
  },
  "no-restricted-imports": {
    checks: [
      "Imports of the packages in `packages`, including in test files. `...` can also be in the middle: `example.com/.../store` is every package of `example.com` whose path ends in `/store`.",
      "When several entries match an import, the hint is that of the closest one: `log/slog` before `log/...`. An entry in both `packages` and `allow` is blocked.",
      "To allow only some packages, put `...` in `packages` and those in `allow`: `std`, your own module as `example.com/app/...`, and what you use from other modules.",
      "Without `packages`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    caveats: [
      "`std` is every path whose first part has no dot. The packages of a module called `app` count as the standard library too.",
    ],
  },
  "no-redundant-import-alias": {
    checks: [
      "Imports whose alias equals the last element of the path, such as `http \"net/http\"`.",
      "In the standard library a major version does not count: `rand \"math/rand/v2\"` is redundant and `v2 \"math/rand/v2\"` is not. Other paths that end in `/v2` or above are skipped, since the package may be named after either element.",
    ],
    caveats: [
      "Outside the standard library the package may declare a name other than the last path element, and removing the alias then breaks references. That is why the fix needs `--unsafe` there.",
    ],
    rewrite: "Deletes the alias. The fix is safe for standard library packages and unsafe for the others.",
  },
  "no-duplicate-imports": {
    checks: [
      "Each import of a package that the file has already, also in another `import` group. The first one is left alone.",
      "An import with `_` or `.` is left alone, since it has another use: `_` is for what the package does when the program starts, and `.` brings its names into the file.",
      "`import \"C\"` can come more than once, since each one has C code of its own.",
      "The whole path counts, so `math/rand` and `math/rand/v2` are two packages.",
    ],
  },
  "no-blank-imports": {
    checks: [
      "Imports with the name `_` and no comment that says why. The comment can be at the end of the line or in the line right above it.",
      "Blank imports in lines that follow each other count as one: only the first is reported, and a comment on it is enough for all of them.",
      "`embed` is left alone in a file with a `//go:embed` comment, and `unsafe` in one with `//go:linkname`, since these comments need the import.",
      "Package `main`, test files and files with `//go:build tools` are not checked.",
    ],
  },
} satisfies Record<string, Notes>;
