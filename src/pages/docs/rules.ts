export const groups = {
  errors: "Error handling", imports: "Imports", bestPractices: "Best practices",
  correctness: "Correctness", complexity: "Complexity", naming: "Naming", style: "Style",
};

type Severity = "error" | "warn" | "info";
export type RuleOption = { name: string; type: string; default: string; description: string };

export type Rule = {
  id: number;
  name: string;
  group: keyof typeof groups;
  key: string;
  fix: "Safe fix" | "Manual" | "Unsafe fix";
  description: string;
  /** What the rule looks at and what it skips. */
  checks: string[];
  /** Behavior worth knowing before relying on the rule or its fix. */
  caveats?: string[];
  /** The exact change Serenity makes, for fixable rules. */
  rewrite?: string;
  /** A hint as Serenity prints it for the flagged example. */
  message: string;
  before: string;
  after: string;
  /** Values used in the config example. */
  options?: Record<string, string | string[] | number>;
  optionDocs?: RuleOption[];
  presets?: { recommended?: Severity; strict?: Severity };
};

// Facts below were checked against the Serenity 1.0.0 source and binary.
// Keep CLI names (diagnostics and suppressions) separate from configuration keys.
export const rules: Rule[] = [
  { id: 1, name: "error-string-format", group: "errors", key: "errorStringFormat", fix: "Safe fix",
    description: "Start error messages with a lowercase letter and leave out trailing punctuation, so callers can wrap them in longer messages.",
    checks: [
      "String literals, quoted or raw, passed to `errors.New` or `fmt.Errorf` directly in a `return` statement.",
      "Flags a message that ends with `.`, `!`, `?`, `:` or `;`, or starts with a capital letter. The hint says which of the two it found.",
      "Acronyms, identifiers and the pronoun I are allowed at the start, so `\"HTTP request failed\"`, `\"Read() failed\"` and `\"I can't connect\"` keep their capital.",
      "Errors created outside a `return`, such as `var ErrX = errors.New(...)`, are not checked. Neither are renamed `errors` and `fmt` imports.",
    ],
    rewrite: "Lowercases the first letter and removes trailing punctuation, editing the literal as written: escapes such as `\\n` and raw strings stay as they are. A fix that would leave an empty message is not offered.",
    message: 'error message "Invalid token." in function "parse" should start with a lowercase letter and should not end with punctuation',
    before: 'return errors.New("Invalid token.")', after: 'return errors.New("invalid token")',
    presets: { strict: "error" } },
  { id: 2, name: "error-not-wrapped", group: "errors", key: "errorNotWrapped", fix: "Unsafe fix",
    description: "Wrap an error with fmt.Errorf and %w before returning it, so callers can still inspect it with errors.Is and errors.As.",
    checks: [
      "`return err` in a function whose only result is `error`, where `err` is a plain identifier.",
      "`return nil`, sentinel errors named `ErrX` or `errX`, and returns such as `return e.err` or `return io.EOF` are not flagged.",
      "Functions with more than one result, such as `(T, error)`, are not checked.",
    ],
    caveats: [
      "Wrapping changes the error's identity: a caller that compares with `==`, such as `err == io.EOF`, behaves differently afterwards. That is why the fix needs `--unsafe`. Callers should use `errors.Is`.",
      "The wrap adds no context. Edit the message afterwards, for example `fmt.Errorf(\"load user: %w\", err)`.",
    ],
    rewrite: "Replaces `return err` with `return fmt.Errorf(\"%w\", err)` and adds or reuses the `fmt` import. It is offered only directly inside `if err != nil { ... }` when nothing reassigns `err` first, so a nil error never becomes non-nil. Other sites are reported without a fix.",
    message: 'error value "err" in function "saveUser" should be wrapped before it is returned',
    before: "if err != nil {\n\treturn err\n}", after: 'if err != nil {\n\treturn fmt.Errorf("%w", err)\n}',
    presets: { strict: "error" } },
  { id: 3, name: "no-dot-imports", group: "imports", key: "noDotImports", fix: "Manual",
    description: "Keep the package name visible at each call site, so readers can tell where an identifier comes from.",
    checks: ["Every import written as `import . \"path\"`, including in test files."],
    message: 'dot import of package "strings" is not allowed',
    before: 'import . "strings"\n\nupper := ToUpper(name)', after: 'import "strings"\n\nupper := strings.ToUpper(name)',
    presets: { recommended: "error", strict: "error" } },
  { id: 4, name: "disallowed-packages", group: "imports", key: "disallowedPackages", fix: "Manual",
    description: "Block imports your team has agreed not to use, such as the standard log package in a service that logs through slog.",
    checks: [
      "Import paths that exactly match an entry in `packages`.",
      "Matching is exact: `log` blocks `log` but not `log/slog`. List each path you want to block.",
      "Without `packages`, the rule reports nothing.",
    ],
    message: 'package "log" is disallowed by configuration',
    before: 'import "log"\n\nlog.Printf("user %d", id)', after: 'import "log/slog"\n\nslog.Info("user", "id", id)',
    options: { packages: ["log"] },
    optionDocs: [{ name: "packages", type: "string[]", default: "none", description: "Import paths to block." }],
    presets: { strict: "error" } },
  { id: 5, name: "redundant-import-alias", group: "imports", key: "redundantImportAlias", fix: "Safe fix",
    description: "Remove an import alias that repeats the last part of the import path.",
    checks: ["Imports whose alias equals the last element of the path, such as `http \"net/http\"`.",
      "In the standard library a major version does not count: `rand \"math/rand/v2\"` is redundant and `v2 \"math/rand/v2\"` is not. Other paths that end in `/v2` or above are skipped, since the package may be named after either element."],
    caveats: ["Outside the standard library the package may declare a name other than the last path element, and removing the alias then breaks references. That is why the fix needs `--unsafe` there."],
    rewrite: "Deletes the alias. The fix is safe for standard library packages and unsafe for the others.",
    message: 'import alias "http" is redundant for package "net/http"',
    before: 'import http "net/http"', after: 'import "net/http"' },
  { id: 6, name: "no-defer-in-loop", group: "bestPractices", key: "noDeferInLoop", fix: "Manual",
    description: "A deferred call runs when the surrounding function returns, not at the end of each iteration, so files and locks stay open until the loop finishes.",
    checks: [
      "`defer` statements inside a `for` or `range` loop.",
      "A `defer` inside a function literal that is called in the loop is not flagged, so wrapping the body in a function is the usual fix.",
    ],
    message: 'avoid defer inside loops in function "scanAll"',
    before: "for _, path := range paths {\n\tf, err := os.Open(path)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer f.Close()\n\tscan(f)\n}",
    after: "for _, path := range paths {\n\tif err := scanFile(path); err != nil {\n\t\treturn err\n\t}\n}\n\nfunc scanFile(path string) error {\n\tf, err := os.Open(path)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer f.Close()\n\treturn scan(f)\n}",
    presets: { recommended: "error", strict: "error" } },
  { id: 7, name: "context-first-param", group: "bestPractices", key: "useContextInFirstParam", fix: "Unsafe fix",
    description: "Put context.Context first in the parameter list, as the Go standard library does.",
    checks: [
      "Function declarations where a parameter of type `context.Context` (or `*context.Context`) is not first. Several contexts at the start of the list are fine.",
      "Function literals and renamed `context` imports are not checked.",
    ],
    caveats: ["The fix changes the function signature but not its callers or the interfaces it implements. Run `go build ./...` after applying it.", "A parameter list with comments is reported without a fix, since nothing tells which parameter a comment is about."],
    rewrite: "Moves every `context.Context` parameter to the front, keeping the order of the others.",
    message: 'parameter "ctx" in function "Load" has type context.Context and must be the first parameter',
    before: "func Load(id int, ctx context.Context) error", after: "func Load(ctx context.Context, id int) error",
    presets: { recommended: "warn", strict: "error" } },
  { id: 8, name: "no-bare-returns", group: "bestPractices", key: "noBareReturns", fix: "Manual",
    description: "Name the values you return, even when the function has named results, so each return site shows what it hands back.",
    checks: ["A `return` without values in a function or function literal that has named results."],
    message: 'avoid bare returns in function "split"',
    before: "func split(n int) (a, b int) {\n\ta = n / 2\n\tb = n - a\n\treturn\n}", after: "func split(n int) (a, b int) {\n\ta = n / 2\n\tb = n - a\n\treturn a, b\n}",
    presets: { recommended: "error", strict: "error" } },
  { id: 9, name: "no-magic-numbers", group: "bestPractices", key: "noMagicNumbers", fix: "Manual",
    description: "Give numbers a name that explains what they mean.",
    checks: [
      "Integer and floating-point literals other than `0` and `1`.",
      "Values in `const` declarations are skipped, since naming the number is the fix.",
      "Arguments to `strconv` functions, such as the base in `strconv.FormatInt(n, 10)`, are skipped, and so are file permissions passed to `os.WriteFile`, `os.Mkdir`, `os.MkdirAll`, `os.Chmod`, `os.OpenFile`, `os.FileMode` and `fs.FileMode`.",
      "Array sizes, indexes and test files are checked. To leave tests out, add `\"exclude\": [\"*_test.go\"]` to the rule.",
    ],
    message: 'extract magic number "5" into a named constant in function "connect"',
    before: "retry(5)", after: "const maxAttempts = 5\n\nretry(maxAttempts)",
    presets: { recommended: "warn", strict: "error" } },
  { id: 10, name: "use-slice-capacity", group: "bestPractices", key: "useSliceCapacity", fix: "Safe fix",
    description: "Allocate a slice once when you already know how many elements a loop will append to it.",
    checks: [
      "An empty slice, declared as `x := []T{}`, `x := make([]T, 0)` or `var x []T`, that the next `range` loop of the same block grows with `x = append(x, …)` exactly once per iteration.",
      "The loop must range over a parameter of the enclosing function whose length is known before the loop: a slice, an array, a map, a variadic parameter or a string.",
      "Slices appended to under a condition (filters), more than once per iteration, from a nested loop, or used before the loop are not flagged: their final length is not the loop's. Neither are those grown with `append(x, row...)`, whose final length is unknown.",
    ],
    caveats: ["Ranging over a string iterates runes, so `len(s)` can be more capacity than needed. It is never too little."],
    rewrite: "`[]T{}` becomes `make([]T, 0, len(X))` and `make([]T, 0)` gets `len(X)` as capacity. `var x []T` becomes `x := make([]T, 0, len(X))`, which is an unsafe fix: the slice is no longer nil when the loop runs zero times, and `x == nil` checks or JSON `null` output change.",
    message: 'provide slice capacity when initializing "items" in function "load"',
    before: "func load(rows []Row) []Item {\n\titems := []Item{}\n\tfor _, r := range rows {\n\t\titems = append(items, r.Item())\n\t}\n\treturn items\n}",
    after: "func load(rows []Row) []Item {\n\titems := make([]Item, 0, len(rows))\n\tfor _, r := range rows {\n\t\titems = append(items, r.Item())\n\t}\n\treturn items\n}",
    presets: { recommended: "warn", strict: "error" } },
  { id: 11, name: "max-params", group: "bestPractices", key: "maxParams", fix: "Manual",
    description: "Group related parameters into a struct when a function takes too many.",
    checks: [
      "Function and method declarations with more parameters than `max`. The receiver does not count.",
      "Each name counts, so `x, y int` is two parameters. A variadic parameter counts once.",
      "Function literals are not checked.",
    ],
    message: 'function "Draw" has 6 parameters; limit is 5',
    before: "func Draw(x, y, w, h int, color string, fill bool)", after: "type Rect struct{ X, Y, W, H int }\n\nfunc Draw(r Rect, color string, fill bool)",
    options: { max: 5 },
    optionDocs: [{ name: "max", type: "number", default: "5", description: "Most parameters allowed. `0` flags every function with parameters." }],
    presets: { recommended: "warn", strict: "error" } },
  { id: 12, name: "avoid-empty-structs", group: "bestPractices", key: "avoidEmptyStructs", fix: "Manual",
    description: "Question named types that hold no data. Suppress the rule for intentional marker types.",
    checks: [
      "Type declarations of an empty struct, such as `type Config struct{}`.",
      "Inline uses such as `map[string]struct{}` and `chan struct{}` are not flagged.",
    ],
    message: 'struct "Config" is empty; add fields or use an explicit marker type',
    before: "type Config struct{}", after: "type Config struct {\n\tTimeout time.Duration\n}",
    presets: { recommended: "warn", strict: "error" } },
  { id: 13, name: "always-prefer-const", group: "bestPractices", key: "alwaysPreferConst", fix: "Manual",
    description: "Declare a value as a constant when it never changes.",
    checks: [
      "`var` declarations initialized with a literal that are never changed anywhere in the package.",
      "Assignments, `++` and `--`, taking the address with `&` and method calls such as `x.Reset()` all count as changes, since a pointer method can modify the variable.",
      "Short declarations such as `x := 5` and `var _ = v` are not checked.",
      "Variables whose type is an interface or a type parameter, such as `var x any = 5`, are skipped: no constant can have such a type.",
      "Exported package-level variables are skipped: another package can change them, and `go build -ldflags \"-X pkg.Version=…\"` can only set variables.",
    ],
    message: 'replace variable "region" with a constant',
    before: 'var region = "eu-west-1"', after: 'const region = "eu-west-1"',
    presets: { recommended: "warn", strict: "error" } },
  { id: 14, name: "get-must-return-value", group: "bestPractices", key: "getMustReturnValue", fix: "Manual",
    description: "A function named Get… should return what it gets.",
    checks: ["Functions and methods whose name starts with the word `Get` and that return nothing or only `error`: `Get`, `GetUser` and `Get2`, but not `Getaway` or `getUser`."],
    message: 'function "GetUser" starts with "Get" and should return at least one non-error value',
    before: "func GetUser(id int) error", after: "func GetUser(id int) (*User, error)" },
  { id: 17, name: "empty-block", group: "correctness", key: "emptyBlock", fix: "Manual",
    description: "Remove empty blocks or implement what they were meant to do.",
    checks: [
      "Empty `{}` blocks: function bodies, `if`, `else`, `for` and `switch`.",
      "A block that holds a comment is not flagged. Neither is `select {}`, which blocks forever.",
      "Empty `case` clauses are not flagged.",
    ],
    message: 'empty block in function "close"; remove it or add a clarifying comment',
    before: "if err != nil {\n}", after: "if err != nil {\n\treturn err\n}",
    presets: { strict: "error" } },
  { id: 18, name: "ambiguous-return", group: "correctness", key: "ambiguousReturns", fix: "Manual",
    description: "Name results that share a type, so callers can tell them apart.",
    checks: [
      "Functions with two or more unnamed results where more than `maxUnnamedSameType` share a type.",
      "`error` results are ignored. Functions with named results are skipped.",
      "Types are compared as written: `[]int` and `[]string`, or `map[string]int` and `map[string]bool`, are different types. Generic instances, pointers, channels and function types count too.",
      "An interface or struct type with members never counts as a duplicate of another result.",
    ],
    message: 'function "bounds" returns 2 unnamed values of type "int"; limit is 1',
    before: "func bounds() (int, int)", after: "func bounds() (low, high int)",
    options: { maxUnnamedSameType: 1 },
    optionDocs: [{ name: "maxUnnamedSameType", type: "number", default: "1", description: "Most unnamed results of one type." }] },
  { id: 19, name: "boolean-literal-expressions", group: "correctness", key: "boolLiteralExpressions", fix: "Safe fix",
    description: "Drop comparisons with true and false.",
    checks: ["`==` and `!=` comparisons where one side is `true` or `false`."],
    caveats: ["When Serenity cannot prove the operand is a plain `bool`, such as an interface or a named bool type, the fix is unsafe and needs `--unsafe`. On an interface value, the result does not compile, so review those sites by hand."],
    rewrite: "`x == true` and `x != false` become `x`. `x == false` and `x != true` become `!x`. The fix is safe when the operand is provably a `bool`: a comparison, or a variable declared as `bool`. Other operands get an unsafe fix.",
    message: 'simplify boolean literal expressions in function "isReady"',
    before: "return ready == true", after: "return ready" },
  { id: 20, name: "max-func-lines", group: "complexity", key: "maxFuncLines", fix: "Manual",
    description: "Split long functions into smaller steps with clear names.",
    checks: [
      "Function and method declarations longer than `max` lines, counted from `func` to the closing brace.",
      "Blank lines and comments inside the body count. The doc comment above does not.",
      "Function literals are not checked.",
    ],
    message: 'function "importOrders" has 48 lines; limit is 20',
    before: "func importOrders(r io.Reader) error {\n\t// parse, validate and store\n\t// in one 48-line function\n}",
    after: "func importOrders(r io.Reader) error {\n\trecords, err := parse(r)\n\tif err != nil {\n\t\treturn err\n\t}\n\tif err := validate(records); err != nil {\n\t\treturn err\n\t}\n\treturn store(records)\n}",
    options: { max: 20 },
    optionDocs: [{ name: "max", type: "number", default: "20", description: "Most lines allowed per function." }],
    presets: { recommended: "warn", strict: "error" } },
  { id: 21, name: "max-line-length", group: "complexity", key: "maxLineLength", fix: "Manual",
    description: "Wrap long lines so code stays readable in reviews and split panes.",
    checks: [
      "Every line in the file, including comments, strings and imports.",
      "Length is measured in characters: a tab and an accented letter count as 1. The line ending does not count.",
      "The issue covers the part past the limit: its column is the first one over it.",
    ],
    message: "line has 86 characters; limit is 80",
    before: "send(ctx, request.User.Email, request.Message.Subject, request.Message.Body, options)",
    after: "send(ctx, request.User.Email,\n\trequest.Message.Subject,\n\trequest.Message.Body,\n\toptions,\n)",
    options: { max: 80 },
    optionDocs: [{ name: "max", type: "number", default: "80", description: "Longest line allowed, in characters." }],
    presets: { strict: "error" } },
  { id: 24, name: "receiver-name", group: "naming", key: "receiverNames", fix: "Manual",
    description: "Use short receiver names, as Go convention suggests.",
    checks: [
      "Method receivers whose name is longer than `maxSize` characters.",
      "Only the length is checked. Unnamed receivers are skipped.",
    ],
    message: 'receiver name "client" in method "Close" exceeds the configured limit of 1 characters',
    before: "func (client *Client) Close() error", after: "func (c *Client) Close() error",
    options: { maxSize: 1 },
    optionDocs: [{ name: "maxSize", type: "number", default: "1", description: "Longest receiver name allowed. `0` flags every named receiver." }],
    presets: { strict: "error" } },
  { id: 25, name: "exported-identifiers", group: "naming", key: "exportedIdentifiers", fix: "Manual",
    description: "Keep exported names consistent with a naming pattern your team defines.",
    checks: [
      "Exported package-level functions, types, constants and variables, methods, and struct and interface fields whose name does not match `pattern`.",
      "Parameters and local declarations are not checked.",
      "Go test entry points in `_test.go` files (`TestX`, `BenchmarkX`, `FuzzX`, `ExampleX`) are skipped, since `go test` requires their names.",
      "The pattern is a Go regular expression and is not anchored. Use `^` and `$` to match the whole name.",
      "Without `pattern` the rule does nothing. An invalid pattern is a configuration error (exit code `2`).",
    ],
    message: 'exported type "User_ID" does not match the configured naming pattern',
    before: "type User_ID int", after: "type UserID int",
    options: { pattern: "^[A-Z][A-Za-z0-9]*$" },
    optionDocs: [{ name: "pattern", type: "regex", default: "none", description: "Names that are allowed. Without it, the rule is off." }],
    presets: { strict: "error" } },
  { id: 26, name: "imported-identifiers", group: "naming", key: "importedIdentifiers", fix: "Manual",
    description: "Keep import aliases consistent with a naming pattern.",
    checks: [
      "Imports with an alias that does not match `pattern`. `_` and `.` are not names, so they are skipped.",
      "Imports without an alias are not checked. Without `pattern`, every alias is flagged. An invalid pattern is a configuration error (exit code `2`).",
    ],
    message: 'import alias "pgxPool" for package "github.com/jackc/pgx/v5/pgxpool" does not match the configured naming rule',
    before: 'import pgxPool "github.com/jackc/pgx/v5/pgxpool"', after: 'import pgxpool "github.com/jackc/pgx/v5/pgxpool"',
    options: { pattern: "^[a-z][a-z0-9]*$" },
    optionDocs: [{ name: "pattern", type: "regex", default: "none", description: "Aliases that are allowed." }],
    presets: { strict: "error" } },
  { id: 27, name: "prefer-inc-dec", group: "style", key: "preferIncDec", fix: "Safe fix",
    description: "Use ++ and -- to change a value by one.",
    checks: ["`x += 1` and `x -= 1` on a variable, a field, or an element of a map or slice, such as `m[k] += 1`."],
    rewrite: "`x += 1` becomes `x++` and `x -= 1` becomes `x--`.",
    message: 'use ++ or -- instead of += 1 or -= 1 for "count" in function "tally"',
    before: "count += 1", after: "count++" },
];

export const fixes: Record<Rule["fix"], string> = {
  "Safe fix": "Applied by `serenity check --write`.",
  "Unsafe fix": "Applied only with `--write --unsafe`. The fix can change behavior or break callers: review the diff and run your tests.",
  "Manual": "Reported only. You change the code.",
};

export const summary = (rule: Rule) => rule.description.split(/(?<=\.)\s/)[0];
