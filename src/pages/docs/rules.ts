import facts from "../../data/rules.json";

type Severity = "error" | "warn" | "info";
/** What a preset or a config sets for a rule. */
export type Settings = {
  severity: Severity; max?: number; pattern?: string; allow?: number[]; packages?: string[] | Record<string, string>;
};

/** What only the docs say about a rule. */
type Notes = {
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
};

/** What Serenity says about a rule. `npm run sync` writes data/rules.json again. */
type Facts = {
  id: number;
  name: string;
  group: string;
  summary: string;
  presets: { recommended?: Settings; strict?: Settings };
  /** What the rule has when a config only turns it on. */
  default: Settings;
  /** The setting that only this rule has. */
  setting?: { key: Exclude<keyof Settings, "severity">; summary: string };
  fixes: string[];
  /** Why some of its fixes are unsafe. */
  unsafe?: string;
  /** What does the same in golangci-lint and Revive, such as "funlen" and "revive function-length", and what is only close. */
  sameAs?: string[];
  similarTo?: string[];
};

export type Rule = Facts & Notes & { fix: "Safe fix" | "Unsafe fix" | "Manual" };

// Checked against the source and the binary of Serenity 1.0.0.
const notes: Record<string, Notes> = {
  "use-error-string-format": {
    checks: [
      "String literals, quoted or raw, passed to `errors.New` or `fmt.Errorf` directly in a `return` statement.",
      "Flags a message that ends with `.`, `!`, `:` or `;`, or starts with a capital letter. The hint says which of the two it found. A final `?` or `...` is allowed.",
      "Acronyms, identifiers, names such as Go or Linux, and the pronoun I are allowed at the start, so `\"HTTP request failed\"`, `\"Read() failed\"` and `\"I can't connect\"` keep their capital.",
      "Errors created outside a `return`, such as `var ErrX = errors.New(...)`, are not checked. Neither are renamed `errors` and `fmt` imports.",
    ],
    rewrite: "Lowercases the first letter and removes trailing punctuation, editing the literal as written: escapes such as `\\n` and raw strings stay as they are. A fix that would leave an empty message is not offered.",
    message: 'error message "Invalid token." in function "parse" should start with a lowercase letter and should not end with punctuation',
    before: 'return errors.New("Invalid token.")', after: 'return errors.New("invalid token")' },
  "no-unwrapped-errors": {
    checks: [
      "`return err` in a function whose only result is `error`, where `err` is a plain identifier.",
      "`err` must come from elsewhere: a call, a parameter or a channel. Errors that the function made or already wrapped, as in `err = fmt.Errorf(\"load: %w\", err)`, are not flagged.",
      "`return nil`, sentinel errors declared at package level, variables with an error type of their own, and returns such as `return e.err` or `return io.EOF` are not flagged.",
      "Functions with more than one result, such as `(T, error)`, are not checked.",
    ],
    caveats: [
      "Wrapping changes the error's identity: a caller that compares with `==`, such as `err == io.EOF`, behaves differently afterwards. That is why the fix needs `--unsafe`. Callers should use `errors.Is`.",
      "The wrap adds no context. Edit the message afterwards, for example `fmt.Errorf(\"load user: %w\", err)`.",
    ],
    rewrite: "Replaces `return err` with `return fmt.Errorf(\"%w\", err)` and adds or reuses the `fmt` import. It is offered only directly inside `if err != nil { ... }` when nothing reassigns `err` first, so a nil error never becomes non-nil. Other sites are reported without a fix.",
    message: 'error value "err" in function "saveUser" should be wrapped before it is returned',
    before: "if err != nil {\n\treturn err\n}", after: 'if err != nil {\n\treturn fmt.Errorf("%w", err)\n}' },
  "no-dot-imports": {
    checks: ["Every import written as `import . \"path\"`, including in test files."],
    message: 'dot import of package "strings" is not allowed',
    before: 'import . "strings"\n\nupper := ToUpper(name)', after: 'import "strings"\n\nupper := strings.ToUpper(name)' },
  "no-restricted-imports": {
    checks: [
      "Imports of the packages in `packages`. `log` is only that package, and not `log/slog`. `log/...` is `log` and all the packages below it, as in a Go command.",
      "`packages` is an object that says what to use instead of each package, or a list without that, such as `[\"log\", \"io/ioutil\"]`.",
      "When several entries match an import, the hint is that of the closest one: `log/slog` before `log/...`.",
      "Without `packages`, the rule has nothing to check. That is a configuration error (exit code `2`).",
    ],
    message: 'package "log" is not allowed: use log/slog',
    before: 'import "log"\n\nlog.Printf("user %d", id)', after: 'import "log/slog"\n\nslog.Info("user", "id", id)' },
  "no-redundant-import-alias": {
    checks: ["Imports whose alias equals the last element of the path, such as `http \"net/http\"`.",
      "In the standard library a major version does not count: `rand \"math/rand/v2\"` is redundant and `v2 \"math/rand/v2\"` is not. Other paths that end in `/v2` or above are skipped, since the package may be named after either element."],
    caveats: ["Outside the standard library the package may declare a name other than the last path element, and removing the alias then breaks references. That is why the fix needs `--unsafe` there."],
    rewrite: "Deletes the alias. The fix is safe for standard library packages and unsafe for the others.",
    message: 'import alias "http" is redundant for package "net/http"',
    before: 'import http "net/http"', after: 'import "net/http"' },
  "no-defer-in-loop": {
    checks: [
      "`defer` statements inside a `for` or `range` loop.",
      "A `defer` after which the loop always ends, with a `return` or a `break` for example, is not flagged.",
      "A `defer` inside a function literal that is called in the loop is not flagged, so wrapping the body in a function is the usual fix.",
    ],
    message: 'avoid defer inside loops in function "scanAll"',
    before: "for _, path := range paths {\n\tf, err := os.Open(path)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer f.Close()\n\tscan(f)\n}",
    after: "for _, path := range paths {\n\tif err := scanFile(path); err != nil {\n\t\treturn err\n\t}\n}\n\nfunc scanFile(path string) error {\n\tf, err := os.Open(path)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer f.Close()\n\treturn scan(f)\n}" },
  "use-context-first": {
    checks: [
      "Function declarations where a parameter of type `context.Context` (or `*context.Context`) is not first. Several contexts at the start of the list are fine.",
      "A `testing` parameter may come before the context, as in `func setup(t *testing.T, ctx context.Context)`.",
      "Function literals and renamed `context` imports are not checked.",
    ],
    caveats: ["The fix changes the function signature but not its callers or the interfaces it implements. Run `go build ./...` after applying it.", "A parameter list with comments is reported without a fix, since nothing tells which parameter a comment is about."],
    rewrite: "Moves every `context.Context` parameter to the front, or right after a leading `testing` parameter, keeping the order of the others.",
    message: 'parameter "ctx" in function "Load" has type context.Context and must be the first parameter',
    before: "func Load(id int, ctx context.Context) error", after: "func Load(ctx context.Context, id int) error" },
  "no-bare-returns": {
    checks: [
      "A `return` without values in a function or function literal that has named results.",
      "With `max`, functions of up to that many lines can have them, counted from `func` to the closing brace. A function literal has its own lines.",
    ],
    message: 'avoid bare returns in function "split"',
    before: "func split(n int) (a, b int) {\n\ta = n / 2\n\tb = n - a\n\treturn\n}", after: "func split(n int) (a, b int) {\n\ta = n / 2\n\tb = n - a\n\treturn a, b\n}" },
  "no-magic-numbers": {
    checks: [
      "Integer and floating-point literals other than `0` and `1`, in any spelling: `1.0` and `0x00` are skipped too.",
      "Values in `const` declarations are skipped, since naming the number is the fix. So are the numbers in `allow`, however they are written: `100` also allows `1e2` and `0x64`.",
      "Arguments to `strconv` functions, such as the base in `strconv.FormatInt(n, 10)`, are skipped, and so are file permissions passed to `os.WriteFile`, `os.Mkdir`, `os.MkdirAll`, `os.Chmod`, `os.OpenFile`, `os.FileMode` and `fs.FileMode`.",
      "Array sizes, indexes and test files are checked. To leave tests out, turn the rule off [for them](/docs/configuration#overrides).",
    ],
    message: 'extract magic number "5" into a named constant in function "connect"',
    before: "retry(5)", after: "const maxAttempts = 5\n\nretry(maxAttempts)" },
  "use-slice-capacity": {
    checks: [
      "An empty slice, declared as `x := []T{}`, `x := make([]T, 0)` or `var x []T`, that the next `range` loop of the same block grows with `x = append(x, …)` exactly once per iteration.",
      "The loop must range over a parameter of the enclosing function whose length is known before the loop: a slice, an array, a map, a variadic parameter or a string.",
      "Slices appended to under a condition (filters), more than once per iteration, from a nested loop, or used before the loop are not flagged: their final length is not the loop's. Neither are those grown with `append(x, row...)`, whose final length is unknown.",
    ],
    caveats: ["Ranging over a string iterates runes, so `len(s)` can be more capacity than needed. It is never too little."],
    rewrite: "`[]T{}` becomes `make([]T, 0, len(X))` and `make([]T, 0)` gets `len(X)` as capacity. `var x []T` becomes `x := make([]T, 0, len(X))`, which is an unsafe fix: the slice is no longer nil when the loop runs zero times, and `x == nil` checks or JSON `null` output change.",
    message: 'provide slice capacity when initializing "items" in function "load"',
    before: "func load(rows []Row) []Item {\n\titems := []Item{}\n\tfor _, r := range rows {\n\t\titems = append(items, r.Item())\n\t}\n\treturn items\n}",
    after: "func load(rows []Row) []Item {\n\titems := make([]Item, 0, len(rows))\n\tfor _, r := range rows {\n\t\titems = append(items, r.Item())\n\t}\n\treturn items\n}" },
  "max-params": {
    checks: [
      "Function and method declarations with more parameters than `max`. The receiver does not count.",
      "Each name counts, so `x, y int` is two parameters. A variadic parameter counts once.",
      "Function literals are not checked.",
    ],
    message: 'function "Draw" has 6 parameters; limit is 5',
    before: "func Draw(x, y, w, h int, color string, fill bool)", after: "type Rect struct{ X, Y, W, H int }\n\nfunc Draw(r Rect, color string, fill bool)" },
  "no-empty-structs": {
    checks: [
      "Type declarations of an empty struct, such as `type Config struct{}`.",
      "Inline uses such as `map[string]struct{}` and `chan struct{}` are not flagged.",
    ],
    message: 'struct "Config" is empty; add fields or use an explicit marker type',
    before: "type Config struct{}", after: "type Config struct {\n\tTimeout time.Duration\n}" },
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
    message: 'replace variable "region" with a constant',
    before: 'var region = "eu-west-1"', after: 'const region = "eu-west-1"' },
  "use-getter-return": {
    checks: ["Functions and methods whose name starts with the word `Get` and that return nothing or only `error`: `Get`, `GetUser` and `Get2`, but not `Getaway` or `getUser`.", "Functions that give the value through a parameter, such as a pointer or an `http.ResponseWriter`, are not flagged. Neither is `GetError`, whose value is the error."],
    message: 'function "GetUser" starts with "Get" and should return at least one non-error value',
    before: "func GetUser(id int) error", after: "func GetUser(id int) (*User, error)" },
  "no-empty-blocks": {
    checks: [
      "Empty `{}` blocks: `if`, `else`, `switch`, `for {}`, and `for range` over a slice, array or map declared in the package.",
      "Empty functions and function literals are not flagged: an interface may ask for them, or a caller may want one that does nothing.",
      "Loops that work in their header, such as `for next() {}`, or that drain a channel, such as `for range events {}`, are not flagged.",
      "A block that holds a comment is not flagged. Neither is `select {}`, which blocks forever.",
      "Empty `case` clauses are not flagged.",
    ],
    message: 'empty block in function "close"; remove it or add a clarifying comment',
    before: "if err != nil {\n}", after: "if err != nil {\n\treturn err\n}" },
  "no-ambiguous-returns": {
    checks: [
      "Functions with two or more unnamed results where more than `max` share a type.",
      "`error` results are ignored. Functions with named results are skipped.",
      "Types are compared as written: `[]int` and `[]string`, or `map[string]int` and `map[string]bool`, are different types. Generic instances, pointers, channels and function types count too.",
      "An interface or struct type with members never counts as a duplicate of another result.",
    ],
    message: 'function "bounds" returns 2 unnamed values of type "int"; limit is 1',
    before: "func bounds() (int, int)", after: "func bounds() (low, high int)" },
  "no-bool-literal-compare": {
    checks: [
      "`==` and `!=` comparisons where one side is `true` or `false`.",
      "Operands that are interfaces are not flagged, since the comparison is needed there. Neither are results of functions from other packages, which may be interfaces: Serenity does not check types.",
    ],
    caveats: ["When Serenity cannot prove the operand is a plain `bool`, such as a named bool type, the fix is unsafe and needs `--unsafe`."],
    rewrite: "`x == true` and `x != false` become `x`. `x == false` and `x != true` become `!x`. The fix is safe when the operand is provably a `bool`: a comparison, or a variable declared as `bool`. Other operands get an unsafe fix.",
    message: 'simplify boolean literal expressions in function "isReady"',
    before: "return ready == true", after: "return ready" },
  "max-func-lines": {
    checks: [
      "Function and method declarations longer than `max` lines, counted from `func` to the closing brace.",
      "Blank lines and comments inside the body count. The doc comment above does not.",
      "Function literals are not checked.",
    ],
    message: 'function "importOrders" has 48 lines; limit is 40',
    before: "func importOrders(r io.Reader) error {\n\t// parse, validate and store\n\t// in one 48-line function\n}",
    after: "func importOrders(r io.Reader) error {\n\trecords, err := parse(r)\n\tif err != nil {\n\t\treturn err\n\t}\n\tif err := validate(records); err != nil {\n\t\treturn err\n\t}\n\treturn store(records)\n}" },
  "max-line-length": {
    checks: [
      "Every line in the file, including comments, strings and imports.",
      "Length is measured in characters: a tab and an accented letter count as 1. The line ending does not count.",
      "The issue covers the part past the limit: its column is the first one over it.",
    ],
    message: "line has 85 characters; limit is 80",
    before: "send(ctx, request.User.Email, request.Message.Subject, request.Message.Body, options)",
    after: "send(ctx, request.User.Email,\n\trequest.Message.Subject,\n\trequest.Message.Body,\n\toptions,\n)" },
  "max-receiver-name-length": {
    checks: [
      "Method receivers whose name is longer than `max` characters.",
      "Only the length is checked. Unnamed receivers are skipped.",
    ],
    message: 'receiver name "client" in method "Close" exceeds the configured limit of 1 characters',
    before: "func (client *Client) Close() error", after: "func (c *Client) Close() error" },
  "use-exported-name-pattern": {
    checks: [
      "Exported package-level functions, types, constants and variables, methods, and struct and interface fields whose name does not match `pattern`.",
      "Parameters and local declarations are not checked.",
      "Go test entry points in `_test.go` files (`TestX`, `BenchmarkX`, `FuzzX`, `ExampleX`) are skipped, since `go test` requires their names.",
      "The pattern is a Go regular expression and is not anchored. Use `^` and `$` to match the whole name.",
      "An invalid pattern is a configuration error (exit code `2`).",
    ],
    message: 'exported type "User_ID" does not match the configured naming pattern',
    before: "type User_ID int", after: "type UserID int" },
  "use-import-alias-pattern": {
    checks: [
      "Imports with an alias that does not match `pattern`. `_` and `.` are not names, so they are skipped.",
      "Imports without an alias are not checked. An invalid pattern is a configuration error (exit code `2`).",
    ],
    message: 'import alias "pgxPool" for package "github.com/jackc/pgx/v5/pgxpool" does not match the configured naming rule',
    before: 'import pgxPool "github.com/jackc/pgx/v5/pgxpool"', after: 'import pgxpool "github.com/jackc/pgx/v5/pgxpool"' },
  "use-inc-dec": {
    checks: ["`x += 1` and `x -= 1` on a variable, a field, or an element of a map or slice, such as `m[k] += 1`."],
    rewrite: "`x += 1` becomes `x++` and `x -= 1` becomes `x--`.",
    message: 'use ++ or -- instead of += 1 or -= 1 for "count" in function "tally"',
    before: "count += 1", after: "count++" },
};

