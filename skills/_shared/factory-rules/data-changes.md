# Data changes

**Open when:** A change touches persistence, migrations, expensive queries, or concurrency-sensitive writes.

- Name the guarantee that must survive, such as uniqueness, atomicity, or the shape of returned rows. Keep enforcement with its owner.
- Inspect retries, concurrent callers, and deployment order where relevant. A single successful write does not prove concurrent writes are safe.
- Judge cost against the actual predicate, access patterns, and expected load. Use authorized evidence only; this reference does not grant permission to run SQL or connect to a database.

[Back to Factory Engineering Rules](../factory-engineering-rules.md)
