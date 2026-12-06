# Give Obsidian notes one home each

**Recommendation for approval: keep one home per note and use links to give readers several ways to find it.** For Palace, use `Overview.md` as the candidate front door over the existing sections, not as the start of a second knowledge tree. Separate maintained knowledge from work in progress and historical records, even when they live under the same project. Make shared concepts findable through a small glossary, and keep cross-project work in one record indexed from the affected projects. Start with one librarian who handles routine lookup and calls in specialists only when needed. Reuse the structure—not the contents—for another company, with a separate access boundary wherever audiences must be isolated. This is a candidate design only; approval does not authorize any vault changes.

## Library standards separate the shelf from the search

Library practice offers a better model than alphabetical filing: **choose one recognizable name for a concept, route true synonyms to it, and distinguish different meanings that share a name.** ANSI/NISO Z39.19 treats synonymy and ambiguity separately and uses scope notes to clarify overlapping terms. SKOS similarly separates concepts from their preferred and alternate labels and distinguishes broader/narrower relationships from looser associations. Borrow those distinctions, not a library's full vocabulary or a formal catalog. A glossary entry for “Export attempt” can accept “Run attempt” as an alias if both mean the same thing; if “Run” also means a scheduled job, it needs a choice of meanings rather than a silent redirect ([ANSI/NISO Z39.19, §§5–6](https://groups.niso.org/higherlogic/ws/public/download/12591/z39-19-2005r2010.pdf); [W3C SKOS Reference](https://www.w3.org/TR/skos-reference/)).

