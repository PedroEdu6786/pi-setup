# TypeScript profile

Use for TypeScript files in scope, with the [Factory Engineering Rules](../factory-engineering-rules.md). Project conventions, the supported TypeScript version, and the actual compiler and lint configuration take precedence.

- **External values:** Treat incoming JSON or third-party data as untrusted; use the project's schema parser or a focused guard to narrow from `unknown`. An `as` assertion does not validate a value at runtime.
- **Absent values:** Match the contract's distinction between omitted, `undefined`, and `null`. Prefer narrowing to `!`; if an assertion is needed, name the guarantee that makes it safe.
- **Related states:** Use a discriminated union when one status determines which fields are valid. Don't introduce a union or new type hierarchy for a single shape with no differing states.
- **Abstractions and errors:** Use the project's class, interface, and type-alias conventions. Don't impose a naming prefix or add an interface per class. Narrow a caught value before reading Error-specific fields and preserve its cause when translating an error using supported project APIs.
- **Check:** Use the project's configured typecheck and lint. Test the actual boundary behavior when a type change represents new runtime behavior.

Reference: [Local copy of Google’s TypeScript guidance on assertions and `unknown`](../factory-references/languages/typescript/google-assertions-and-unknown.md). The defaults here adapt its guidance rather than import its naming or formatting rules.
