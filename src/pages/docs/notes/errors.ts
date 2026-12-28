import type { Notes } from ".";

export default {
  "use-error-string-format": {
    checks: [
      "String literals given to `errors.New` or `fmt.Errorf`, in a `return` or anywhere else. For a function in `functions`, the message can be the first or the second argument, as in `status.Error(code, \"…\")`.",
      "Flags a message that starts with a capital letter, or ends with `.`, `!`, `:`, `;` or a newline. A final `?` or `...` is left alone, and so is a sign after a space, as in `\"expected ;\"`.",
      "Acronyms, identifiers, names such as Go or Linux, and the pronoun I can be at the start, so `\"HTTP request failed\"`, `\"Read() failed\"` and `\"I can't connect\"` keep their capital.",
      "Two words with a capital at the start are taken for a name, as in `\"Version Negotiation failed\"`, unless the first one is an article: `\"The API key is missing\"` is flagged.",
      "Test files are not checked. Neither are renamed `errors` and `fmt` imports, or a message that the code puts together, as in `errors.New(prefix + \"…\")`.",
    ],
    caveats: [
      "Serenity knows only the most usual names. Another one at the start of a message, such as `Mozilla`, is flagged, and the fix writes it in lower case.",
    ],
    rewrite: "Writes the first letter in lower case, and removes the punctuation and the newlines at the end, with the spaces before a newline. The rest of the literal stays as written, also in a raw string. The fix is not offered when nothing would be left of the message, or when a character to change is written as a number, as in `\\x41`.",
  },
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
  },
  "use-error-last": {
    checks: [
      "Functions and methods that return an `error` but have something else as their last result. Each of them is reported once.",
      "One `bool` can come after the error, as in `(value int, err error, ok bool)`: it says whether there was something to get.",
      "Only the type `error` itself counts. A result such as `*PathError` or `[]error` can be anywhere.",
      "Function literals, function types and the methods of interfaces are not checked.",
    ],
  },
  "use-errorf": {
    checks: [
      "`errors.New` with a call of `fmt.Sprintf` as its only argument, also when the file gives `errors` or `fmt` another name.",
      "`Error`, `Fatal`, `Log` and `Skip` of a test with such a call as their only argument. The test must be a parameter or a variable declared with a type of `testing`, such as `t *testing.T` or `tb testing.TB`.",
      "A call with more arguments, such as `t.Error(\"got\", fmt.Sprintf(\"%d\", n))`, is left alone. So are other functions that take a message, such as `log.Print` and `panic`.",
    ],
    caveats: [
      "A test in a field, as in `s.t.Error(…)`, is not seen, since Serenity does not check types.",
    ],
    rewrite: "`errors.New(fmt.Sprintf(…))` becomes `fmt.Errorf(…)`, and `t.Error(fmt.Sprintf(…))` becomes `t.Errorf(…)`. The `errors` import goes too when nothing else in the file uses it. The fix is not offered when a comment is in the part that goes.",
  },
  "no-redundant-if-return": {
    checks: [
      "An `if` that returns the error of a call, with `return nil` right after it, in a function or a function literal that returns nothing but an `error`.",
      "When the statement before it is an `if` of the same kind, it is left alone, so that all the steps look the same.",
      "A function of the package that returns an error type of its own, such as `*ParseError`, is left alone. Without the `if`, its nil pointer would become an error that is not nil.",
      "With a comment in the `if` or next to the `return nil`, the code is left alone. So is an `if` that gives the error to a variable from before, as in `if err = save(); err != nil`, since a deferred function can read it.",
      "When [no-unwrapped-errors](/docs/rules/no-unwrapped-errors) is on, an error that it asks to wrap is left to that rule.",
    ],
    rewrite: "The `if` and the `return nil` become `return save()`. The fix is safe when the package declares `save` as a function that returns `error`. For a method, a variable or a function of another package it needs `--unsafe`, since Serenity does not check types.",
  },
  "use-errors-new": {
    checks: [
      "A `fmt.Errorf` that gets nothing but a text, written out in the call. A text in parts counts too, as in `\"no space left \" + \"on the disk\"`.",
      "A text with a `%` is left alone, also with `%%`, since `fmt.Errorf` changes it.",
      "A text in a variable or a constant is left alone, as in `fmt.Errorf(message)`, since it can have a `%`.",
    ],
    rewrite: "`fmt.Errorf(\"no user\")` becomes `errors.New(\"no user\")`. The `errors` import is added when it is missing, and the `fmt` import goes when nothing else in the file uses it. The fix is not offered when a comment is about the `fmt` import, or when `errors` is the name of something else, such as the package `github.com/pkg/errors`.",
  },
} satisfies Record<string, Notes>;
