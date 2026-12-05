# dependency-cruiser: detecting dependency cycles

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [sverweij/dependency-cruiser/doc/rules-reference.md](https://github.com/sverweij/dependency-cruiser/blob/4a364f63fcb23cf85e6412f280b65a1a668d4343/doc/rules-reference.md)
License: MIT · [Local license](../licenses/dependency-cruiser.txt)

## Upstream lines 723–741

````text
### `circular`

A Boolean indicating whether or not to match module dependencies that end up
where you started (a.k.a. circular dependencies). Leaving this out => you don't
care either way.

For example, adding this rule to the "forbidden" section in your
.dependency-cruiser.js will issue a warning for each dependency that ends
up at itself.

```json
{
  "name": "no-circular",
  "severity": "warn",
  "from": { "pathNot": "^(node_modules)" },
  "to": { "circular": true }
}
```
````

