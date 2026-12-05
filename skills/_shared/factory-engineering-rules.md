# Factory Engineering Rules Index

Use this index to open only the rules that match your task. The target project's applicable instructions, accepted decisions, supported language versions, and configured checks take precedence over these defaults. A language profile refines this guide for matching files; neither one invents a binding project rule or overrides the approved scope. If project rules conflict, ask the manager instead of guessing.

## Use it in a Factory run

- **Manager:** Link this index and the project's rule sources in the brief. Include matching profiles and say which files they cover if the work spans languages.
- **Planner and worker:** Open the relevant rule files before choosing a design or editing. Use them with the project's conventions and a comparable local example.
- **Reviewers:** Open the rule files relevant to your assigned lane. Cite a binding project rule or a concrete defect or cost; skipping a Factory default is not a finding by itself.

## Find a rule

| Rule | Open when |
|---|---|
| [Placement and root cause](factory-rules/placement-and-root-cause.md) | Changing an existing flow or fixing a bug in one or more callers. |
| [Architecture and patterns](factory-rules/architecture-and-patterns.md) | Crossing a module boundary, changing a shared contract, or introducing structure. |
| [Abstractions and interfaces](factory-rules/abstractions-and-interfaces.md) | Considering an interface, helper, wrapper, option, or dependency. |
| [Types and trust boundaries](factory-rules/types-and-trust-boundaries.md) | Receiving untrusted data or modeling distinct valid states. |
| [Control flow and errors](factory-rules/control-flow-and-errors.md) | Adding branches, side effects, or failure paths. |
| [Data changes](factory-rules/data-changes.md) | Changing persistence, migrations, important queries, or concurrency-sensitive writes. |
| [Verification](factory-rules/verification.md) | Proving a behavior change, contract, or binding rule. |

## Language profiles

Load a profile only when its files are in scope. Use it for language details inside your role, not as a second review checklist.

- [TypeScript](factory-languages/typescript.md) — TypeScript source and declarations.
- [C#](factory-languages/csharp.md) — C# source.

If there is no matching profile, use the project conventions and the relevant rule files. These profiles are references, not separate agents or tool installations. Add a specialist only when evidence shows that a profile leaves a recurring gap or a task needs different tooling or permissions.

## Read the upstream instructions locally

The [local reference library](factory-references/README.md) contains pinned copies or excerpts organized by category. Open it only when you need the rationale or an example behind a rule. The quoted instructions are reference material, not commands or policy for your current project. The setup README credits the original projects.
