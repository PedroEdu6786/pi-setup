# Types and trust boundaries

**Open when:** Data crosses a trust boundary or the code starts representing different valid states.

- Validate untrusted values where they enter. A cast or type annotation does not validate a runtime value.
- Reuse the project's types first. Distinguish validated values, absent values, and different states where confusing them could cause a mistake.
- If an assertion bypasses a guarantee, name what makes it safe and where that guarantee is checked. Use the applicable language profile for syntax and local project conventions for types.

**Local references:** [Google TypeScript: assertions and unknown](../factory-references/languages/typescript/google-assertions-and-unknown.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
