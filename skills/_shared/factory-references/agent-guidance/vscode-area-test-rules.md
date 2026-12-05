# VS Code: area-specific test instructions

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [microsoft/vscode/src/vs/platform/agentHost/test/node/AGENTS.md](https://github.com/microsoft/vscode/blob/cfa356c010726b46aa762a6a0456499d496f8d72/src/vs/platform/agentHost/test/node/AGENTS.md)
License: MIT · [Local license](../licenses/vscode.txt)

## Upstream lines 1–3

````text
# Agent host unit tests

For tests in this area that touch the SessionDatabase, they MUST use an in-memory database, not a real database file on disk. Use `SessionDatabase.open(':memory:')` and see the examples from existing tests.
````

