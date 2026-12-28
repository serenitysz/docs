import type { Notes } from ".";

export default {
  "max-cognitive-complexity": {
    checks: [
      "Functions and methods. The code in a function literal counts for the function around it, one level deeper.",
      "A `select` counts like a `switch`. An `else` and an `else if` count 1 at any depth, and a `case` does not count.",
      "`a && b && c` counts 1, and `a && b || c` counts 2: each change between `&&` and `||` adds 1.",
      "A `goto` counts 1, and so does a `break` or a `continue` with a label. A function that calls itself has 1 more.",
      "A function literal in a package-level variable, as in `var handle = func() { … }`, is not checked.",
    ],
  },
  "max-cyclomatic-complexity": {
    checks: [
      "Functions and methods. The code in a function literal counts for the function around it.",
      "An `else if` counts as an `if`. A `case` with several values counts once, and the cases of a `select` and of a type switch count too.",
      "An `else`, a `default` and the `switch` itself do not count, since they add no path.",
      "Nested code counts the same as other code. For a number that grows with each level, see [max-cognitive-complexity](/docs/rules/max-cognitive-complexity).",
      "A function literal in a package-level variable, as in `var handle = func() { … }`, is not checked.",
    ],
  },
  "max-exported-structs": {
    checks: [
      "Exported types that the file declares with `struct`, also generic ones and aliases such as `type Point = struct{ X, Y int }`. The issue is at the `package` clause.",
      "A type made from another one, as in `type Admin User`, does not count. Neither does an interface, or a slice of structs.",
      "Package `main` and test files are not checked, since other packages cannot import them.",
    ],
  },
  "max-file-lines": {
    checks: [
      "Every line counts: the license, the imports, comments and blank lines too. The issue is at the `package` clause.",
      "With `comments` in `skip`, no line of a comment counts, not even the blank ones in it. A line with code and a comment still does.",
      "With `blank-lines` in `skip`, the blank lines in comments and in raw strings do not count either.",
      "Test files are checked. To leave them out, turn the rule off [for them](/docs/configuration#overrides).",
    ],
  },
  "max-func-lines": {
    checks: [
      "Function and method declarations longer than `max` lines, counted from `func` to the closing brace.",
      "Blank lines and comments inside the function count, unless they are in `skip`. The doc comment above does not count.",
      "With `comments` in `skip`, no line of a comment counts, not even the blank ones in it. A line with code and a comment still does.",
      "With `blank-lines` in `skip`, the blank lines in comments and in raw strings do not count either.",
      "The lines of a function literal count for the function around it. One in a package-level variable, as in `var handle = func() { … }`, is not checked.",
    ],
  },
  "max-func-statements": {
    checks: [
      "Functions and methods. An `if`, a loop, a `switch` and a `select` count 1 each, and so does each statement inside them.",
      "An `else`, an `else if` and a `case` do not count, but the statements in them do. In `if err := save(); err != nil`, the first part does not count.",
      "The statements of a function literal count for the function around it, so a test with many subtests can go over the limit.",
      "A function literal in a package-level variable, as in `var handle = func() { … }`, is not checked.",
      "The length of the code makes no difference. To limit its lines, use [max-func-lines](/docs/rules/max-func-lines).",
    ],
  },
  "max-line-length": {
    checks: [
      "Every line in the file, including comments and strings.",
      "Length is measured in characters: an accented letter counts as 1, and a tab as `tabWidth`. The line ending does not count.",
      "What nobody can break is left alone: an import whose path goes over the limit, a directive such as `//go:generate`, and a `//` comment on its own line that is only too long because of a URL, or another word that fits in no line.",
      "A long URL in a string, or in a comment after code, is flagged. `allow` looks at the whole line, so with `https?://` every line that has a URL can be longer.",
      "The issue covers the part past the limit: its column is the first one over it.",
    ],
  },
  "max-nesting": {
    checks: [
      "Each `if`, `for`, `switch` and `select` that is one level too deep. Those inside it are not reported again.",
      "An `else if` is as deep as its `if`, and a `case` is not a level of its own.",
      "A function literal starts again at the first level, so the code around a handler or a subtest does not count.",
    ],
  },
  "max-results": {
    checks: [
      "Functions and methods. Each name counts, so `(x, y int, err error)` has three results: the error is one of them.",
      "Function literals, function types and the methods of interfaces are not checked.",
      "The methods `RGBA` and `Decompose` are left alone, since `image/color` and `database/sql` ask for their four results.",
    ],
  },
  "min-comment-density": {
    checks: [
      "Files that declare something: one with only a `package` clause and imports is left alone. The issue is at the `package` clause.",
      "Every comment counts: the license, a `//go:build` line and commented-out code too.",
      "A line with code and a comment counts as one with a comment. The percentage is rounded down.",
      "Test files are checked. To leave them out, turn the rule off [for them](/docs/configuration#overrides).",
    ],
  },
} satisfies Record<string, Notes>;
