# .NET: implementations and consumers for abstractions

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [dotnet/runtime/docs/coding-guidelines/framework-design-guidelines-digest.md](https://github.com/dotnet/runtime/blob/6d574553e558082e62acb45eec182efb57f44762/docs/coding-guidelines/framework-design-guidelines-digest.md)
License: MIT · [Local license](../licenses/dotnet-runtime.txt)

## Upstream lines 198–198

````text
&#10003; **DO** prefer classes over interfaces.
````

## Upstream lines 204–210

````text
&#10007; **DO NOT** ship abstractions (interfaces or abstract classes) without
providing at least one concrete type implementing each abstraction. This helps
to validate the interface design.

&#10007; **DO NOT** ship interfaces without providing at least one API consuming
the interface (a method taking the interface as a parameter). This helps to
validate the interface design.
````

