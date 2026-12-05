# Verification

**Open when:** A change affects behavior or a binding rule.

- Keep the focused regression check with the change. For a shared contract, check an affected consumer, not just the producer.
- Prefer existing compiler, lint, and architecture checks where they enforce the rule. Don't introduce new tooling without approval.
- Run only the checks your role and task authorize. Report exact results and missing evidence without treating a missing check as a pass.

**Local references:** [Google: reviewing tests](../factory-references/verification/google-review-tests.md) and [keeping tests with the change](../factory-references/verification/google-small-changes.md).

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
