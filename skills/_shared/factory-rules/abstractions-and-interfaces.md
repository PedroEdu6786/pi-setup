# Abstractions and interfaces

**Open when:** You might add an interface, helper, wrapper, option, or dependency.

- Name the current consumer and what the abstraction buys: a real boundary, a required substitution, or behavior that must change together.
- Don't merge similar-looking code that follows different rules. Use the concrete path if the abstraction only forwards a call or prepares for a hypothetical consumer.
- One implementation is enough when it enforces a real boundary or a project rule. The number of implementations alone does not decide.

**Local references:** [.NET: implementations and consumers](../factory-references/abstractions-and-interfaces/dotnet-framework-interfaces.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
