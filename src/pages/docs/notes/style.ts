import type { Notes } from ".";

export default {
  "use-inc-dec": {
    checks: [
      "`x += 1` and `x -= 1` on a variable, a field, or an element of a map or slice, such as `m[k] += 1`.",
    ],
    rewrite: "`x += 1` becomes `x++` and `x -= 1` becomes `x--`.",
  },
  "no-blank-range-value": {
    checks: [
      "`for i, _ := range`, `for _ = range` and `for _, _ = range`, whatever the loop goes over.",
      "`for _, v := range` is not flagged, since the loop cannot get the value without the `_`.",
    ],
    rewrite: "`for i, _ := range list` becomes `for i := range list`. `for _ = range list` and `for _, _ = range list` become `for range list`. The fix is not offered when a comment is in the part that goes.",
  },
  "no-redundant-var-declarations": {
    checks: [
      "`var` declarations with a type and its zero value: `0`, `\"\"`, `false` or `nil`.",
      "`var` declarations whose value has the same type without it: a literal such as `10` for an `int`, `T{}`, `&T{}`, `make(T)`, `T(x)`, or a variable or a function call of the package.",
      "A type that says something new is left alone, as in `var ratio float64 = 1`, `var v any = 0` or `var r io.Reader = os.Stdin`.",
      "Constants, `var _ I = T{}` and declarations of several names are not checked. What comes from another package is left alone when Serenity cannot tell its type, as in `var mode os.FileMode = 0` or `var file *os.File = os.Stdin`.",
    ],
    rewrite: "`var total int = 0` becomes `var total int`, and `var limit int = 10` becomes `var limit = 10`. The fix is not offered when a comment is in the part that goes.",
  },
  "no-superfluous-else": {
    checks: [
      "An `else` after a block that ends with `return`, `break`, `continue`, `goto`, `panic`, or a call such as `os.Exit` and `log.Fatal`.",
      "In a chain of `else if`, only the last `else` is reported, and only when all the blocks above it leave.",
      "A block that ends with another `if` or with a `switch` is left alone, also when all the branches of that one leave.",
      "With `keepScope`, an `else` at the end of its block is still reported, since no code comes after it.",
    ],
    rewrite: "Removes the `else` and its braces, and puts its code after the `if`, one level to the left. The fix is not offered when a name could then mean something else: the `else` uses a variable that its `if` declares, or declares one that the block has already or that has more code after it. It is not offered either when a comment is between the two blocks, or when the `if` has a label.",
  },
  "no-single-case-switch": {
    checks: [
      "A `switch` or a type switch with one `case` that has one value or one type. A `switch` without a value counts too.",
      "A `case` with several values is left alone, since the condition of the `if` would be longer. So is a `switch` with a `case` and a `default`, and a `case` with nothing in it.",
      "A `case` with a `break` for the `switch` is left alone, since an `if` cannot be left like that.",
      "A `select` with one `case` is not checked.",
    ],
    rewrite: "Changes only the lines of the `switch` and the `case`: they become `if n == 1 {`, or `if s, ok := v.(string); ok {` for a type switch. The fix is not offered when a comment is between the two lines, or when the value is a struct or a list, as in `case Point{1, 2}`. For a type switch, it is not offered with `case nil`, with a statement before the value, or when the `case` uses the name `ok`.",
  },
  "no-useless-break": {
    checks: [
      "A `break` without a label at the end of a `case` or a `default`, in a `switch`, a type switch or a `select`.",
      "A `break` with no other code in its `case` is left alone, since it says that there is nothing to do. It is reported only in a `select` at the end of a loop, where it looks like a way to end the loop.",
      "A `break` inside an `if` is left alone, also at the end of the `case`.",
    ],
    caveats: [
      "In a loop, look at the code before you use `--unsafe`. When the `break` was there to end the loop, the fix removes it and the loop still goes on.",
    ],
    rewrite: "Removes the `break` and the empty lines before it. In a loop, the fix needs `--unsafe`. It is not offered when a comment comes after the `break` on its line. A comment above it stays.",
  },
  "no-useless-fallthrough": {
    checks: [
      "A `case` with nothing but a `fallthrough`, when a `case` comes after it. When several come one after the other, each of them is reported.",
      "A `case` that falls into the `default` is left alone, since the `default` has no list for its values. So is a `default` that falls into a `case`.",
      "With a comment in the `case`, or between it and the next one, both are left alone, since the comment can be about only one of them.",
      "A `switch` without a value is left alone, since its conditions can be easier to read one by one.",
    ],
    rewrite: "Puts the values of both in one `case`, as in `case 1, 2:`. A list that gets longer than about 100 characters goes on in a new line.",
  },
  "no-useless-return": {
    checks: [
      "A `return` as the last statement of a function, a method or a function literal without results, also when no other code is in it.",
      "A `return` inside an `if`, a `case` or a loop is left alone, also at the end of the function.",
      "In a function with named results, the `return` at the end is needed, so it is left alone.",
      "A `return` right after a call such as `os.Exit` is reported too. One that comes after another `return` is left to [no-unreachable-code](/docs/rules/no-unreachable-code).",
    ],
    rewrite: "Removes the `return` and the empty lines before it. The fix is not offered when a comment comes after the `return` on its line. A comment above it stays.",
  },
  "use-default-last": {
    checks: [
      "A `default` with a `case` after it, in a `switch` or a type switch.",
      "A `default` that ends with a `fallthrough`, or that the `case` before it falls into, is left alone, since it cannot be in another place.",
      "The `default` of a `select` is not checked.",
    ],
    rewrite: "Moves the `default` after the last `case`, with its code and the comments in it. The fix is not offered when a comment is right before or after the `default`, or at the end of the `switch`, since it can be about another `case`.",
  },
  "use-early-return": {
    checks: [
      "An `if` whose `else` leaves, when its own block does not. An `else` leaves with `return`, `break`, `continue`, `goto`, `panic`, or a call such as `os.Exit`, `log.Fatal` or `runtime.Goexit`.",
      "An `else` after a block that leaves too is left to [no-superfluous-else](/docs/rules/no-superfluous-else), and an `if` with nothing in it to [no-empty-blocks](/docs/rules/no-empty-blocks).",
      "In a chain of `else if`, only the last `if` is reported, and only when all the blocks above it leave.",
      "An `if` is left alone when its `else` has more lines than its own block, and a block inside, such as a loop. So is one with a condition such as `a && (b || c)`, since the opposite is harder to read.",
      "With `max`, an `if` without an `else` is reported only as the last statement of a function or of a loop, and not at the end of a `case` or of another `if`.",
    ],
    rewrite: "Writes the opposite condition, puts the code of the `else` in the `if`, and moves the code of the `if` after it, one level to the left. With `max`, the `if` gets a `return` or a `continue`. The fix is not offered when a name could then mean something else: the code uses a variable that the `if` declares, or declares one that the block has already or that has more code after it. It is not offered either when a comment is above the `if` or between its two blocks, when the `if` has a label, or when a struct or a list is written in the condition.",
  },
  "use-switch-default": {
    checks: [
      "A `switch` or a type switch with two or more cases and no `default`, also one without a value. One with a single `case` is left alone.",
      "A `switch` is left alone when every `case` leaves, since the code after it is then for the other values. A `case` leaves with `return`, `panic`, `continue`, a call such as `os.Exit`, or a `break` with the label of a loop.",
      "A `default` with nothing in it is enough.",
      "A `select` is not checked.",
    ],
    caveats: [
      "Serenity does not check types, so a `switch` with a `case` for every value of a type is reported too.",
    ],
  },
  "use-any": {
    checks: [
      "Every `interface{}`, also in a conversion, in a type switch, or as the constraint of a type parameter.",
      "One with a comment between its braces is left alone, since the comment can say what the type is for.",
      "It is left alone where the code declares another `any`: a type of the package, or a variable, a parameter or a type parameter of the function.",
      "`any` came with Go 1.18. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.18 or later.",
    ],
    rewrite: "`interface{}` becomes `any`. The type stays the same.",
  },
  "use-new": {
    checks: [
      "A variable that is declared with a value, and whose only use is its address, as in `&timeout`, in the next statement or after the declarations of other variables. The address goes to a variable, a field, an element, a channel or a result.",
      "An address that a function gets is left alone, as in `load(&count)`, since the function can change the variable. One in an `append` is reported.",
      "A variable is left alone when its value is a struct or a list that is written out, since `&User{}` needs no `new`. So is one whose value comes from `make` or takes several lines.",
      "A function that only returns the address of its parameter is reported too, as in `func ptr(n int) *int { return &n }`. An exported one is left alone when other packages can import it, since code for an older version of Go can need it.",
      "`new` takes a value since Go 1.26. The version that counts is the one in the `//go:build` line of the file, or else the one in the `go.mod`.",
    ],
    rewrite: "Removes the variable, and writes `new` with its value in place of the address. A type goes along: `var size int64 = 5` becomes `new(int64(5))`. The fix is safe for a literal, and when neither the value nor the code around the address calls a function that may change something. Otherwise it needs `--unsafe`. It is not offered for a function, since its calls have to change too, or when a comment is in the part that goes.",
  },
  "no-redundant-build-tags": {
    checks: [
      "Old `// +build` lines below a `//go:build` line. They are left alone when the `go.mod` has a version before Go 1.17, which reads only the old ones.",
      "A system or an architecture that the file name has already, as in `//go:build linux` in `disk_linux.go` or `//go:build arm64` in `sum_arm64_test.go`.",
      "A version of Go that the `go.mod` has already, as in `//go:build go1.22` in a module for Go 1.24. A module for a version before Go 1.21 is left alone, since an older Go can build it too.",
      "A part of a line is reported too: in `disk_linux.go`, `//go:build linux && cgo` needs only `cgo`.",
      "Serenity looks at the files of every system, not only at those of the system that it runs on.",
    ],
    rewrite: "Removes the line, or writes the part of it that is still needed, as in `//go:build cgo`. The fix needs `--unsafe` for a version before Go 1.22 in a module for Go 1.22 or later.",
  },
  "no-redundant-test-main-exit": {
    checks: [
      "`os.Exit(m.Run())` as the last statement of `TestMain`, in a test file. The result can also be in a variable, as in `code := m.Run()` and later `os.Exit(code)`.",
      "When something else uses that variable, as in `if code == 0 { … }`, the call is left alone.",
      "An `os.Exit` with another value is left alone, such as `os.Exit(1)`. So is one in another place, such as in an `if`.",
      "The test program exits with the result of `m.Run` since Go 1.15. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.15 or later.",
    ],
    rewrite: "Leaves `m.Run()` without the variable and without the `os.Exit`. The `os` import goes too when nothing else in the file uses it. The fix needs `--unsafe` when `TestMain` has a `defer`. It is not offered when a comment is in the part that goes, or about the `os` import.",
  },
  "use-slices-concat": {
    checks: [
      "A new slice that takes in two or more others, each with an `append` such as `append(names, more...)`: in one expression, or in the statements right after its declaration.",
      "The new slice starts as `[]string{}`, `[]string(nil)`, `var names []string` or `make([]string, 0)`. With a capacity it is left alone, since more elements can follow, unless that is the length of all the others, as in `len(a)+len(b)`.",
      "It is left alone when one of these statements takes in a single element, as in `append(names, \"all\")`.",
      "It is left alone too when a later slice comes from a function that may change something, as in `append(names, next()...)`, since `slices.Concat` would copy the first one after that call.",
      "`slices.Concat` came with Go 1.22. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.22 or later.",
    ],
    caveats: [
      "Serenity does not check types. A new `[]byte` is left alone when one of the others can be a string, which `append` takes and `slices.Concat` does not.",
    ],
    rewrite: "Writes `slices.Concat(a, b)`, or `names := slices.Concat(a, b)` in place of the statements. The `slices` import is added when it is missing. The fix is safe when the new slice is nil at the start, as in `[]string(nil)` and `var names []string`. For the others it needs `--unsafe`. It is not offered when Serenity cannot tell that all the slices have the type of the new one, when a comment is in the part that goes, or when `slices` is the name of something else.",
  },
  "use-slices-sort": {
    checks: [
      "`sort.Ints`, `sort.Strings`, `sort.Float64s`, and the functions that tell whether a list is sorted, such as `sort.IntsAreSorted`.",
      "`sort.Slice`, `sort.SliceStable` and `sort.SliceIsSorted`, when the function in the call uses `i` and `j` only for the elements of the list. With `ages[i] < ages[j]` for a list of names the call is left alone, since a function for `slices` gets two elements, and not their places.",
      "`sort.Sort`, `sort.Stable` and `sort.IsSorted` with a type such as `sort.IntSlice`, or with a slice type of the package that is not exported, as in `sort.Sort(byName(users))`. Other types are left alone, since their `Swap` can do more, and so is `sort.Reverse`.",
      "`sort.Search` and the functions like it are not checked.",
      "The package `slices` came with Go 1.21. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.21 or later.",
    ],
    rewrite: "`sort.Ints(list)`, `sort.Sort(sort.IntSlice(list))` and a `sort.Slice` that only compares `list[i] < list[j]` become `slices.Sort(list)`. The functions that tell whether a list is sorted become `slices.IsSorted(list)`. The `slices` import is added when it is missing, and the `sort` import goes when nothing else in the file uses it. Any other order is reported without a fix, since you have to write another function for it. The fix is not offered either when a comment is in the part that goes or about the `sort` import, or when `slices` is the name of something else.",
  },
  "no-redundant-format": {
    checks: [
      "Calls with a text that is written out and has no `%`, and with no values to put into it. The functions are `Sprintf`, `Printf`, `Fprintf` and `Appendf` of `fmt`, `Printf`, `Panicf` and `Fatalf` of `log` or of a `*log.Logger`, `Errorf`, `Fatalf`, `Logf` and `Skipf` of a test, and `Logf` of `runtime/trace`.",
      "`fmt.Sprint` with nothing but a text that is written out is reported too, also when the text has a `%`.",
      "`fmt.Errorf` is left to [use-errors-new](/docs/rules/use-errors-new).",
      "A text with a `%` is left alone, also with `%%`. So is one in a variable or a constant, as in `fmt.Printf(usage)`, since it can have a `%`.",
    ],
    caveats: [
      "Serenity does not check types. A logger or a test is left alone when the package does not show its type, and so is a test in a field, as in `s.t.Errorf(\"no user\")`.",
    ],
    rewrite: "The function loses its `f`: `fmt.Printf(\"done\")` becomes `fmt.Print(\"done\")`, and `t.Errorf(\"no user\")` becomes `t.Error(\"no user\")`. `fmt.Sprintf(\"done\")` and `fmt.Sprint(\"done\")` become the text, and the `fmt` import goes when nothing else in the file uses it. The fix is not offered in a test when the text ends with a line break, since `t.Error` would print an empty line after it. For `Sprintf` and `Sprint` it is not offered in a `case`, as the key of a map or as a statement of its own, or when a comment is in the part that goes or about the `fmt` import.",
  },
  "no-padded-blocks": {
    checks: [
      "Empty lines after the `{` and before the `}` of a function, an `if`, an `else`, a loop, a `switch` or a `select`. The start and the end of a block are two issues.",
      "A comment counts as code, so an empty line between the `{` and a comment is reported. One after a `//` comment on the line of the `{` is reported too.",
      "Empty lines after a `case`, or between two of them, are left alone. So are those in types, in groups such as `const (…)`, and between the values of a slice, a map or a struct.",
      "After a header of several lines, the empty line is left alone when the last line of the header is as far to the right as the code. It shows where the code starts.",
      "A block with nothing but empty lines is left alone.",
    ],
    rewrite: "Removes the empty lines at the start and at the end of the block. Comments stay.",
  },
  "no-multiline-if-init": {
    checks: [
      "The statement before the `;` of an `if`, when it takes more than one line: a call with a struct, a function literal or arguments on several lines, for example.",
      "The condition can take several lines.",
      "An `else if` is left alone, since there is no place above it for the statement.",
      "The headers of `switch` and `for` are not checked.",
    ],
  },
  "no-nested-structs": {
    checks: [
      "Fields of a declared type whose own type is a struct without a name, also behind a pointer, a slice, an array, a map or a channel, as in `Routes []struct{ Path string }`. Each level is reported.",
      "`struct{}` is left alone, as in `done chan struct{}`.",
      "A struct with a lock in it, such as a `sync.Mutex`, is left alone, since it shows what the lock is for.",
      "Structs without a name in variables, parameters and results are left alone, such as those of a table test. So is a field with the name `_`.",
    ],
    caveats: [
      "A lock inside a type of another package, such as `singleflight.Group`, is not known, since Serenity does not check types.",
    ],
  },
  "use-map-style": {
    checks: [
      "Empty maps, also one with a size of `0`, as in `make(map[string]int, 0)`. The style `make` allows that one too.",
      "A map with values or with another size is left alone, such as `make(map[string]int, len(words))`.",
      "A type with a name is left alone, as in `Labels{}` or `make(Labels)`, since the name does not say that it is a map.",
      "`var counts map[string]int` is left alone, since it makes no map. So is `&map[string]int{}`, since `&` does not work with `make`.",
      "Without `style`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    rewrite: "With `make`, `map[string]int{}` becomes `make(map[string]int)`. With `literal`, `make(map[string]int)` and `make(map[string]int, 0)` become `map[string]int{}`. The fix is not offered when a comment is in the part that goes.",
  },
  "use-slice-style": {
    checks: [
      "Empty slices: `[]string{}`, `make([]string, 0)` and `make([]string, 0, 0)`.",
      "A slice with values, a length or a capacity is left alone, such as `make([]string, 0, len(words))`.",
      "A type with a name is left alone, as in `IDs{}`, since the name does not say that it is a slice.",
      "`var list []string` is left alone with each style, since it makes no slice. So is `&[]string{}`.",
      "Without `style`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    rewrite: "With `make`, `[]string{}` becomes `make([]string, 0)`. With `literal`, `make([]string, 0)` becomes `[]string{}`. With `nil`, there is no fix. The others are not offered when a comment is in the part that goes.",
  },
  "use-param-type-style": {
    checks: [
      "Parameters of functions, methods, function literals, function types and the methods of interfaces. For results, use [use-result-type-style](/docs/rules/use-result-type-style).",
      "With `short`, parameters with the same type that come one after the other on a line are reported, once for the group. A parameter on a line of its own can have its type.",
      "Types are compared as they are written, so `any` and `interface{}` are two types.",
      "Parameters without a name are left alone. Type parameters are not checked.",
      "Without `style`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    rewrite: "With `short`, `(width int, height int)` becomes `(width, height int)`. With `full`, `(width, height int)` becomes `(width int, height int)`. With `short`, the fix is not offered when a comment is in the part that goes, and with `full` when the type has a comment or takes several lines.",
  },
  "use-result-type-style": {
    checks: [
      "Results with a name, of functions, methods, function literals, function types and the methods of interfaces. Results without a name, as in `(int, int)`, are left alone.",
      "With `short`, results with the same type that come one after the other on a line are reported, once for the group. A result on a line of its own can have its type.",
      "Types are compared as they are written, so `any` and `interface{}` are two types.",
      "For parameters, use [use-param-type-style](/docs/rules/use-param-type-style).",
      "Without `style`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    rewrite: "With `short`, `(low int, high int)` becomes `(low, high int)`. With `full`, `(low, high int)` becomes `(low int, high int)`. With `short`, the fix is not offered when a comment is in the part that goes, and with `full` when the type has a comment or takes several lines.",
  },
} satisfies Record<string, Notes>;
