# C# profile

Use for C# files in scope, with the [Factory Engineering Rules](../factory-engineering-rules.md). Repository guidance, the target framework and language version, nullable context, and analyzers take precedence.

- **Interfaces:** Add an interface for a real consumer and implementation, or when the project requires that boundary. Don't add one just to mirror every public method of a concrete class. Follow the project's naming rules.
- **Nullable contracts:** In a nullable-enabled area, use nullable annotations to reflect the caller contract. Narrow or validate before dereferencing; don't use `!` to silence a warning without an established invariant.
- **Exceptions:** Use the project's error conventions. Catch only what this code can handle, translate, or log at the designated boundary. Use `throw;` when rethrowing the same exception, and preserve the original as the inner exception when wrapping it.
- **Async paths:** Preserve the project's cancellation contract. If the caller supplies a cancellation token and a downstream operation accepts it, forward it unless this operation deliberately needs a different lifetime. Don't add async wrappers just to change the shape of a method.
- **Check:** Run the repository's configured build, analyzers, and focused tests for the affected project; note warnings or checks you could not verify.

References: [Local copy of .NET Runtime’s C# instructions](../factory-references/languages/csharp/dotnet-errors-and-contracts.md) and [local copy of the .NET interface guidelines](../factory-references/abstractions-and-interfaces/dotnet-framework-interfaces.md). The repo's supported framework and existing conventions take priority over these defaults.