export const rules: Rule[] = (facts as Facts[]).filter(rule => rule.default).map(rule => {
  if (!notes[rule.name]) throw new Error("rules.ts says nothing about " + rule.name);
  const fix = rule.fixes.includes("safe") ? "Safe fix" : rule.fixes.length ? "Unsafe fix" : "Manual";
  return { ...rule, ...notes[rule.name], fix };
});

/** Values to show for the settings that have no default. A rule can go without `max` or `allow`. */
const samples: Partial<Settings> = { packages: { log: "use log/slog" }, max: 30, allow: [10, 100] };

/** What turns a rule on in a config, with only the settings that it needs or with all of them. */
export const ruleSettings = ({ setting, default: set }: Rule, severity = set.severity, all = false) => {
  const key = setting?.key;
  const value = key && (set[key] ?? (all || key === "packages" ? samples[key] : undefined));
  return value === undefined ? severity : { severity, [key!]: value };
};

/** A config as people write it: what a rule has goes on one line. */
export const json = (config: object) => JSON.stringify(config, null, 2)
  .replace(/\{\s+"severity"(?:[^{}]|\{[^{}]*\})+\}/g, rule => rule.replace(/\s*\n\s*/g, " ").replace(/\[ | \]/g, bracket => bracket.trim()));

export const groups = [...new Set(rules.map(rule => rule.group))];
export const groupId = (group: string) => group.toLowerCase().replace(" ", "-");

export const fixes: Record<Rule["fix"], string> = {
  "Safe fix": "Applied by `serenity check --write`.",
  "Unsafe fix": "Applied only with `--write --unsafe`. The fix can change behavior or break callers: review the diff and run your tests.",
  "Manual": "Reported only. You change the code.",
};
