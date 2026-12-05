# Azure: when to use Pipes and Filters

This is a local summary, not a verbatim copy. Source: [Azure Architecture Center: Pipes and Filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters). See also the [cloud design pattern samples](https://github.com/mspnp/cloud-design-patterns/tree/67704230a03a743f5ae3c4a339c715805d26e4eb/pipes-and-filters).

- **Use when:** Processing splits into steps with clear inputs and outputs, and you need to reorder steps, scale them separately, or contain failures between them.
- **Avoid when:** The steps cannot be separated cleanly, the caller needs a simple synchronous response, or the whole operation must be one atomic transaction.
- **Factory takeaway:** Name one requirement that calls for the pattern and one condition that rules it out. Do not replace an adequate in-process flow with a distributed pipeline just because the work has several steps.
