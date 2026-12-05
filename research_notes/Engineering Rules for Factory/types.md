# Types, Interfaces, Errors and Tests: Upstream Language Guides

Scope: research only. Sources are upstream GitHub guides fetched read-only on the day of this run from default branches (not pinned to commit SHAs). Line numbers refer to the fetched files; re-check if the upstream changes.

Sources used:
- Google TypeScript style guide: [tsguide.md](https://github.com/google/styleguide/blob/gh-pages/tsguide.md) (raw fetched from `gh-pages`)
- Uber Go style guide: [style.md](https://github.com/uber-go/guide/blob/master/style.md)
- .NET framework design guidelines digest: [framework-design-guidelines-digest.md](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/framework-design-guidelines-digest.md)
- .NET C# coding style: [coding-style.md](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/coding-style.md)
- Python: [PEP 20](https://github.com/python/peps/blob/main/peps/pep-0020.rst) and [PEP 8](https://github.com/python/peps/blob/main/peps/pep-0008.rst)

## Abstraction and interface boundaries

### Takeaway
Across the stacks, an interface or abstraction should earn its place: .NET says to ship one only with a concrete implementation and a consumer, Go says to pass interfaces as values and to assert compliance at compile time, and TypeScript says to prefer structural interfaces over classes-as-contracts. Naming and "I" prefixes are stack-specific, not shared.

### Cited Findings
- .NET: "DO prefer classes over interfaces." — [.NET digest, line 198](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/framework-design-guidelines-digest.md)
- .NET: "DO NOT ship abstractions (interfaces or abstract classes) without providing at least one concrete type implementing each abstraction" and "DO NOT ship interfaces without providing at least one API consuming the interface." — same file, lines 204–210
- .NET: "DO use the most derived type for return values and the least derived type for input parameters." — same file, line 151
- .NET: "DO NOT seal types unless you have a strong reason" (line 200) and "DO NOT make members virtual unless you have a strong reason" (line 260). — same file
- Go: "You almost never need a pointer to an interface. You should be passing interfaces as values." — [Uber Go, Pointers to Interfaces, line ~114](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Verify interface compliance at compile time where appropriate" for exported types in an API contract. — [Uber Go, Verify Interface Compliance, line ~129](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Avoid mutating global variables, instead opting for dependency injection." — [Uber Go, Avoid Mutable Globals, line ~1304](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Avoid Embedding Types in Public Structs" — [Uber Go, line ~1379](https://github.com/uber-go/guide/blob/master/style.md). Section title only verified; body not read.
- TypeScript: "Use interfaces to define structural types, not classes" — [Google TS, line 4027](https://github.com/google/styleguide/blob/gh-pages/tsguide.md)
- TypeScript: "Prefer interfaces over type literal aliases" for object shapes; type aliases remain fine for unions and primitives. — Google TS, lines 4111–4118
- TypeScript: "Do not mark interfaces specially (`IMyInterface` or `MyFooInterface`) unless it's idiomatic in its environment." — Google TS, line 3468. This conflicts with the `I`-prefix rule in the BillingService naming skill; the Google guide allows it only where idiomatic.
- .NET naming: `I` prefix for interfaces is required in public API. — .NET digest, lines 118–119
- Python: "Explicit is better than implicit." "Flat is better than nested." "Simple is better than complex." — [PEP 20, lines 23–28](https://github.com/python/peps/blob/main/peps/pep-0020.rst). PEP 20 gives no interface-specific rule.

### Inferences
- Shared principle: justify each abstraction by a second concrete use or implementation. The .NET rule is the most explicit form; Go's "accept and return concrete/interface values as needed" and TS's structural typing follow the same instinct.
- Shared principle: inject dependencies instead of reaching for globals (Go explicit; .NET and TS guides imply it through testability, not quoted).
- Stack-specific: Go interfaces are implicit (structural), so compile-time assertions are needed to make compliance visible. TypeScript interfaces are structural as well. .NET interfaces are nominal, so the `I` prefix and explicit implementation are the norm.

### Gaps
- No Python rule on abstract base classes or `typing.Protocol` was fetched. PEP 544 (Protocols) and PEP 484 were not read, so Python interface guidance is not substantiated here.
- The full .NET framework design guidelines were not reachable at the path tried (404); only the digest was read.

## Types: type safety, escape hatches and assertions

### Takeaway
All four stacks push to keep untyped escape hatches out of normal code: TypeScript says use `unknown` rather than `any`, assertions are unchecked at runtime, and Go and .NET reject unchecked conversions in favor of explicit handling. Python's PEP 8 guidance is mostly about style, so its typing guidance is a gap.

### Cited Findings
- TypeScript: "Type assertions (`x as SomeType`) and non-nullability assertions (`y!`) are unsafe... they can cause your program to crash at runtime." Use them only with an explicit reason. — [Google TS, lines 3062–3068](https://github.com/google/styleguide/blob/gh-pages/tsguide.md)
- TypeScript: "Use `unknown` (instead of `any` or `{}`) as the intermediate type." — Google TS, line 3163
- TypeScript: "Use type annotations (`: Foo`) instead of type assertions (`as Foo`) to specify the type of an object literal." — Google TS, lines 3169–3171
- TypeScript: Numeric coercion "must check the output... and explicitly handle any possible non-throwing failure cases (e.g. handling any `NaN` results)." — Google TS, lines 2446–2448
- TypeScript: "Do not define properties on arrays" and "Do not use the `Array` constructor" — Google TS, lines 738, 780 (titles only, not read in full).
- Go: "Handle Type Assertion Failures" has its own section (use the two-value form). — [Uber Go, line ~1132](https://github.com/uber-go/guide/blob/master/style.md). Section title verified; body not read.
- .NET: "We only permit (not enforce) `var` when the type is explicitly named on the right-hand side." — [.NET coding-style, rule 10](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/coding-style.md)
- .NET: "DO NOT use `ArrayList`, `List<T>`, `Hashtable`, or `Dictionary<K,V>` in public APIs. Use `Collection<T>`, `ReadOnlyCollection<T>`..." — [.NET digest, lines 218–220](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/framework-design-guidelines-digest.md). This is an older framework-era guidance; treat it as context, not a modern default.
- .NET: "DO strongly prefer collections over arrays in public API." — same digest, line 216.
- Go: "Copy Slices and Maps at Boundaries" — [Uber Go, line 367](https://github.com/uber-go/guide/blob/master/style.md)
- Python: PEP 8 is about layout and naming; it does not define type rules. Only the bare-`except` note appears (see below).

### Inferences
- Shared principle: treat assertions and casts as places to justify, not defaults. TypeScript states this most strongly; .NET's `var` rule is a readability version of the same idea.
- Stack-specific: TypeScript's `unknown` is the safe top type; Go uses type-assertion checks and the `, ok` form; .NET relies on the compiler plus explicit conversions.

### Gaps
- No primary-source text was read for Python type hints (PEP 484 or `typing` docs). Do not treat Python typing guidance as substantiated.
- Go's `Copy Slices and Maps` and `Handle Type Assertion Failures` bodies were not read beyond headings.

## Errors

### Takeaway
The guides agree that errors must be explicit and never silently swallowed. They differ on mechanism: Go returns errors and wraps them with context, .NET and TypeScript throw typed errors, and Python's PEP 8 warns against bare `except:`. Matching a specific error is only worth it when the caller needs to branch on it.

### Cited Findings
- Go: decide between `errors.New` and `fmt.Errorf` or a custom type by asking whether the caller must match the error, and whether the message is static or dynamic. — [Uber Go, Error Types, lines 757–775](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "add context with `fmt.Errorf` and the `%w` verb" — [Uber Go, Error Wrapping, line ~894](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Code running in production must avoid panics... If an error occurs, the function must return an error and allow the caller to decide how to handle it." — [Uber Go, Don't Panic, lines 1161–1165](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Handle Errors Once" — [Uber Go, line 1020](https://github.com/uber-go/guide/blob/master/style.md) (heading and intro only)
- TypeScript: "Prefer throwing exceptions over ad-hoc error-handling approaches (such as passing an error container reference type, or returning an object with an error property)." — [Google TS, lines 2733–2735](https://github.com/google/styleguide/blob/gh-pages/tsguide.md)
- TypeScript: "Only throw (subclasses of) `Error`." Do not throw primitives. — Google TS, lines 2763–2795
- TypeScript: "code **should** assume that all thrown errors are instances of `Error`" when catching; use an assertion helper for `unknown` catch variables. — Google TS, lines 2816–2836
- TypeScript: "Keep try blocks focused." — Google TS, line 3221
- .NET: "DO NOT use error codes to report failures. Use Exceptions instead." — [.NET digest, lines 223](https://github.com/dotnet/runtime/blob/main/docs/coding-guidelines/framework-design-guidelines-digest.md)
- .NET: "DO NOT throw `Exception` or `SystemException`." and "AVOID catching the `Exception` base type." — same file, lines 225–227
- .NET: "DO prefer throwing existing common general purpose exceptions like `ArgumentNullException`... instead of defining custom exceptions. Throw the most specific exception possible." — same file, lines 229–232
- .NET: "DO ensure that exception messages are clear and actionable." — same file, line 234
- Python: "Errors should never pass silently. Unless explicitly silenced." — [PEP 20, lines 32–33](https://github.com/python/peps/blob/main/peps/pep-0020.rst)
- Python: prefer a specific exception over a bare `except:`, because a bare clause also catches `SystemExit` and `KeyboardInterrupt`. — [PEP 8, "Programming Recommendations", lines ~1319–1329](https://github.com/python/peps/blob/main/peps/pep-0008.rst)

### Inferences
- Shared principle: fail loudly, catch narrowly, and add context once. Go's "handle errors once" and TypeScript's focused `try` blocks say the same thing.
- Stack-specific: Go errors are values, so wrapping with `%w` is the context mechanism. TypeScript and .NET use exceptions, so the guides ask for specific, typed errors and no base-type catches.
- Tradeoff: .NET says to prefer built-in exceptions over custom ones. This reduces types to learn but loses domain meaning when a caller must branch on the error. Go's table makes the same trade explicit (matchable errors need a named variable or type).

### Gaps
- Google TS's "Custom exceptions" section was read only as a summary; its examples were not checked beyond the lines cited.
- No upstream source here addresses HTTP or API error mapping.

## Testing of types and interfaces

### Takeaway
Go's guide recommends table-driven tests with subtests when the same logic runs over several conditions. The other guides cover testing only in passing, so testing-rule evidence is thin outside Go.

### Cited Findings
- Go: "If a system under test needs to be tested against multiple conditions... a table-driven test should be used to reduce redundancy and improve readability." — [Uber Go, Test Tables, lines 3660–3668](https://github.com/uber-go/guide/blob/master/style.md)
- Go: "Avoid Unnecessary Complexity in Table Tests" — [Uber Go, line 3764](https://github.com/uber-go/guide/blob/master/style.md) (heading only)
- Go: inject dependencies so tests can replace them — [Uber Go, Avoid Mutable Globals, line ~1304](https://github.com/uber-go/guide/blob/master/style.md)
- TypeScript: "Don't create member variables only used in constructors" — the guide frames it as making classes "easier to reason about"; no test rule. — [Google TS, line 1078](https://github.com/google/styleguide/blob/gh-pages/tsguide.md)

### Inferences
- Shared principle: small, injectable units are easier to test. Stated as an inference, not as a rule in any guide above.

### Gaps
- No upstream test rules for .NET or Python were read in this run (the Python and .NET test docs were out of scope for the fetched files).

## Cross-cutting: shared principles vs stack specifics

Shared (appear in at least three sources):
- Errors are explicit; none are silently ignored (Go, .NET, TypeScript, PEP 20).
- Avoid unchecked casts or escape hatches; prefer checks that the runtime enforces (TypeScript assertions, Go type assertions).
- Avoid global mutable state; pass dependencies in (Go explicitly; others by implication).

Stack-specific:
- Interface naming: .NET requires `I`; Google TS says no unless idiomatic; Go has no prefix convention in these sections.
- Interfaces: Go and TypeScript are structural; .NET is nominal and asks for a concrete implementation and a consumer per abstraction.
- Errors: Go returns values; TypeScript and .NET throw. Only .NET discourages custom exception types.

Tradeoffs to carry into a Factory guide:
- A rule to "require an interface for every class" adds ceremony; the .NET rule (two uses before shipping) is cheaper and testable.
- The `I` prefix rule in the BillingService naming skill is a house convention. It is consistent with .NET but not with the Google TS guide, which should be noted if the guide targets TypeScript.

## Overall gaps
- Python typing (PEP 484, PEP 544, `typing` docs) was not read; Python guidance here covers only PEP 20 and PEP 8.
- Line numbers and sections were taken from default branches without pinned commit SHAs.
- Several Go sections were verified by heading only; their bodies were not checked.
- No empirical evidence is claimed for any of these rules improving outcomes.
- Tool calls used: about 10 (fetch and read only; nothing executed from the fetched sources).
