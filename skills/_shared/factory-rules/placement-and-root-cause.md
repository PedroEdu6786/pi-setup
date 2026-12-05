# Placement and root cause

**Open when:** An existing flow needs to change or a bug appears in one or more callers.

- Trace the entry point, owner of the behavior, affected callers, and the path that fails.
- Fix shared behavior once at its owner. If only one caller sends invalid input, fix that caller instead of making the shared function silently accept it.
- Update affected callers and tests within scope. Keep trust-boundary validation; avoid a second check for a guarantee that is already enforced on the same path.

**Local references:** [.NET Runtime: root-cause fixes and reuse](../factory-references/agent-guidance/dotnet-conventions.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
