# Control flow and errors

**Open when:** A change adds branches, side effects, or failure paths.

- Keep the normal path readable. Handle invalid input early when that preserves error behavior and cleanup.
- Extract a helper for a distinct responsibility, not to hit a line limit. Keep the order of side effects visible when it matters.
- Handle errors you can recover from. Otherwise preserve the cause and useful context using the project's conventions. Do not report success after a required operation fails.

**Local references:** [Uber Go: handle errors once](../factory-references/languages/go/uber-error-handling.md), [C#: error handling](../factory-references/languages/csharp/dotnet-errors-and-contracts.md), and [Python: PEP 20](../factory-references/languages/python/pep-20.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
