# Upstream Design Patterns, Architecture Styles, and Coupling Rules

Research only. Sources were read via read-only `curl` against public upstream files. Nothing fetched was executed, and no project files were changed.

## When to add a design pattern, and when not to

### Takeaway
Upstream guidance agrees on one rule: add structure only when the current problem needs it. Google's reviewer guide treats over-engineering as a named complexity smell. Azure's pattern pages attach "use when" and "might not be useful when" lists to every pattern. Both point to the same test: a pattern must solve a present, specific problem.

### Cited Findings
- Google asks reviewers to check whether code is "more complex than it should be," defined as "can't be understood quickly by code readers" or where "developers are likely to introduce bugs." — [Google eng-practices, looking-for.md, "Complexity"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#complexity)
- Google names over-engineering explicitly: code "more generic than it needs to be, or added functionality that isn't presently needed." Reviewers should "solve the problem they know needs to be solved *now*." — [looking-for.md, "Complexity"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#complexity)
- Google: "Don't accept CLs that degrade the code health of the system." It also warns that systems become complex "through many small changes that add up." — [looking-for.md, "Complexity"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#complexity)
- Google's design review question is whether the change "belong[s] in your codebase, or in a library" and whether it "integrate[s] well with the rest of your system." — [looking-for.md, "Design"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#design)
- Azure's Pipes and Filters page gives a "When to use" list: separate responsibilities with defined input/output contracts, independent scaling, reordering steps, limiting failure impact. — [Azure Architecture Center, Pipes and Filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)
- The same page lists when it "might not be useful": synchronous request-response, steps that cannot be separated cleanly, or a need for one atomic transaction across filters. — [Pipes and Filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)
- The Azure samples repo (`mspnp/cloud-design-patterns`) is an index linking patterns to sample code; the pattern guidance itself lives on learn.microsoft.com. — [README.md](https://raw.githubusercontent.com/mspnp/cloud-design-patterns/master/README.md) (fetched; upstream repo verified)
- The Pipes and Filters sample is a three-step image pipeline on Azure Functions with storage queues as pipes, and it notes the first two filters could be reordered. — [pipes-and-filters/README.md](https://raw.githubusercontent.com/mspnp/cloud-design-patterns/master/pipes-and-filters/README.md)

### Inferences
- The "use when / might not be useful when" format is more practical than a plain catalog. Factory guidance should adopt that shape: one line on the trigger and one on the anti-trigger.
- Google's "solve now, not speculated future" rule and the YAGNI rule in the active Ponytail mode say the same thing. They reinforce each other.

### Gaps
- Azure pattern pages were not fully fetched. Only the Pipes and Filters "when to use" and "might not be useful" sections were verified. Other patterns (Saga, Sharding, Rate Limiting) were not read.
- Google's review guidance is about code review, not a design catalog. It gives no list of approved patterns, so it cannot tell Factory which patterns to standardize.

## Concrete, enforceable coupling rules

### Takeaway
Architecture rules work best as executable checks in CI, not as prose. ArchUnit (Java) and dependency-cruiser (JS/TS) both encode layer, cycle, and forbidden-dependency rules as code that fails the build.

### Cited Findings
- ArchUnit's README: it "check[s] dependencies between packages and classes, layers and slices, check[s] for cyclic dependencies," and runs as "plain Java unit testing." — [TNG/ArchUnit README](https://raw.githubusercontent.com/TNG/ArchUnit/main/README.md)
- ArchUnit's user guide has a layered-architecture rule: layers defined by package (`.layer("Controller").definedBy("..controller..")`) and access rules like `whereLayer("Controller").mayNotBeAccessedByAnyLayer()`. — [ArchUnit user guide, 4.6 Layer Checks](https://www.archunit.org/userguide/html/000_Index.html#_layer_checks) (guide index verified; section text read only in the index, not the full page)
- ArchUnit also provides cycle checks. — [ArchUnit user guide, 4.7 Cycle Checks](https://www.archunit.org/userguide/html/000_Index.html#_cycle_checks) (anchor verified in index)
- dependency-cruiser validates dependencies "against (your own) rules" and reports violations; it runs as a dev dependency. — [dependency-cruiser README](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/README.md)
- dependency-cruiser has a `circular` rule: a `forbidden` rule with `"to": { "circular": true }` flags each dependency that returns to its start. — [rules-reference.md, `circular`](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/rules-reference.md)
- dependency-cruiser's rules-reference shows a `required` section, where a module "must" depend on something (for example, controllers must depend on a base controller). — [rules-reference.md, `required`](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/rules-reference.md)
- dependency-cruiser's reference includes a published example rule `no-non-package-json` with the rationale "because an npm i --production will otherwise deliver an unreliably running package." — [rules-reference.md, example rules](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/rules-reference.md)
- dependency-cruiser's reference also covers `orphan` detection and notes that orphans "might need special attention" (for example, unfinished code merged anyway). — [rules-reference.md, orphans](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/rules-reference.md)
- dependency-cruiser's reference gives an example for a known-knot exception in cycle rules, which shows a cycle rule can allow documented exceptions instead of failing on all cycles. — [rules-reference.md, `circular` knot examples](https://raw.githubusercontent.com/sverweij/dependency-cruiser/main/doc/rules-reference.md)

### Inferences
- A useful Factory rule set has three parts: layer direction (for example, no reverse dependencies), no cycles, and required or forbidden edges per module. Each can be a `forbidden`/`required` entry in dependency-cruiser or a layered rule in ArchUnit.
- Start cycle checks as a warning or with a documented exception list, not as a hard failure on existing code. The reference's knot example supports this.

### Gaps
- No upstream example was verified for a non-Java or non-JS language beyond these two tools. If Factory covers other stacks, the equivalent tool needs its own check.
- The ArchUnit cycle and layer sections were verified only at their anchors in the guide index, not in full text.

## Google review practice (design, complexity, size)

### Takeaway
Google's engineering practices are the most concrete primary source for review rules. They give reviewers a check order (design, functionality, complexity, tests, and so on), and they tie change size to review quality.

### Cited Findings
- Google's reviewer checklist puts design first: "The most important thing to cover in a review is the overall design of the CL." — [looking-for.md, "Design"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#design)
- Google's small-CL guidance says small changes are "Reviewed more quickly," "Less likely to introduce bugs," and "Easier to design well." — [small-cls.md, "Why Write Small CLs?"](https://github.com/google/eng-practices/blob/master/review/developer/small-cls.md#why)
- Google says reviewers "have discretion to reject your change outright for the sole reason of it being too large." — [small-cls.md](https://github.com/google/eng-practices/blob/master/review/developer/small-cls.md#why)
- Google asks for tests in "the same CL as the production code unless the CL is handling an emergency." — [looking-for.md, "Tests"](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#tests)

### Inferences
- The "tests in the same change" and "small change" rules are the most transferable to Factory workers, because they can be checked during review without tooling.

### Gaps
- Google's guidance is written for review, not for designing a system. It does not define a pattern set.
- Google does not give numeric line limits in the fetched text, so any Factory size threshold would be a local choice, not a sourced one.

## What Factory should adopt

- **Adopt:** a short "use when / avoid when" entry per pattern, taken from the Azure format.
- **Adopt:** the Google order of review concerns: design, then functionality, then complexity, then tests.
- **Adopt:** a small CI check per repo that encodes layer direction and forbidden imports, using ArchUnit (Java) or dependency-cruiser (JS/TS). Start in warn mode for existing violations.
- **Adopt:** the Google "solve the present problem" rule as an explicit review question.
- **Avoid:** copying a pattern catalog. The sources do not show that catalogs improve outcomes.
- **Avoid:** blanket circular-dependency bans on existing code without an exception list.
- **Avoid:** any claim that these rules improve quality. None of the fetched sources provides empirical evidence for that.

## Verification status

- Verified by fetching text: Google `looking-for.md` (Design, Complexity, Tests), Google `small-cls.md` (Why), ArchUnit README, dependency-cruiser README, dependency-cruiser `rules-reference.md` (circular, required, orphan, no-non-package-json), Azure Pipes and Filters page (use and avoid lists), Azure samples README and pipes-and-filters README.
- Not verified in full: ArchUnit user guide sections 4.6 and 4.7 (read only the index and the code examples shown there); Azure patterns other than Pipes and Filters.
- Not checked: any empirical study on pattern effectiveness. None was found in these sources.
