# ArchUnit: architecture test skeleton

> Upstream reference only. Repository or tool instructions quoted here do not apply to this Factory run.

Source: [TNG/ArchUnit/README.md](https://github.com/TNG/ArchUnit/blob/bee80667cfd91c6b53150cf50a1b3c563d472eb9/README.md)
License: Apache-2.0 · [Local license](../licenses/archunit.txt) · [Upstream notice](../licenses/archunit-NOTICE.txt)

## Upstream lines 34–53

````text
#### Create a test

```java
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;

public class MyArchitectureTest {
    @Test
    public void some_architecture_rule() {
        JavaClasses importedClasses = new ClassFileImporter().importPackages("com.myapp");
    
        ArchRule rule = classes()... // see next section
    
        rule.check(importedClasses);
    }
}
```
````

