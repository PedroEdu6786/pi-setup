# Architecture and patterns

**Open when:** A change crosses a module boundary, changes a shared contract, or introduces structure.

- Identify the repository's architecture from its rules, configured checks, and comparable code. Keep decisions with their owner and use supported entry points.
- Prefer the existing path or a direct change. For a new pattern, name the current problem, why the simpler option is insufficient, and when the pattern would be the wrong fit.
- Check affected consumers and supported rollout combinations when changing a shared contract. Do not treat this reference as a binding architecture rule.

**Local references:** [Google: design and complexity](../factory-references/architecture-and-patterns/google-design-and-complexity.md), [Azure: pattern fit](../factory-references/architecture-and-patterns/azure-pipes-and-filters.md), [ArchUnit: architecture test skeleton](../factory-references/architecture-and-patterns/archunit-layer-check.md), and [dependency-cruiser: cycles](../factory-references/architecture-and-patterns/dependency-cruiser-cycles.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
