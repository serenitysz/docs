import type { Notes } from ".";

export default {
  "max-receiver-name-length": {
    checks: [
      "Method receivers whose name is longer than `max` characters.",
      "Only the length is checked. Unnamed receivers are skipped.",
    ],
  },
  "use-exported-name-pattern": {
    checks: [
      "Exported package-level functions, types, constants and variables, methods, and struct and interface fields whose name does not match `pattern`.",
      "Parameters and local declarations are not checked.",
      "Go test entry points in `_test.go` files (`TestX`, `BenchmarkX`, `FuzzX`, `ExampleX`) are skipped, since `go test` requires their names.",
      "The pattern is a Go regular expression and is not anchored. Use `^` and `$` to match the whole name.",
      "An invalid pattern is a configuration error (exit code `2`).",
    ],
  },
  "use-import-alias-pattern": {
    checks: [
      "Imports with an alias that does not match `pattern`, or that matches one of `deny`. `_` and `.` are not names, so they are left alone.",
      "Imports without an alias are not checked.",
      "An expression can match a part of the alias, so use `^` and `$` for the whole one: with `^v[0-9]+$` in `deny`, `v1` is flagged and `apiv1` is not.",
      "To only say what an alias cannot be, set `pattern` to `.`, which all of them match.",
      "An invalid expression is a configuration error (exit code `2`).",
    ],
  },
  "no-builtin-shadowing": {
    checks: [
      "Constants, variables, functions, types, parameters, results, receivers, type parameters and imports that have a name of the language, such as `new` or `string`.",
      "Fields, methods and labels are left alone: `s.len` hides nothing. So are the parameters of a function without a body, such as those of a method of an interface.",
      "`max`, `min` and `clear` came with Go 1.21. They are left alone when the `go.mod` has an older version, except in a file whose `//go:build` line asks for Go 1.21 or later.",
      "`allow` takes whole names, not patterns.",
    ],
  },
  "no-duration-unit-suffix": {
    checks: [
      "Constants, variables, parameters, results and fields of type `time.Duration`, or a pointer to it, whose name ends in a unit, such as `waitMs` or `pollMinutes`.",
      "The type comes from the declaration, or from a value such as `5 * time.Second`, `time.Duration(n)`, `time.Since(start)` or `flag.Duration(…)`. A variable with the result of another function is left alone.",
      "A name that is only a unit, such as `hours`, is left alone. So is one that ends in `Min`, which is often the lowest value.",
      "The names of functions are not checked.",
    ],
  },
  "no-generic-receiver-names": {
    checks: [
      "Methods whose receiver has the name `this`, `self` or `_`.",
      "Parameters can have these names.",
      "A receiver with any other name is not flagged when the method does not use it.",
    ],
    rewrite: "`func (_ *Client) Close()` becomes `func (*Client) Close()`, unless a comment is in the receiver. `this` and `self` are reported without a fix, since the new name is for you to choose.",
  },
  "no-repeated-package-name": {
    checks: [
      "Exported functions and package-level types whose name starts with that of the package, in any case, and goes on with another word: `order.OrderItem` or `order.OrderByID`.",
      "The name of the package alone, as in `order.Order`, is left alone. So is a longer word that starts with it, such as `order.Ordering`.",
      "Methods, fields, constants and variables are not checked.",
      "Package `main` and test files are not checked, since other packages cannot import them.",
    ],
  },
  "use-consistent-receiver-names": {
    checks: [
      "Receivers with another name than the one that most methods of the type have. When a type has two methods with two names, the first one is right.",
      "Only methods in the same file are compared.",
      "Receivers without a name are left alone. So are `_`, `this` and `self`, which [no-generic-receiver-names](/docs/rules/no-generic-receiver-names) reports.",
    ],
  },
  "use-error-naming": {
    checks: [
      "Package-level variables that get their value from `errors.New` or `fmt.Errorf`. The `errors` of another module, such as `github.com/pkg/errors`, counts too.",
      "Local variables are left alone. So are errors that are made in another way, such as `&ParseError{}` or `errors.Join(…)`.",
      "Renamed `errors` and `fmt` imports are not checked.",
    ],
  },
  "use-go-naming": {
    checks: [
      "Names of constants, variables, functions, types, methods, fields and parameters that have an underscore between two words or at the end. A name in capitals without an underscore, such as `TIMEOUT`, is not flagged.",
      "An underscore is fine at the start, as in `_field`, between two numbers, as in `v1_2`, and after a word of the language, as in `type_` and `len_`.",
      "Names that something else asks for are left alone: the methods of interfaces, tests such as `TestStore_open`, the aliases of imports, and functions with an `//export` comment for C.",
      "When [use-initialisms](/docs/rules/use-initialisms) is on, the name in the message follows it too: `HTTPStatus` for `HTTP_STATUS`, and not `HttpStatus`.",
    ],
  },
  "use-initialisms": {
    checks: [
      "Names with a usual initialism in mixed case, such as `Url`, `rowId` or `HttpServer`. One at the start of a name can be in lower case, as in `urlPath`.",
      "The usual ones are `ACL`, `API`, `ASCII`, `CPU`, `CSS`, `DNS`, `EOF`, `GUID`, `HTML`, `HTTP`, `HTTPS`, `ID`, `IDs`, `IP`, `JSON`, `LHS`, `QPS`, `RAM`, `RHS`, `RPC`, `SLA`, `SMTP`, `SQL`, `SSH`, `TCP`, `TLS`, `TTL`, `UDP`, `UI`, `UID`, `URI`, `URL`, `UTF8`, `UUID`, `VM`, `XML`, `XMPP`, `XSRF` and `XSS`.",
      "A new word starts at a capital that comes after a small letter, so `HTTPUrl` is one word and is left alone. `Urls` is left alone too, since `IDs` is the only plural in the list.",
      "Names with an underscore are left alone, since [use-go-naming](/docs/rules/use-go-naming) reports them. So are names that something else asks for: the methods of interfaces, tests, the aliases of imports, functions with an `//export` comment for C, and `LastInsertId`.",
      "The words in `allow` and `words` can be in any case.",
    ],
  },
  "no-confusing-names": {
    checks: [
      "Functions of the same package, methods of the same type and fields of the same struct. Types, constants, variables and the methods of interfaces are not checked.",
      "Only the second name has an issue. For functions and methods that is the later one by name, as `readUrl` after `readURL`, also in another file. For fields it is the later one in the struct.",
      "Names whose first letter is not in the same case are left alone, such as `Close` and `close`, since only the first one is for other packages.",
      "A deprecated name is left alone, and so is the name that replaces it, since the old one has to stay for the code that uses it. The word `deprecated`, in any case, in its `//` comment is enough.",
      "Test functions and the fields in test files are left alone. So are `Readdir` and `ReadDir`, since the standard library has both.",
    ],
  },
  "no-import-shadowing": {
    checks: [
      "Parameters, results, receivers, variables, constants and types in a function. Each one is reported where it is declared, and not where it gets another value.",
      "The name of a package is its alias, or else comes from its path: `rand` for `math/rand/v2`, and `yaml` for `gopkg.in/yaml.v3`, `github.com/goccy/go-yaml` and `example.com/yaml-go`.",
      "Without an alias, the name counts only when the file uses the package with it, since a package can have another name than its path says.",
      "Names that hide nothing are left alone: fields, methods, and the parameters of a function type, of a method of an interface or of a function without a body.",
      "A value that a package makes for a test can have the name of the package, as in `assert := assert.New(t)`.",
    ],
    caveats: [
      "Serenity does not open the packages that a file imports. When the path does not have the name, as in `github.com/json-iterator/go` for `jsoniter`, the rule knows it only with an alias.",
    ],
  },
  "no-std-package-names": {
    checks: [
      "With `common` in `kinds`, the names are `bufio`, `bytes`, `context`, `errors`, `filepath`, `flag`, `fmt`, `http`, `io`, `ioutil`, `json`, `log`, `math`, `net`, `os`, `reflect`, `regexp`, `runtime`, `sort`, `strconv`, `strings`, `sync`, `time` and `url`.",
      "`other` is for the rest, such as `rand`, `template` and `types`. The `internal` packages of the standard library do not count, since nobody else can import them.",
      "The whole name has to be the same, so `httpclient` is left alone. The folder makes no difference: `http` is flagged in `internal/web` too.",
      "Each package has one issue: in `doc.go`, or else in the file with the name of the package, or else in the first file.",
      "Test files and files with `//go:build ignore` are not checked, since nobody imports them.",
    ],
  },
  "no-vague-package-names": {
    checks: [
      "Packages called `api`, `common`, `helpers`, `interfaces`, `misc`, `miscellaneous`, `models`, `pkg`, `shared`, `types`, `util`, `utilities` or `utils`, also with capital letters.",
      "The whole name has to be the same, so `httputil` and `usertypes` are left alone.",
      "`pkg` is fine in a folder called `pkg`, where many projects have the packages that others can use.",
      "`allow` and `words` take whole names too, in any case.",
      "Each package has one issue. Test files and files with `//go:build ignore` are not checked, since nobody imports them.",
    ],
  },
  "use-epoch-unit-suffix": {
    checks: [
      "Variables that get the result of `Unix()`, `UnixMilli()`, `UnixMicro()` or `UnixNano()`, also through a conversion, as in `int32(at.Unix())`, or with a number added, as in `at.Unix() + 60`.",
      "`sec`, `unix` or `epoch` can be anywhere in the name for seconds, `milli` or `msec` for milliseconds, `micro` or `usec` for microseconds, and `nano` or `nsec` for nanoseconds. The words `s`, `ms`, `us` and `ns` are fine too, as in `nowMs` and `msSinceStart`, and so is any case.",
      "A name with another unit is flagged too, as in `createdMs := at.Unix()` and `unixMs := at.Unix()`.",
      "Names of one letter are left alone. So are those that end in `seed`, `salt`, `nonce`, `suffix` or `id`, which seldom are used as a time, and in `got` or `want`, which a test compares.",
      "Fields are not checked, as in `s.created = at.Unix()`. In a function, each name is reported once.",
    ],
    caveats: [
      "Serenity does not check types. A method of another type counts too when it has one of these names and no arguments.",
      "Other calculations are left alone, as in `at.UnixNano() / 1000`, since the rule does not know the unit of the result.",
    ],
  },
  "use-file-name-pattern": {
    checks: [
      "The name of each file with its `.go`, but without its folder. The issue is at the `package` clause.",
      "The default pattern takes the letters from `a` to `z` in any case, digits, `_`, `-` and `.`, so `user store.go`, `größe.go` and `store(1).go` are flagged.",
      "An expression can match a part of the name, so use `^` and `$` for the whole one: `^[a-z0-9_]+\\.go$` takes only small letters, digits and `_`.",
      "Test files are checked, and `_test` is a part of their name.",
      "An invalid expression is a configuration error (exit code `2`).",
    ],
  },
  "use-lowercase-locals": {
    checks: [
      "Parameters, results and receivers of functions and methods, and the variables and constants in them.",
      "One or two letters, with or without digits, are left alone, since they often are notation: `X`, `X1` or `Rn`. So are units such as `KB` and `KiB`. An initialism such as `ID` is flagged.",
      "Names with an underscore are left alone, since [use-go-naming](/docs/rules/use-go-naming) reports them. It suggests a name in lower case too.",
      "Types in a function and type parameters are left alone. So are the parameters of a function type, of a method of an interface and of a function without a body.",
      "When [use-initialisms](/docs/rules/use-initialisms) is on, the name in the message follows it: `userID` for `UserId`. The message has no name for `Type` or `Len`, since `type` and `len` are words of the language.",
    ],
  },
  "use-matching-package-name": {
    checks: [
      "Packages with another name than their folder. Each one has one issue: in `doc.go`, or else in the file with the name of the package, or else in the first file.",
      "Capital letters, `-`, `_` and `.` make no difference, and some words of the folder are enough: `yaml` is fine in `go-yaml`, `yaml-go`, `goyaml` and `yaml.v3`.",
      "Package `main` and the package next to the `go.mod` can have any name. Test files are not checked.",
      "Folders that cannot be the name of a package, or say nothing of it, are left alone: `2fa`, `type`, `internal`, `v2` and `apiv1`.",
      "An entry of `allow` is a folder or a part of a path, such as `gen` or `internal/gen`. It is also for every folder in it.",
    ],
  },
  "use-package-name-format": {
    checks: [
      "Packages whose name does not match `pattern`. By default, that is any name with a capital letter or an underscore.",
      "Package `main` is left alone with any pattern. Test files are not checked, so the `_test` in `store_test` is fine.",
      "Each package has one issue: in `doc.go`, or else in the file with the name of the package, or else in the first file.",
      "An expression can match a part of the name, so use `^` and `$` for the whole one. An invalid one is a configuration error (exit code `2`).",
    ],
  },
  "no-restricted-characters": {
    checks: [
      "Every name that the code declares: packages, imports, constants, variables, functions, types, type parameters, methods, receivers, fields, parameters and results.",
      "A name is reported where it is declared, and not where it is used. A name with several of the characters is reported once.",
      "Labels and `_` are left alone. Strings, comments, struct tags and import paths are not checked.",
      "`é` and `É` are two characters. To avoid both, write both in the list.",
      "Without `characters`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
  },
} satisfies Record<string, Notes>;
