import type { Notes } from ".";

export default {
  "no-defer-in-loop": {
    checks: [
      "`defer` statements inside a `for` or `range` loop.",
      "A `defer` after which the loop always ends, with a `return` or a `break` for example, is not flagged.",
      "A `defer` inside a function literal that is called in the loop is not flagged, so wrapping the body in a function is the usual fix.",
    ],
  },
  "use-context-first": {
    checks: [
      "Function and method declarations where a parameter of type `context.Context` (or `*context.Context`) is not first. Several contexts at the start of the list are fine.",
      "A parameter of `testing`, or of a type in `allow`, can come before the context, as in `func setup(t *testing.T, ctx context.Context)`. The whole type is compared, so `*sql.DB` does not allow `sql.DB`.",
      "Function literals, the methods of interfaces and renamed `context` imports are not checked.",
    ],
    caveats: [
      "The fix changes the function signature but not its callers or the interfaces it implements. Run `go build ./...` after applying it.",
    ],
    rewrite: "Moves every context to the front, or right after the parameters at the start that can come before it, and keeps the order of the others. The fix is not offered when a comment is in the parameter list, since nothing tells which parameter it is about.",
  },
  "no-bare-returns": {
    checks: [
      "A `return` without values in a function or function literal that has named results.",
      "With `max`, functions of up to that many lines can have them, counted from `func` to the closing brace. A function literal has its own lines.",
    ],
  },
  "no-magic-numbers": {
    checks: [
      "Integer and floating-point literals other than `0` and `1`, in any spelling: `1.0` and `0x00` are left alone too.",
      "Values in `const` declarations are left alone, since naming the number is the fix. So are the numbers in `allow`, however they are written: `100` also allows `1e2` and `0x64`.",
      "Numbers given to `strconv` functions, such as the base in `strconv.FormatInt(n, 10)`, to `time.Date`, and to `os.WriteFile`, `os.Mkdir`, `os.MkdirAll`, `os.Chmod`, `os.OpenFile`, `os.FileMode` and `fs.FileMode` are left alone. A calculation is not: the `8` in `strconv.Itoa(n * 8)` is flagged.",
      "`allowIn` is compared with the name as the code writes it, such as `time.Sleep` or `s.log.Info`. With `time.Sleep`, the `5` in `time.Sleep(5 * time.Second)` is left alone, but in `time.Sleep(wait(5))` only `wait` is compared.",
      "Numbers in `var` declarations, array sizes, indexes and test files are checked. To leave tests out, turn the rule off [for them](/docs/configuration#overrides).",
    ],
  },
  "no-repeated-strings": {
    checks: [
      "Strings in functions and methods, counted over the whole file. Each one is reported once, at the first place that counts.",
      "A string with a `%` is taken for a format, and one without a letter or a digit for a separator. The key in `{\"name\": 1}` does not count, but the one in `m[\"name\"]` does.",
      "Constants, struct tags and package-level variables are not checked.",
      "A logger is known by its name, as in `s.logger.With`, or by a method such as `Info` or `Error`. `panic` and `http.Error` are left alone too, since their text is for people.",
      "`allow` takes whole strings, not patterns. `allowIn` is compared with the name as the code writes it, such as `s.cache.Get`: in `load(key(\"name\"))`, only `key` is compared.",
    ],
    caveats: [
      "A logger with another name, as in `l.With(\"name\", name)`, is not known. Add it to `allowIn`.",
    ],
  },
  "use-slice-capacity": {
    checks: [
      "An empty slice, declared as `x := []T{}`, `x := make([]T, 0)` or `var x []T`, that the next `range` loop of the same block grows with `x = append(x, …)` exactly once per iteration.",
      "The loop must range over a parameter of the enclosing function whose length is known before the loop: a slice, an array, a map, a variadic parameter or a string.",
      "Slices appended to under a condition (filters), more than once per iteration, from a nested loop, or used before the loop are not flagged: their final length is not the loop's. Neither are those grown with `append(x, row...)`, whose final length is unknown.",
    ],
    caveats: [
      "Ranging over a string iterates runes, so `len(s)` can be more capacity than needed. It is never too little.",
    ],
    rewrite: "`[]T{}` becomes `make([]T, 0, len(X))` and `make([]T, 0)` gets `len(X)` as capacity. `var x []T` becomes `x := make([]T, 0, len(X))`, which is an unsafe fix: the slice is no longer nil when the loop runs zero times, and `x == nil` checks or JSON `null` output change.",
  },
  "max-params": {
    checks: [
      "Function and method declarations with more parameters than `max`. The receiver does not count.",
      "Each name counts, so `x, y int` is two parameters. A variadic parameter counts once.",
      "Function literals are not checked.",
    ],
  },
  "no-empty-structs": {
    checks: [
      "Type declarations of an empty struct, such as `type Config struct{}`.",
      "Inline uses such as `map[string]struct{}` and `chan struct{}` are not flagged.",
    ],
  },
  "use-const": {
    checks: [
      "`var` declarations initialized with a literal that are never changed anywhere in the package.",
      "Assignments, `++` and `--`, taking the address with `&` and method calls such as `x.Reset()` all count as changes, since a pointer method can modify the variable.",
      "Files that the run does not lint count too: excluded files, files over the size limit, the rest of the package when you check a single file, and assembly. A variable with a `//go:linkname` comment is skipped.",
      "A variable whose uses would not compile with a constant, such as `-x` for an unsigned type or a division by a value that is zero, is skipped.",
      "Short declarations such as `x := 5` and `var _ = v` are not checked.",
      "Variables whose type is an interface or a type parameter, such as `var x any = 5`, are skipped: no constant can have such a type.",
      "Exported package-level variables are skipped: another package can change them, and `go build -ldflags \"-X pkg.Version=…\"` can only set variables.",
    ],
  },
  "use-getter-return": {
    checks: [
      "Functions and methods whose name starts with the word `Get` or `get` and that return nothing, or only errors: `Get`, `getUser` and `Get2`, but not `Getaway`.",
      "A function that can give the value through a parameter is left alone. That is a pointer, a slice, a map, a channel, a function, `any`, a type whose name ends in `Writer`, or a parameter called `dst`, `dest` or `out`.",
      "Functions about the HTTP method `GET` are left alone: a handler that takes the `Context` of a web framework, and the method of a router, as in `Get(path string, h http.Handler)`.",
      "So are functions that return the error they are about: `GetError`, the method `Get` of a type such as `ParseError`, and `getCause(err error) error`.",
    ],
    caveats: [
      "Serenity does not check types. A function that gives the value through a parameter of another type, such as a map with a name of its own, is flagged.",
    ],
  },
  "no-unexported-returns": {
    checks: [
      "Exported functions, and exported methods of exported types, that have an unexported type of the package in their results. A pointer to it counts too, and so does a slice, an array, a map or a channel of it.",
      "Each function is reported once, for the first of these results.",
      "The result of a function type, as in `func() client`, and the argument of a generic type, as in `List[client]`, are left alone. So is a name for a type that others can name, as in `type reader = io.Reader`.",
      "Package `main` and test files are not checked, since other packages cannot import them.",
    ],
  },
  "no-unused-params": {
    checks: [
      "Parameters of functions, methods and function literals that the body never uses. Giving the parameter a new value counts as a use.",
      "A field, a label or another variable with the same name does not count as a use.",
      "Functions without a body are left alone, and so are those whose body is only a `panic`: their code is somewhere else, or still to come.",
      "Receivers and the methods of interfaces are not checked.",
    ],
    caveats: [
      "Serenity does not check types, so it also reports a parameter that is only there because an interface, or a type such as `http.HandlerFunc`, asks for it.",
    ],
  },
  "no-unused-receivers": {
    checks: [
      "Receivers that the method never uses. A new value with `=` counts as a use, but not one with `:=`, as in `c, err := load()`.",
      "A field, a label or another variable with the same name does not count as a use.",
      "Methods without a body are left alone, and so are those whose body is only a `panic`: their code is somewhere else, or still to come.",
      "`_` is left alone here, since [no-generic-receiver-names](/docs/rules/no-generic-receiver-names) reports it.",
      "A pattern in `allow` can match any part of the name: `self` also allows `myself`. Use `^` and `$` for the whole name.",
    ],
    rewrite: "`func (c *Client) Timeout()` becomes `func (*Client) Timeout()`. The fix is not offered when a comment is between the name and the type, or when the body has a line such as `c, err := load()`: without the receiver, `c` could get another type.",
  },
  "no-flag-params": {
    checks: [
      "A `bool` parameter of a function or a method whose body is only an `if` on it, such as `if short` or `if !short`. The second way can be the `else`, or the code after an `if` that always leaves, with a `return` for example.",
      "Each way must do more than one thing, besides what it returns. A loop or a `switch` is enough.",
      "One declaration, `defer` or call can come before the `if`. With more code around it, the function is left alone, since both ways share that code.",
      "A check such as `if !ok { return }`, and an `if` that only adds something, are left alone. So is a condition with more in it, as in `if short && n > 0`.",
      "Functions whose name starts with `Set` or `set` are left alone, since the parameter is the new value there. Function literals are not checked.",
    ],
  },
  "no-param-reassign": {
    checks: [
      "A parameter that gets a new value before the function reads the one from the caller, as in `ctx, cancel := context.WithCancel(context.Background())`.",
      "Once the function has read it, a new value is reported only when it uses no variable of the function, such as `10`, `time.Now()` or `make([]byte, 512)`. `nil` is left alone.",
      "A value that is made from the parameter is left alone, as in `name = strings.TrimSpace(name)` or `n += 2`.",
      "Defaults are left alone, as in `if limit == 0 { limit = 10 }`: an assignment in a block is not checked, and neither is one after a condition on the parameter.",
      "After a read, a parameter of type `error` can get any value. So can one that the code above changes, uses in a function literal, or takes the address of.",
    ],
  },
  "no-deep-exit": {
    checks: [
      "Calls of `os.Exit`, `syscall.Exit`, and the `Fatal` and `Panic` functions of `log`. `flag.Parse` counts too, and so does `flag.NewFlagSet` with `flag.ExitOnError`.",
      "`init`, and `main` in package `main`, can make these calls. So can `TestMain` and the examples in a test file, and the function literals in all of them.",
      "`panic` is not flagged, and neither are the methods of a logger, such as `logger.Fatal`.",
      "`allow` is compared with the name of the function or the method. It is for the function literals inside it too.",
    ],
  },
  "no-deferred-call-chains": {
    checks: [
      "A `defer` of the function that another call returns, as in `defer start()()` or `defer t.start()()`.",
      "`defer open().Close()` is not flagged, although `open` runs at once there too.",
      "The same chain without `defer`, or inside a function literal that is deferred, is left alone.",
    ],
  },
  "no-explicit-gc": {
    checks: [
      "Calls of `runtime.GC`, also after `go` or `defer`.",
      "A call is left alone when the same function measures the memory after it, with `runtime.ReadMemStats` or `pprof.WriteHeapProfile` for example.",
      "Test files are not checked, since a test can need a collection to see what is left after it.",
      "`debug.FreeOSMemory` and `debug.SetGCPercent` are not flagged.",
    ],
  },
  "no-insecure-urls": {
    checks: [
      "Strings that start with `http://` or `ws://` and have the name or the IP address of a public server.",
      "Hosts on this machine or its network are left alone: `localhost`, private IP addresses, names without a dot, and those that end in `.local`, `.internal`, `.lan`, `.home` or `.test`. So are those of examples, such as `example.com`.",
      "A URL that only names a format, such as `http://www.w3.org/2000/svg`, is left alone. So is one of something that has a signature of its own, such as a certificate.",
      "A URL in the middle of a text is left alone, and so is one whose host comes later, as in `\"http://\" + host`.",
      "Test files are not checked.",
    ],
    caveats: [
      "Serenity knows the names of formats only by some usual hosts, and by words such as `schema` and `xmlns`. Others are reported, such as `http://www.opengis.net/kml/2.2`: add them to `allow`.",
    ],
  },
  "no-unchecked-type-assertions": {
    checks: [
      "`x.(T)` where the code takes only one value, and `v, _ := x.(T)`.",
      "An assertion that the code has asked about is left alone: in the `case T` of a type switch on the same value, inside `if _, ok := x.(T); ok { … }`, and after `if _, ok := x.(T); !ok { return }`.",
      "`if v, _ := x.(*T); v != nil { … }` is left alone too, since the condition looks at the value.",
      "Test files are checked. To leave them out, turn the rule off [for them](/docs/configuration#overrides).",
    ],
  },
  "use-decimal-dates": {
    checks: [
      "Numbers in a call of `time.Date` that start with `0x`, `0b`, `0o` or `+`, or with a zero that changes their value, as in `010`.",
      "`07` and `00` are left alone, since they mean the same in decimal digits.",
      "Constants, variables and conversions such as `time.Month(010)` are not checked. Neither are other functions, such as `time.Unix`.",
    ],
    rewrite: "`0x7EA`, `0b11` and `0o7` become `2026`, `3` and `7`, and `+10` becomes `10`. A number such as `010` is reported without a fix, since nothing tells whether it should be 8 or 10.",
  },
  "use-cheap-operand-first": {
    checks: [
      "An operand that only looks at variables, such as `!done`, `n > 1` or `len(list) > 1`, after one that calls a slow function. Both are in the same chain of `&&` or of `||`.",
      "The slow functions are those of `strings`, `bytes`, `slices`, `maps` and `reflect` that can read a whole text or list, such as `Contains`, `Index`, `Equal`, `ToLower` or `DeepEqual`. `HasPrefix` and `HasSuffix` do not count, and neither do your own functions.",
      "An operand that can panic is left alone, since the call before it can be what makes it safe: a field, an element of a list, a division, or `a == b`, which panics with some interfaces.",
      "The order is left alone when a call that can change something would not always run any more, such as `next()` in `strings.Contains(next(), \"a\") && ok`.",
      "A comparison with `\"\"` is left alone, since the call before it ends at once with an empty text.",
    ],
  },
  "use-fmt-print": {
    checks: [
      "Calls of the builtins `print` and `println`, also in test files.",
      "A function, a variable or a parameter of your own with one of these names is left alone.",
      "Some packages cannot import `fmt`, since `fmt` needs them. That is why package `runtime` is left alone, and every file that imports `unsafe` or an `internal` package of the standard library.",
    ],
    caveats: [
      "A package that does not import `fmt` on purpose, for example to have no dependencies, is reported too.",
    ],
    rewrite: "`println(name)` becomes `fmt.Fprintln(os.Stderr, name)`, and `print(name)` becomes `fmt.Fprint(os.Stderr, name)`. The imports that are missing are added. The fix is safe when Serenity can tell that every value is a text, a whole number or a bool. It needs `--unsafe` for other values, and for a `print` with two values side by side that are not texts, since `fmt.Fprint` writes a space between them. It is not offered when a text in the call has a `%`, or when a `println` ends with a line break, since `go vet` can reject those. It is not offered either when `fmt` or `os` is the name of something else.",
  },
  "use-string-patterns": {
    checks: [
      "Texts that are written in the call, also in several parts with `+` between them. A variable, a constant or the result of a function is left alone.",
      "The name before the dot can be a package, a variable or a field: `log.Info` is for `log.Info(…)` and for `s.log.Info(…)`. An import with another name in the file is found too.",
      "`New` without a dot is for `New(…)`, and not for `errors.New(…)`. A field such as `mail.Send[0].Subject` is found when the struct is written in the call.",
      "A `\\n` in the code is a line break in the text that is compared. An expression can match any part of the text: use `^` and `$` for the whole of it.",
      "Without `patterns`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    caveats: [
      "Serenity does not check types, so it knows a method only by the name before the dot. When a logger has several names in your code, write each of them in `in`: `log.Info, logger.Info`.",
    ],
  },
} satisfies Record<string, Notes>;
