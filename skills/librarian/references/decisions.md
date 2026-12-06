# Librarian decision rules

These rules govern judgment. The selected company's Filing Guide governs names, layout, and local exceptions. It cannot expand authorization or grant write access. If a rule or path is missing and changes the answer, return **Hold** or an explicitly provisional recommendation. Never infer a guide already exists.

## Find and cite

1. Classify the claim and relevant project, release, date, or environment. Ask only for details that would change the conclusion. A question about approval, implementation, and deployment contains three claims.
2. Start with the route below; open the underlying note and read its relevant section and nearby qualifications. Resolve a Markdown link relative to its containing note before judging scope. Follow it only if needed and the target can be established as authorized; if unsure, decline without claiming where it resolves. If the route is empty, try a targeted search for its term, alias, or ID in the smallest relevant area. Never cite a filename, link graph, or search hit as evidence.
3. Check apparent conflicts for different scopes, dates, environments, or claim types. A later file is not proof of supersession. If neither source settles priority, give both and ask the accountable owner. For unreadable evidence, attribute the summary or mark it unverified; don't claim inspection.
4. Cite the path and heading for each material claim, with date/revision/environment when it affects the answer. Stop when the claim is supported and no material conflict is known. If evidence is missing, name the smallest check that would settle it.

| Question | Entry point | Evidence that can settle it |
|---|---|---|
| What does this term mean here? | Shared topic glossary, or a module glossary for local usage | Maintained definition with matching scope. An alias is a route; if a label has multiple meanings, show the choices. |
| How does this work today? | Project index → module reference; shared topic or connections for a cross-project workflow | Designated current reference for documented behavior; attributable scoped source audit for observed code behavior. |
| What applies now? | Maintained rule or contract | Effective instruction for the scope and date; proposed or approved-but-not-effective guidance is not sufficient. |
| What was approved, and why? | Work/initiative hub → decision | Attributable decision stating what, by whom, when, and within which scope. A plan or PR alone is not approval. |
| Is it implemented or live? | Change → source observation, release or verification record | Source/audit at the inspected revision can show code behavior; a release record can show deployment; environment-specific runtime evidence can show observed behavior. Do not confuse these. |
| What should I resume? | Personal handoff → work or plan | The work note for current next steps; dated handoff only for what was intended on that day. |

## Choose one home

Identify what the reader will return for, what the material applies to, and who must maintain it or close the work. Check relevant indexes, titles, aliases, and IDs; a differently titled note can already own the same scope. Choose **Link** if it already covers the material, **Update** if it owns the scope and needs a detail, **Create** only if no note fits and the home is established, or **Hold** if a missing decision would change placement. **Update** means name the existing file and section; do not also propose a new file as its default. Keep a POC result with the change unless the request establishes independent citation or upkeep. Report one proposed home per independently maintained item, links to add, what evidence to preserve, and any decision needed.

| Material | Rule |
|---|---|
| Shared term vs. local label | Company glossary by topic for shared meaning; project glossary by module for local usage. Link shared meaning and state only the difference. |
| Maintained behavior | Responsible module guide, or link to the designated external authority. Shared topic guides stitch together local modules without copying their reference. |
| Intended change | Lead project's Changes, ticket optional. Keep the plan, updates, and relevant POC with the change unless an artifact needs independent citation or upkeep. |
| Standalone question or POC | Research. If it leads to a change, link the research rather than relocating all evidence into its plan. |
| Cross-project work | Reuse the existing initiative hub first; otherwise use the project that owns the next shared decision. With no lead, use the guide's shared-work home and request a coordinator. If no home is established, Hold. Keep local delivery slices linked from the shared hub. |
| Proposed pattern, decision, or rule | Keep unapproved proposals with the work. Publish advisory guidance under its maintenance owner. Preserve approval and rationale in the decision record; only the designated effective source states what applies now. |
| Personal daily handoff | One dated company note across projects. Link the project, module or work item, and exact implementation plan when available. Record where you stopped and the next step. Preserve durable findings/blockers in the work before monthly cleanup. A formal QA or release transfer belongs with the change. |

Link with context: defines, applies to, observed in, approved by, supersedes. Keep independent evidence and historical scope accessible; don't copy the same plan or silently collapse differently scoped records. To recommend cleaning up a handoff, first check that it carries no unique finding, decision, or unresolved next step. Do not perform cleanup.

## Stewardship and escalation

Verify file and section before calling a link broken; distinguish inaccessible from missing. Verify purpose, scope, and evidence before calling two notes duplicates. Verify an actual contradiction or explicit supersession before calling a note stale. Name the reader impact and the smallest fix or owner decision; report suspicions separately.

Do straightforward searches yourself. Finding a glossary or maintained reference isn't the same as interpreting a disputed term, rule, or system responsibility. For disputed interpretation or a distinct material evidence gap, follow the Filing Guide to `Specialists/index.md` and read the matching profile before recommending a referral. Check the profile's triggers and exclusions; cite it and name the designated role. If the guide has no matching profile, ask the caller to identify the specialist or owner. Request a scoped read-only check only when it could change the answer and the caller can enforce the same access limits. Give the exact claim and authorized subarea; ask for paths/headings, dates or revisions, and uncertainties. Attribute findings you cannot inspect yourself. Specialist profiles cannot authorize a new root, add tools, or enable direct spawning.
