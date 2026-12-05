# Google TypeScript: assertions and unknown

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [google/styleguide/tsguide.md](https://github.com/google/styleguide/blob/d565ff3b40f1e87822b55d1dff2207ce924c4707/tsguide.md)
License: CC BY 3.0 · [Local license](../../licenses/google-styleguide.txt)

## Upstream lines 3062–3120

````text
#### Type and non-nullability assertions

Type assertions (`x as SomeType`) and non-nullability assertions (`y!`) are
unsafe. Both only silence the TypeScript compiler, but do not insert any runtime
checks to match these assertions, so they can cause your program to crash at
runtime.

Because of this, you *should not* use type and non-nullability assertions
without an obvious or explicit reason for doing so.

Instead of the following:

<div class='badcode'></div>

```ts
(x as Foo).foo();

y!.bar();
```

When you want to assert a type or non-nullability the best answer is to
explicitly write a runtime check that performs that check.

<div class='goodcode'></div>

```ts
// assuming Foo is a class.
if (x instanceof Foo) {
  x.foo();
}

if (y) {
  y.bar();
}
```

Sometimes due to some local property of your code you can be sure that the
assertion form is safe. In those situations, you *should* add clarification to
explain why you are ok with the unsafe behavior:

<div class='goodcode'></div>

```ts
// x is a Foo, because ...
(x as Foo).foo();

// y cannot be null, because ...
y!.bar();
```

If the reasoning behind a type or non-nullability assertion is obvious, the
comments *may* not be necessary. For example, generated proto code is always
nullable, but perhaps it is well-known in the context of the code that certain
fields are always provided by the backend. Use your judgement.

<div class="numbered"></div>

<a id="type-assertions-syntax"></a>
````

## Upstream lines 4380–4409

````text
#### Using `unknown` over `any`

The `any` type allows assignment into any other type and dereferencing any
property off it. Often this behaviour is not necessary or desirable, and code
just needs to express that a type is unknown. Use the built-in type `unknown` in
that situation — it expresses the concept and is much safer as it does not allow
dereferencing arbitrary properties.

<div class='goodcode'></div>

```ts
// Can assign any value (including null or undefined) into this but cannot
// use it without narrowing the type or casting.
const val: unknown = value;
```

<div class='badcode'></div>

```ts
const danger: any = value /* result of an arbitrary expression */;
danger.whoops();  // This access is completely unchecked!
```

To safely use `unknown` values, narrow the type using a
[type guard](https://www.typescriptlang.org/docs/handbook/advanced-types.html#type-guards-and-differentiating-types)

<div class="numbered"></div>

<a id="any-suppress"></a>
````

