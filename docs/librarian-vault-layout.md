# Replicate the Librarian vault layout

Create a separate Obsidian vault for each company that needs its own knowledge and access boundary. Reuse **the layout and blank Filing Guide**, not another company's notes, links, or permissions. The Pi restore installs the [Librarian agent](../pi/agents/librarian.md) and [generic skill](../skills/librarian/SKILL.md), but does not create or migrate a vault. Give the agent an explicitly authorized root, or create a private shortcut from the binding skeleton below.

## Example layout

`Project A` and `Project B` are placeholders for actual projects. The sections below show where notes are filed, not a requirement to fill every folder on day one.

```text
<company-vault>/
├── Overview.md                          Front door: glossary, projects, guide, handoffs
├── Business/
│   └── Glossary/
│       ├── index.md                     Shared terms grouped by business topic
│       └── Payments.md                  Example topic page, not one file per word
├── Projects/
│   ├── index.md
│   ├── Project A/
│   │   ├── index.md                     Modules, local exceptions, and active work
│   │   ├── Glossary.md                  Local terms grouped by module
│   │   ├── Modules/                     Maintained behavior and source pointers
│   │   ├── Changes/                     Plans, updates, and verification; ticket optional
│   │   └── Research/                    Standalone questions and experiments
│   ├── Project B/                       Same entry points, its own modules
│   └── Shared Work/
│       └── index.md                     Initiatives without a lead project
├── Handoffs/
│   ├── index.md                         Personal next-day handoffs; monthly cleanup
│   └── YYYY-MM-DD.md                    A note only on days you need one
└── Filing Guide/
    ├── index.md                         Company filing decisions and routes
    ├── Projects and modules.md
    ├── Work and handoffs.md
    ├── Glossaries and links.md
    ├── Stewardship.md
    └── Specialists/                     Optional; only for designated specialists
        ├── index.md
        └── Example Domain Specialist.md
```

## Set it up

1. **Start with an empty folder.** Run the following from the `pi-setup` checkout. Replace the path and project names before running it. The first `mkdir` fails if the vault folder already exists, so this does not merge a scaffold into an existing vault.

   ```sh
   vault="$HOME/Projects/example-company-library"
   (
     set -eu
     mkdir "$vault"
     cp -R 'skills/librarian/assets/Filing Guide' "$vault/"
     mkdir -p "$vault/Business/Glossary" "$vault/Projects/Shared Work" "$vault/Handoffs"
     for project in 'Project A' 'Project B'; do
       for area in Modules Changes Research; do
         mkdir -p "$vault/Projects/$project/$area"
       done
     done
   )
   ```

2. **Add the entry notes shown in the tree.** Link `Overview.md` to the glossary index, project index, Filing Guide, and handoffs. Each project index links to its modules, glossary, changes, research, and any relevant shared initiative. Use a vault-relative path plus a readable label for repeated filenames: `[[Projects/Project A/index|Project A]]`. Create a module or topic note when you have something to document; don't invent an inventory.
3. **Fill in the [blank Filing Guide](../skills/librarian/assets/Filing%20Guide/index.md).** Replace placeholders with the company's approved paths, exceptions, and retention rules. A project-specific exception belongs on its index. The guide tells the Librarian *where* to file; the [runtime decision rules](../skills/librarian/references/decisions.md) tell it *how* to decide. Keep these separate.
4. **If needed, add a specialist profile.** Link `Specialists/index.md` from the Filing Guide, then link an individual profile from that directory. A profile names the role or agent ID, what triggers a referral, what evidence to return, and when to defer to an owner. It does not grant access, tools, or delegation. V1 asks the caller to route the specialist; if its default workspace is not authorized, the referral stays blocked until access can be restricted.
5. **Open the folder as a vault in Obsidian.** Start at `Overview.md`; use the graph to explore the links after adding them, not to infer authority. Ask Pi, for example: “Use `librarian` with the explicitly authorized root `/absolute/path/to/example-company-library`. Where should I file this result, and what should link to it?” Do not infer isolation from vault names; enforce access separately in file, sync, and agent permissions.

## Optional: create a private company shortcut

Copy the [binding skeleton](../skills/librarian/assets/company-librarian.SKILL.md.template) into a new local skill directory. Run this only after installing the generic skill and creating the vault:

```sh
binding="$HOME/.agents/skills/example-librarian"
(
  set -eu
  mkdir "$binding"
  cp skills/librarian/assets/company-librarian.SKILL.md.template "$binding/SKILL.md"
)
```

Edit the local file: make its `name` match the directory, set a company-specific description, and replace `<absolute-path-to-company-vault>` with the allowed root. Then run `/skill:example-librarian` in Pi (reload if needed). The shortcut passes a focused, read-only brief with the selected root to the generic agent. It doesn't copy the Filing Guide. Keep completed bindings and specialist skills out of Git and shared snapshots; only the placeholder template is published. A missing root or Guide is not permission to try another vault.

## Check the routes with a fictional example

Suppose Project A and Project B investigate duplicate exports. One project owns the next decision, so its change note holds the work and both projects link to it. Only if neither owns the decision and the guide designates Shared Work does the shared hub live there. A POC that tests the change stays with its verification; it does not start a parallel research note. A personal handoff links directly to the project, work item or module, and exact implementation plan when one exists. Keep where you stopped and what to do next; move enduring findings or blockers back to the work before monthly cleanup.

Check that either project index reaches the same work, a shared term leads to the company glossary while a local label leads to the module glossary, and a draft plan is not presented as live behavior. This example contains no vault data and does not require a specialist to run.