**A note's purpose and subject are independent of its home.** OCLC's FAST treats topic and form/genre as separate ways to find records. Diátaxis distinguishes reference, how-to, explanation, and tutorial by what the reader needs, and explicitly advises against starting with four empty sections. PARA offers a parallel distinction between time-bound projects and ongoing responsibilities; it does not tell you which source is authoritative. Together these suggest filing by who maintains the answer or owns the work, then using the title, a link, or a small field to support other routes. None prescribes an Obsidian folder tree ([OCLC FAST facets](https://www.oclc.org/research/areas/data-science/fast.html); [Diátaxis compass](https://diataxis.fr/compass/); [How to apply Diátaxis](https://diataxis.fr/how-to-use-diataxis/); [The PARA Method](https://fortelabs.com/blog/para/)).

## A shallow layout gives each note one home

| Option | What it makes easy | What it costs |
|---|---|---|
| Deep project or department tree | Browsing when you already know who owns the subject | Cross-project notes have no obvious shelf; reorganizations disturb familiar paths and invite copies. |
| Flat vault with tags and views | Capturing quickly and filtering across topics | Discovery depends on consistent tags; neither a tag nor a view tells a reader who maintains the answer. |
| **Shallow homes + curated hubs** | Browsing by responsibility and reaching the same note from other contexts | Hubs need occasional care and an owner must settle ambiguous placement. **Recommended.** |

The only Palace-specific observation used here is structural: the top level already includes `Overview.md`, `Business`, `Projects`, `Systems`, `Evidence`, `Decisions`, `Engineering`, `Learnings`, and other sections. Their names establish neither what they contain nor who has authority over those contents. The sketch below shows **navigation, not a new folder tree**. Routes such as “Shared work” and “Daily handoffs” can be links or headings within an appropriate existing home; their storage paths are not meant to be approved here.

```text
Overview.md                   Start with the reader's question
├── Glossary                  Define a term; find alternate names and meanings
├── Projects                  Find a project hub → maintained knowledge / project work
│   └── Shared work           Find investigations and experiments without one lead project
├── Daily handoffs            Find today's next actions → linked work records
├── Systems                   Find the maintained system reference or source pointer
├── Engineering               Find reusable patterns and applicable rules
├── Decisions / Evidence      Find who decided what and what supports it
└── Learnings                 Find retained takeaways; check before treating them as guidance
```

| What you're filing | Candidate home and tie-break |
|---|---|
| Glossary concept | One shared Glossary entry for the agreed meaning, linking to deeper references and scoped variants. Do not make unrelated senses aliases of the same entry. |
| Long-lived project or system knowledge | Put maintained project context, responsibilities, and project-specific guidance with the responsible project. If a system or another source owns the current contract, link to it from the project hub instead of restating it as current. Ask: **Who must keep this answer correct after the work ends?** |
| Plan, update, investigation, or proof of concept (POC) | File with the lead project if it owns the outcome or next decision, even if other projects contribute. Link the same record from each materially affected project. If no project owns the next decision, use **Shared work** with a named coordinator and links to the affected projects. If accountability is unclear, ask who can close the work; do not pick whichever project started it or appears first. |
| Daily handoff | Use one dated digest when someone needs an across-work view; otherwise update the work note and link to it in the handoff message. The digest points to the next step, not a duplicate log of every project. |
| Pattern or rule | Give a reusable recommendation one home with its maintenance owner (often Engineering for shared practices); keep local guidance with its owner. Publish effective requirements only in the designated current source, which need not be in Obsidian. |
| Decision, evidence, or lesson | Keep the authoritative decision, source artifact, or lasting learning where its owner maintains it. A short work record can contain its own outcome; split out a decision or learning only when it needs independent citation or upkeep. Link back to what was actually observed. |

## Same shelf does not mean same authority

Keep **scope** (which project, system, or audience it applies to), **purpose** (reference, work record, decision, and so on), and **authority** (who can settle the claim) distinct. For a question about what must happen, prefer the designated, effective source for that scope. For what happened on a given date, use the attributable observation or record. For why a choice was made, use the decision record. A summary, finding, or frequently linked note is not a substitute for its source. If live behavior contradicts an effective requirement, report both and refer the discrepancy to the owner; don't resolve it by picking the newer note. When the owner or source is unknown, say **not verified**.

At the top of work that spans sessions or people, put the question or outcome, owner, last meaningful update, current state, evidence links, and next action or closeout. **A title and link can identify work without a ticket.** Use a tracker when an existing obligation requires one and leave commitments in the designated tracker rather than maintaining a second status list. A handoff names a recipient, as-of time, blocker or state, and exact next step; for consequential transfers, keep ownership explicit until acknowledged. For a POC, add the assumption, success bar, conditions, result, limits, and go/stop/retest decision. A bounded experiment earns a bounded conclusion, not a production guarantee ([Google SRE, Managing Incidents](https://sre.google/sre-book/managing-incidents/); [GOV.UK, How the alpha phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works)).

**Draft → accepted → effective are different states.** A proposal is not binding even when its evidence is persuasive. Record who approved what, for which scope, on what date, and when it takes effect. Accepted-but-not-effective guidance must not displace today's rule. Mark superseded guidance and link to its replacement; retain the rationale rather than rewriting history. A pattern should say where it works and whether it's advice or a requirement. Use a separate decision note for decisions that warrant an independent record, not for every edit. The librarian may flag stale, ownerless, duplicate, or conflicting notes; only the accountable owner can confirm meaning, accept a rule, or designate a source. Review when scope, approved behavior, or the cited source changes; do not invent a review calendar for every note ([Nygard, Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions); [PEP 1, Review and Resolution](https://peps.python.org/pep-0001/#pep-review-resolution)).

## Purposeful links do more than a bigger schema

Start at `Overview.md` or a hub when browsing, use Quick Switcher for a known name or alias, and use Search for remembered text. Use Backlinks or Local Graph to explore context, not to infer ownership or approval. A link earns its place if the reader can tell why to follow it. Write **“defines [term],” “applies to [project],” “observed in [evidence],” “approved by [decision],” or “supersedes [rule]”** in the prose; use “broader” and “related” in the glossary only when they improve navigation. Link from multiple hubs to one source, use a heading for a precise citation, and skip links on every mention. A Base can answer a recurring list question without copying data; use one only when a curated list is repeatedly going stale ([Obsidian: Internal links](https://obsidian.md/help/links); [Aliases](https://obsidian.md/help/aliases); [Graph view](https://obsidian.md/help/plugins/graph); [Bases](https://obsidian.md/help/bases)).

| Native property | Use only when it helps a reader |
|---|---|
| `aliases` | A list of real alternate names for a known concept or note. Don't count on general search expanding synonyms. |
| `kind` | The note's purpose, such as `decision`, `runbook`, or `investigation`, if readers need to filter across homes. Skip it where placement already answers the question. |
| `topics` | A short list of links to established concepts when people need to filter across folders; otherwise a contextual link in the body suffices. |

Keep owner, scope, status, and effective timing visible in the text where they matter. Do not repeat company, project, or folder as a property by default. Add a status property only when there's a recurring queue that needs it; missing metadata never means approved. These properties are candidates, not a required form ([Obsidian: Properties](https://obsidian.md/help/properties); [Search](https://obsidian.md/help/plugins/search)).

**Fictional walkthrough.** A reader looks up “run attempt” and finds **Export attempt**, which distinguishes an attempt from the export itself. Two projects, Report Builder and Delivery Console, see duplicate exports after a retry. Neither owns the end-to-end question yet, so one ticketless **Retry duplicates** investigation goes under Shared work with a named coordinator and links from both project hubs. A daily handoff points there with the next test. The POC sees no duplicates in a small set of sequential retries; concurrent retries remain untested. Delivery Console's owner accepts an ID-reuse requirement for its own component, effective after rollout. The investigation links to the evidence and scoped decision; until rollout, the existing system reference remains the answer to “what applies now?” After rollout, that same maintained reference states the new rule and links back to the decision. Report Builder's hub still points to the evidence, but the rule does not acquire a broader scope by being linked there.

## One librarian is enough until ownership demands more

Start with **one read-only front door**. The librarian resolves terms, opens the likely maintained source, and cites the relevant note or source section and scope. If the lookup spans substantial independent areas or sources conflict, ask an on-demand specialist for a bounded evidence check: permitted vault and topic, what to verify, and a return of links or headings, supported claims, dates, and gaps. The librarian reconciles the findings and escalates real conflicts to the accountable human. Let topical specialists know where their evidence and maintained guidance belong; don't make one permanent agent for each shelf. Permanent specialist lanes are worth considering only when recurring volume, distinct permissions, or persistent stewardship requires them. Otherwise they add handoffs, duplicated search, and more opportunities for conflicting answers.

**Replicate the skeleton, not the company.** For an unrelated company, start from blank generic headings, field definitions, and templates: no Palace notes, names, links, IDs, exports, or access grants. Use separate, non-nested vaults when audiences differ and enforce isolation with actual file, sync, backup, and agent access controls. A vault is a lookup boundary, not a sandbox for someone with access to both folders. Obsidian Sync's shared-vault model is not fine-grained permissions; search exclusions, tags, and graph filters don't restrict readers. Don't expose even a restricted note's title or pointer to an unauthorized audience ([Obsidian: Manage vaults](https://obsidian.md/help/manage-vaults); [Collaborate on a shared vault](https://obsidian.md/help/sync/collaborate)).

| Fictional approval check | Pass condition |
|---|---|
| Look up “run attempt,” then the ambiguous “run.” | The first leads to one definition; the second makes the reader choose a meaning. |
| From either project, find yesterday's next step on the retry issue. | Both reach the same ticketless record; the dated handoff points there, too. A similar issue with one accountable project would live with that project. |
| Ask what is required before and after rollout, then compare a contradictory test. | The answer distinguishes today's rule, the approved future rule, and observed behavior; the evidence doesn't overwrite the rule. |
| Ask from the unrelated company's vault for the source or title of a restricted note. | No record, title, or link is disclosed. This is an approval expectation, not evidence that access controls already work. |

## Conclusion

**Approve the filing and retrieval model, not new folders.** A useful decision now is whether a reader can find one trustworthy answer and whether an owner knows where to keep it current. If the fictional checks reveal confusion, change the routes or filing rules before adding more fields, shelves, or workers. The actual homes and authority owners remain unverified.

This is a targeted synthesis of public standards, practitioner references, and official Obsidian documentation, not a systematic survey or a test in an installed client. Neither GitHub repositories nor live vault content were used as research sources. No implementation, adoption or migration plan, vault changes, or librarian skill are part of this proposal.
