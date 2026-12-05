# Google: keep related tests with the change

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [google/eng-practices/review/developer/small-cls.md](https://github.com/google/eng-practices/blob/3bb3ec25b3b0199f4940b1aa75f0ac5c5753301c/review/developer/small-cls.md)
License: CC BY 3.0 · [Local license](../licenses/google-eng-practices.txt)

## Upstream lines 187–214

````text
## Keep related test code in the same CL {#test-code}

<a id="test_code"></a> <!-- Keep previous permalink to avoid breaking old links. -->

CLs should include related test code. Remember that [smallness](#what-is-small)
here refers the conceptual idea that the CL should be focused and is not a
simplistic function on line count.

Tests are expected for all Google changes.

A CL that adds or changes logic should be accompanied by new or updated tests
for the new behavior. Pure refactoring CLs (that aren't intended to change
behavior) should also be covered by tests; ideally, these tests already exist,
but if they don't, you should add them.

*Independent* test modifications can go into separate CLs first, similar to the
[refactorings guidelines](#refactoring). That includes:

*   Validating pre-existing, submitted code with new tests.
    *   Ensures that important logic is covered by tests.
    *   Increases confidence in subsequent refactorings on affected code. For
        example, if you want to refactor code that isn't already covered by
        tests, submitting test CLs *before* submitting refactoring CLs can
        validate that the tested behavior is unchanged before and after the
        refactoring.
*   Refactoring the test code (e.g. introduce helper functions).
*   Introducing larger test framework code (e.g. an integration test).
````

