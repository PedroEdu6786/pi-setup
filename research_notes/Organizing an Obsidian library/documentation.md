# Documentation architecture and working records

## 1. What is the note for, and where should it live?

### Takeaway
File by the responsibility that outlasts the note or the work that produced it; use the reader’s purpose to shape the contents. The proposal for approval is two kinds of home, **ongoing ownership** and **time-bound work**, without requiring two new folder trees or four folders per service.

### Cited Findings
- Diátaxis distinguishes tutorials (learn by doing), how-to guides (perform a real task), reference (look up facts needed in work), and explanation (understand). Its application guidance specifically discourages starting by making four empty sections; it recommends iterative improvement. — [Diátaxis compass](https://diataxis.fr/compass/), [How to apply Diátaxis](https://diataxis.fr/how-to-use-diataxis/)
- PARA distinguishes short-term, goal-directed Projects from ongoing Areas of responsibility, topical Resources, and inactive material retained in Archives. It is a filing model, not a scheme for identifying authoritative business rules. — [Tiago Forte, The PARA Method](https://fortelabs.com/blog/para/)
- Python’s PEP process generally treats resolved proposals as historical documents and directs readers to separate maintained references for expected behavior. — [PEP 1, PEP Maintenance](https://peps.python.org/pep-0001/#pep-maintenance)

### Inferences
- **Adopt:** Give a maintained page one authoritative home under its ongoing scope (e.g., `Accounts / How to reconcile a failed export`) and an owning role/team. Give a work record one home with the initiative, investigation, or operational event (e.g., `Work / Retry export investigation`). Link from other contexts rather than copying. A durable owner home may have links to active work, decisions, and historical records, without classifying them as current guidance. If an existing runbook or contract is canonical elsewhere, link to it instead of forking it.
- **Simple filing test:** “Would the answer still need maintenance if the work ended tomorrow?” If yes, it belongs with the ongoing owner. “Does this say what we observed, tried, decided, or handed off at a given time?” Keep it as a work/history record. Retained records can be long-lived without being the place to learn current behavior. A mixed note can stay together while exploratory; extract only the independently reusable, reviewed part.
- **Skip:** Top-level folders for all four Diátaxis document forms, a mandatory global taxonomy of teams or topics, and automatic archive moves. Treat Resources as optional non-authoritative reading; archive is a lifecycle decision, not a trust label. Keep active work easy to find without relying on permanent project folders or company-specific organization charts.
- **Example:** Under `Accounts`, “First reconciliation with sample data” is a tutorial; “Reconcile a failed export” is a how-to; “Export state values” is a reference; “Why reconciliation is separate from delivery” is an explanation. The failed-export investigation can link to all four, but remains a dated event record.

### Gaps
- These sources do not validate an optimal Obsidian tree, universal naming scheme, or folder-vs-property choice; the proposed split is a synthesis. Local owner naming, access, and retention constraints still need approval.

## 2. What should a work record contain when a ticket is optional?

### Takeaway
Anchor work to a named outcome or question, not a tracker ID. A small current-state record can carry an investigation or handoff; make a separate postmortem or follow-up ticket only when it adds a durable record or accountability that is otherwise missing.

### Cited Findings
- Google SRE distinguishes a functional live incident state document, with the most important information at the top, from the retrospective record. It recommends explicit transfer of incident command, firm acknowledgment, and communication to other responders. — [Google SRE, Managing Incidents](https://sre.google/sre-book/managing-incidents/)
- For significant incidents, Google uses pre-agreed postmortem triggers and reviews impact, causes, action plans, and potential follow-ups before wider sharing; the retained postmortem is a learning record. — [Google SRE, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)
- The GOV.UK Service Manual recommends prototypes scoped to the riskiest assumptions rather than production-quality builds. An alpha should support a move-forward, stop, or repeat decision based on evidence and success metrics. — [GOV.UK, How the alpha phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works)

### Inferences
- **Adopt:** For cross-session/shared work, start with **question or outcome, owner, last updated, current state, evidence/source links, and next action or closeout**. Use the note title/link as the stable handle whether or not a ticket exists. Add a tracker link when another team, committed delivery, formal approval, or local queue requires tracked action. If a ticket exists, keep commitments/status in their designated tracker and evidence/rationale in the record; link both directions when practical. Skip a formal record for disposable one-session scratch work unless evidence or commitments need preserving.
- **Handoff:** Update the current work record rather than generating a new file each shift: recipient, as-of time, status/blocker, exact next step, and evidence link. A handoff message points there. For consequential work, ownership remains explicit until acknowledged; an everyday asynchronous note does not need incident-command ceremony. Example: “Awaiting Rowan’s acknowledgment; 14:20 UTC; test export reproduces duplicates, production impact unknown; next compare run A and B timestamps; evidence linked.”
- **Investigation/POC:** Add assumption, test conditions and success bar, observations, limitations, and go/stop/retest. Example: “Can a retry preserve a single export record? Success: 0 duplicates across 20 synthetic retry trials. Observed 0/20 for sequential retries; concurrent retries untested. Retest before proposing rollout.” Keep negative findings and links to artifacts; do not label the result a production guarantee. If it produces reliable reusable advice, publish a scoped update owned by the service and link back to the experiment.
- **Skip:** Required ticket numbers, one note per event/update, copying whole chats into handoff notes, and a full postmortem for every small investigation. One living record can hold the work history and conclusion if that is enough.

### Gaps
- Ticket-optional work and tracker thresholds are proposed, not requirements established by these sources. Existing obligations for delivery, incident/privacy reporting, audit, and evidence retention override the lightweight default.

## 3. How do we distinguish a draft pattern, an adopted rule, and decision history?

### Takeaway
Evidence can justify proposing a change, but it cannot adopt it. Link the proposal/evidence to the explicit decision and to the maintained current rule; mark the rule effective only for the scope and timing actually approved.

### Cited Findings
- Michael Nygard recommends a short ADR per architecturally significant decision with title, context, decision, status, and consequences. His example separates proposed from accepted, and retains reversed decisions with a link to their replacement. — [Michael Nygard, Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- Python separates a draft’s editorial/publication review from acceptance by the responsible authority, links resolutions to the actual decision, and distinguishes acceptance from final implementation. — [PEP 1, PEP Review and Resolution](https://peps.python.org/pep-0001/#pep-review-resolution)

### Inferences
- **Adopt:** Mark proposals **Draft / not authoritative** until an accountable role accepts them. Put the decision, approver/role, date, scope, and rationale in the record. The current rule should state where it applies, whose responsibility it is, and when it takes effect; an accepted but not-yet-effective change must not replace live instructions without a clear effective date or rollout condition. Keep declined/withdrawn proposals findable as history. When replacing a rule or important decision, mark the predecessor superseded and link to the replacement; update the owner’s maintained guidance.
- **Example:** One team’s POC suggests “prefer a single export ID.” That is a draft pattern, even if linked widely. The service owner later accepts “retry requests in the billing exporter must reuse the original ID” for that exporter only, with effect after rollout. The original POC and short decision stay linked; the `Accounts / Export retry contract` page states the effective rule. A different exporter is outside scope until separately approved.
- **Skip:** ADRs for routine editorial changes, mandatory numbering and committee review for every note, and granting authority through folder membership, repetition, backlinks, or draft publication alone. Keep the decision in the proposal itself if sufficiently short and attributable; make a separate ADR only when the history is easier to understand that way.

### Gaps
- The local authority for each domain and what counts as a formally adopted rule remain approval decisions; PEP/ADR mechanics are precedents, not a universal standard. Verification scope: the cited first-party public pages were retrieved and read via curl; this was a targeted comparison, not a systematic survey or validation against an existing vault. No private context was sent to the web and no GitHub repositories were scouted.
