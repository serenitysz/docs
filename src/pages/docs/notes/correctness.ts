import type { Notes } from ".";

export default {
  "no-empty-blocks": {
    checks: [
      "Empty `{}` blocks: `if`, `else`, `switch`, `for {}`, and `for range` over a slice, array or map declared in the package.",
      "Empty functions and function literals are not flagged: an interface may ask for them, or a caller may want one that does nothing.",
      "Loops that work in their header, such as `for next() {}`, or that drain a channel, such as `for range events {}`, are not flagged.",
      "A block that holds a comment is not flagged. Neither is `select {}`, which blocks forever.",
      "Empty `case` clauses are not flagged.",
    ],
  },
  "no-ambiguous-returns": {
    checks: [
      "Functions with two or more unnamed results where more than `max` share a type.",
      "`error` results are ignored. Functions with named results are skipped.",
      "Types are compared as written: `[]int` and `[]string`, or `map[string]int` and `map[string]bool`, are different types. Generic instances, pointers, channels and function types count too.",
      "An interface or struct type with members never counts as a duplicate of another result.",
    ],
  },
  "no-bool-literal-compare": {
    checks: [
      "`==` and `!=` comparisons where one side is `true` or `false`.",
      "Operands that are interfaces are not flagged, since the comparison is needed there. Neither are results of functions from other packages, which may be interfaces: Serenity does not check types.",
    ],
    caveats: [
      "When Serenity cannot prove the operand is a plain `bool`, such as a named bool type, the fix is unsafe and needs `--unsafe`.",
    ],
    rewrite: "`x == true` and `x != false` become `x`. `x == false` and `x != true` become `!x`. The fix is safe when the operand is provably a `bool`: a comparison, or a variable declared as `bool`. Other operands get an unsafe fix.",
  },
  "no-basic-context-keys": {
    checks: [
      "Keys of `context.WithValue` with a type of the language, such as `string` or `int`. The key can be a literal, a conversion, or a constant, a variable, a field or the result of a function of the package.",
      "A key with a declared type is left alone, also when that type is a `string`, as in `type userKey string`.",
      "A key from another package, such as `http.MethodGet`, is left alone, and so is one of type `any`: Serenity cannot tell what type they have.",
      "The keys of `ctx.Value` are not checked.",
    ],
  },
  "no-unreachable-code": {
    checks: [
      "The first statement after one that always leaves: `return`, `break`, `continue`, `goto`, `panic`, or a call such as `os.Exit`, `log.Fatal`, `runtime.Goexit` and, in a test, `t.FailNow`.",
      "Also what comes after an `if`, a `switch` or a `select` whose branches all leave, after a `for` without a condition that no `break` ends, and after `select {}`.",
      "A `return` or a `panic` right after a call such as `os.Exit` is left alone, since the compiler asks for one there.",
      "A statement with a label is left alone, since a `goto` can lead to it.",
    ],
    caveats: [
      "Other functions that never return are not known, such as `t.Skip`, or one of yours that calls `os.Exit`.",
    ],
  },
  "no-exit-after-defer": {
    checks: [
      "Calls of `os.Exit`, `syscall.Exit` and `log.Fatal`, `log.Fatalf` or `log.Fatalln` that come after a `defer` in the same function. A function literal has its own `defer` statements.",
      "`panic`, `log.Panic` and `t.Fatal` are left alone, since what is deferred runs after them.",
      "A deferred `cancel`, `close`, `Done`, `Unlock` or `RUnlock` does not count, since it has no use when the program ends. Neither does a call that the function also makes by hand before it exits.",
      "A `defer` in an `if` counts, unless that block always leaves, with a `return` for example.",
    ],
  },
  "no-identical-branches": {
    checks: [
      "An `else` or an `else if` with the same code as the block right before it, and a `case` with the same code as another one of its `switch`.",
      "The code must be the same as it is written, with its comments. Two branches with a different comment are left alone.",
      "Empty branches are left alone, and so are cases that end with `fallthrough` and an `else if` that declares a variable.",
      "A `switch` without a value is not checked, since the order of its cases matters. Neither is a type switch, where the value has another type in each case.",
    ],
  },
  "no-identical-conditions": {
    checks: [
      "A condition that comes twice in a chain of `else if`, or in a `switch` without a value. It must be written in the same way: `a && b` and `b && a` are not the same.",
      "A condition with a call that can give another answer, such as `r.Scan()`, is left alone. So is one that comes again after such a call.",
      "Calls that only read count as the same answer: `len`, the functions of packages such as `strings`, and names such as `IsAdmin`, `HasNext` or `GetAge`. In test files, such a name is not enough.",
      "Two `if` statements one after the other are not compared, since the first one can change what the second asks.",
      "A `switch` with a value is not checked.",
    ],
  },
  "no-identical-operands": {
    checks: [
      "`==`, `!=`, `<`, `>`, `<=`, `>=`, `-`, `/`, `%`, `&`, `|`, `^` and `&^` with the same code on both sides, and an operand that comes twice in a chain of `&&` or `||`.",
      "`+`, `*`, `<<` and `>>` are left alone, since `n + n` and `n * n` have a use.",
      "Operands with a call that can give another value, such as `next() == next()`, are left alone.",
      "`f != f` is left alone for a floating-point number, since it asks whether the number is NaN. So is `v != v` when Serenity cannot tell the type, as with a field of a struct from another package.",
    ],
  },
  "no-invalid-dates": {
    checks: [
      "Numbers in a call of `time.Date` that no date or time has, such as month 13, day 31 in June or hour 24. A `nil` location is reported too.",
      "Only numbers and months such as `time.June` are checked. Variables and constants are left alone.",
      "29 February is fine in a leap year, and when the year is a variable. Second 60 is fine too, since a minute can have a leap second.",
      "Day 0 is left alone when the year or the month is a variable, as in `time.Date(year, month+1, 0, …)`: it gives the last day of the month before.",
      "`time.Date(0, 0, 0, 12, 30, …)` is left alone, since it is only a time.",
    ],
  },
  "no-invalid-struct-tags": {
    checks: [
      "Tags that are not made of `key:\"value\"` pairs with a space between them, and a key that comes twice in a tag.",
      "Two fields of a struct with the same name for `json`, `yaml`, `xml`, `toml`, `bson` or `cbor`. An attribute and an element of `xml` can have the same one, and so can `XMLName`.",
      "Options that do not exist, for `json`, `yaml`, `xml`, `toml`, `bson`, `mapstructure`, `url`, `asn1` and a few other keys. `omitzero` for `json` came with Go 1.24, and is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.24 or later.",
      "An unexported field with one of these keys, `json:\"-,omitempty\"`, and a `default` that is not a number or a bool when its field is one.",
      "The options of other keys, such as `validate` and `db`, are not checked.",
    ],
  },
  "no-recover-outside-defer": {
    checks: [
      "`defer recover()`, `defer log.Println(recover())`, and a `recover` in a function literal that is called at once without `defer`.",
      "A `recover` in a function that nothing in the package defers.",
      "An exported function is left alone when other packages can import it, since they can defer it. So is any function that the package stores or gives to another one.",
      "A function literal that is stored, returned or given to a function is left alone, since something else can defer it.",
    ],
  },
  "no-return-in-defer": {
    checks: [
      "Each `return` with a value in a function literal that `defer` calls.",
      "A `return` without a value is left alone, also when the function literal has named results.",
      "The function literals inside the deferred one are left alone, since its code can use what they return.",
      "`defer f.Close()` is not flagged.",
    ],
  },
  "no-unconditional-recursion": {
    checks: [
      "A function that calls itself, or a method that calls itself on the same receiver, when nothing before the call can leave: no `return`, `panic` or `os.Exit`.",
      "A call that does not always run is left alone: in an `if`, in a `switch`, in a loop that can end, or at the right of `&&` and `||`.",
      "`go f()` is left alone, and so is a call of the method on another value, such as `n.next.count()`.",
    ],
    caveats: [
      "A function that comes back to itself through another one is not seen. An example is `fmt.Sprint(c)` in the `String` method of `c`.",
    ],
  },
  "no-value-receiver-changes": {
    checks: [
      "A new value for the receiver or for one of its fields, with `=`, `+=` or `++` for example, in a method whose receiver is not a pointer.",
      "A method that uses the receiver after the change is left alone, such as one that returns the changed copy.",
      "Changes that reach the original are left alone: `c.names[0] = name` in a slice, or `c.next.total = 1` when `next` is a pointer.",
      "A field of a field, such as `c.size.width`, and the fields of an embedded struct are not checked.",
    ],
  },
  "no-wrong-marshal-receiver": {
    checks: [
      "`MarshalJSON`, `MarshalText`, `MarshalXML` and `MarshalYAML` with a pointer receiver.",
      "`UnmarshalJSON`, `UnmarshalText`, `UnmarshalXML` and `UnmarshalYAML` with a value receiver, when the method changes it or takes its address. One that writes to a map, or through a pointer in a field, is left alone.",
      "A type with a lock can keep its pointer receiver, since a value receiver would copy the lock.",
      "Other methods, such as `MarshalBinary` and `GobEncode`, are not checked.",
    ],
  },
  "no-redundant-bool-if": {
    checks: [
      "An `if` that returns `true`, with `return false` in its `else` or right after it. One that returns `false` first is reported too.",
      "An `if` and an `else` that give `true` and `false` to the same variable. An `if` without an `else` that only changes a variable, as in `if n > 1 { ok = true }`, is left alone.",
      "An `if` that gives `false` is left alone when its condition joins others with `&&` or `||`, since the opposite is harder to read.",
      "An `if` without an `else` is left alone right after another `if` with a `return`, so that the steps of a list of checks look the same.",
      "An `if` is left alone when a comment is in it or next to the `return` after it. So is one with a statement before its condition, or in a chain of `else if`.",
    ],
    rewrite: "Writes the condition, as in `return n > 1` or `ok = n > 1`, or the opposite of it, such as `n <= 1` or `!found`. When the condition is a call of a function of another package, the fix needs `--unsafe`, since Serenity does not check types. The fix is not offered when the condition has a type of its own, as in `type flag bool`, and the result has another one.",
  },
} satisfies Record<string, Notes>;
