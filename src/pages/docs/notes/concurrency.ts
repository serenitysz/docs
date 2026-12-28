import type { Notes } from ".";

export default {
  "no-atomic-assign": {
    checks: [
      "The result of an `Add`, `And`, `Or` or `Swap` function of `sync/atomic` that goes to the variable which the call changes, as in `x = atomic.AddInt64(&x, 1)`.",
      "A result that goes to another variable is left alone.",
      "`Load` functions, and the methods of types such as `atomic.Int64`, are not checked.",
    ],
    rewrite: "`x = atomic.AddInt64(&x, 1)` becomes `atomic.AddInt64(&x, 1)`. The fix is only offered for the `Add` functions: the others return the value from before, which the code may want. It is not offered either when the statement assigns several values, or has a call on its left side.",
  },
  "no-captured-results": {
    checks: [
      "Named results that the function literal of a `go` statement uses, when it or the code after it gives them a value. A `return x` after the `go` statement gives the result a value too.",
      "A function that waits is left alone: after the `go` statement it receives from a channel, loops over one, or calls a function with `wait` in its name, also in a `defer`. A `select` with more than one case does not count, since it can go on without the goroutine.",
      "A variable or a parameter of the goroutine can have the name of a result.",
      "Only function literals are checked: `go work(&err)` is left alone.",
    ],
    caveats: [
      "A wait inside a function with another name, such as `finish(done)`, is not seen.",
    ],
  },
  "no-sync-by-value": {
    checks: [
      "Parameters and receivers with a type of `sync`, such as `Mutex`, `WaitGroup` or `Once`, or of `sync/atomic`, such as `Int64`.",
      "A struct or an array of the package with one of them in it counts too, also when it is inside another struct, up to three structs deep.",
      "Pointers, slices, maps and channels are left alone, since a copy of those leads to the same lock.",
      "Assignments, results and the variables of a `range` are not checked. Neither are structs of other packages, such as `http.Server`, since Serenity does not see their fields.",
    ],
  },
  "no-waitgroup-go-misuse": {
    checks: [
      "A function literal given to `wg.Go` that calls `Done` of the same group.",
      "One that calls `panic` or a `Panic` function of `log`, unless it recovers.",
      "The function literals inside it are left alone, unless it defers them.",
      "A function with a name, as in `wg.Go(work)`, is not looked into.",
      "`wg.Go` came with Go 1.25. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.25 or later.",
    ],
  },
  "use-waitgroup-go": {
    checks: [
      "`wg.Add(1)` right before a `go` statement whose function literal starts with `defer wg.Done()` or ends with `wg.Done()`.",
      "`wg.Add(2)` right before two of them is reported too. So is the `wg.Add` for a loop that does nothing but start them, as in `wg.Add(len(urls))` before `for _, url := range urls`.",
      "A function literal with arguments is left alone, as in `go func(url string) { … }(url)`. A `go` statement reads them at once, and `wg.Go` would read them later.",
      "One that calls `panic` is left alone, since a function given to `wg.Go` must not do that. So is one with a `return` that calls `wg.Done()` only at its end.",
      "`wg.Go` came with Go 1.25. Nothing is reported when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.25 or later.",
    ],
    caveats: [
      "Serenity does not check types. When the package does not show that `wg` is a `sync.WaitGroup`, the code is left alone, as with a field of a struct of another package.",
    ],
    rewrite: "Removes the `wg.Add` and the `wg.Done()`, and `go func() { … }()` becomes `wg.Go(func() { … })`. The rest of the function stays as it is. The fix is not offered when a comment is in the part that goes.",
  },
} satisfies Record<string, Notes>;
