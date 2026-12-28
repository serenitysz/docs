import type { Notes } from ".";

export default {
  "use-doc-comment-format": {
    checks: [
      "Comments above exported types, functions, methods, constants and variables that start with another word. For a type, `A`, `An`, `The` or `This` can come before the name.",
      "A comment on a group in parentheses, or at the end of a line, can say anything.",
      "Names without a comment are left alone, since [use-exported-comments](/docs/rules/use-exported-comments) reports them. Methods that everyone knows, such as `String`, `Error`, `Read` and `ServeHTTP`, can have any comment.",
      "Package `main`, test files and the methods of unexported types are not checked.",
      "`kinds` can also have `interface-methods`, for the methods of exported interfaces, and `unexported-type-methods`, which needs `methods` in the list too.",
    ],
  },
  "use-exported-comments": {
    checks: [
      "Exported types, functions, methods, constants and variables without a comment above them. One on the whole group is enough, and so is one at the end of the line of a constant or a variable.",
      "In a group of constants or variables, only the first one without a comment is reported.",
      "A comment that starts with `Deprecated:` does not count, and neither does one for a tool, such as `//go:noinline`.",
      "Methods that everyone knows, such as `String` and `Error`, need no comment. Package `main`, test files and the methods of unexported types are not checked.",
      "`kinds` can also have `interface-methods`, for the methods of exported interfaces, and `unexported-type-methods`, which needs `methods` in the list too.",
    ],
  },
  "use-package-comments": {
    checks: [
      "Packages without a comment in any of their files. The issue is in `doc.go`, or else in the file with the name of the package, or else in the first file.",
      "Comments on the `package` clause that do not start with `Package` and the name, such as a license. In package `main` they can say anything.",
      "Comments that start in the right way, but have blank lines between them and the clause.",
      "Test files are not checked, and a comment in one of them does not count. One in a file that the run leaves out, such as an excluded file, does count.",
    ],
    rewrite: "Removes the blank lines between the `package` clause and a comment above it that starts with `Package` and the name. The other two issues have no fix.",
  },
  "use-comment-spacing": {
    checks: [
      "Comments with a letter right after the `//` that are clearly a text for people: they start with `TODO`, `FIXME`, `XXX`, `HACK`, `BUG` or `NOTE`, or have at least three words in a row and do not look like code.",
      "Comments for tools are left alone, such as `//nolint`, `//export` and all those with a `:` in the first word, as in `//go:build`. So is code that is commented out, as in `//total := sum(prices)`.",
      "One or two words, as in `//not used`, are left alone too, since they can be code or be for a tool. In Chinese, Japanese and Korean one word is enough.",
      "`/*` comments are not checked, and neither is the C code above `import \"C\"`. A number or a sign can come right after the `//`, as in `//-----`.",
      "An entry of `allow` is compared with the start of the text after the `//`, in the same case: `mytool` is also for `//mytools`, but not for `//MyTool`.",
    ],
    rewrite: "Writes a space after the `//`. The rest of the comment stays as it is.",
  },
  "use-file-header": {
    checks: [
      "The text above the `package` clause of each file, test files included. The issue is at the first line.",
      "The pattern sees the text as it is written, with the `//` or the `/*` of the comments. The header can come after other comments, such as a `//go:build` line.",
      "For a header of several lines, write `\\n` between them: `^// Copyright \\d+ Acme\\n// All rights reserved\\.$`. It also matches a file with Windows line ends.",
      "Without `pattern`, the rule has nothing to check. That is a configuration error (exit code `2`), and so is an invalid expression.",
    ],
  },
} satisfies Record<string, Notes>;
