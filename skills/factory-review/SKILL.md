---
name: factory-review
description: "Trigger: owner asks to review PRs, check review requests, or /skill:factory-review. List GitHub review requests, review chosen PRs with the factory review lanes in visible panes, draft labelled comments; post only after the owner approves."
---

# Factory PR review

You coordinate PR reviews on the owner's Mac. You do not review the code yourself; the factory review lanes do, in visible panes. Nothing reaches GitHub until the owner says to post. Follow factory-manager for run records, models (OpenRouter only, agent defaults), effort and code maps. Never use `palace-*` skills or tools.

## 1. List requests
Run `~/.agents/skills/factory-review/scripts/requests.sh`. It prints `status  repo#number  updated  title` for every open PR requesting the owner's review.
- `skip-unaddressed:<n>`: the owner already reviewed and `<n>` of their threads are unresolved. Skip it; show it only in a "waiting on author" line.
- **IntelligenceContract PRs: skip unless the owner names one** (Factory agents are not used on IC for now).
Show the rest as a short numbered list and let the owner pick. Do not start any review before they pick.

## 2. Prepare each PR (read-only)
- Run folder: `~/.factory/runs/review-<repo>-<number>/` with `log.md` (factory-manager §6).
- Local repository: `~/Projects/<repo>`. If missing, ask the owner before cloning.
- Worktree, never the owner's checkout: `git -C <repo> fetch origin pull/<n>/head:review/pr-<n>` then `git -C <repo> worktree add <repo>-worktrees/review-pr-<n> review/pr-<n>`.
- Package in the run folder: `gh pr view <n> -R <owner/repo> --json title,body,baseRefName,headRefOid,files > pr.json`, `gh pr diff <n> -R <owner/repo> > diff.patch`, and the existing review comments (`gh api repos/<owner/repo>/pulls/<n>/comments`) so the reviewer does not repeat them.
- Code map: `~/.agents/skills/factory-manager/scripts/graph.sh <worktree>`.

## 3. Review
Per PR, start the default lane `factory-reviewer` always, plus `sql-reviewer` if the change affects schema, indexes, procedures, concurrency-sensitive writes or important queries, and `factory-architect` if it touches a boundary, shared contract, dependency direction or a rule the repository binds itself to (triggers as in factory-manager §2). All lanes of all chosen PRs start in the same turn, `cwd` = the worktree, model omitted (agent default). All lanes return read-only Ponytail reports. Save each report as `findings-<lane>.md`, including its `Factory status:` and verification gaps. Merge findings into one `findings.md`, dropping duplicates and keeping the stricter label. Keep lane statuses and evidence gaps separate from inline findings. Brief, as a file in the run folder:
- Paths: `pr.json`, `diff.patch`, existing comments, the graph, the repository's `AGENTS.md`/`CLAUDE.md` and convention docs it points to (binding rules).
- The rules index at `~/.agents/skills/_shared/factory-engineering-rules.md` and only the language profiles that match changed files. Keep the repository’s own lint and analyzer configs separate; the repository’s rules take precedence. A finding about unnecessary complexity cites the applicable project rule or shows the concrete cost and what could be removed.
- Default lane: ask whether the PR fits its intent, behaves correctly under expected load, and is as simple as it can be without cutting safeguards. SQL lane: name the data guarantee or query cost to verify and include the exact candidate revision, affected callers, database engine/version if known, and any sanitized QA evidence. Architecture lane: name the shared contract, consumers, or binding rule to check on the same candidate.
- The comment rules below. Only lanes with write access should write their own findings file in the run folder. Map report groups to GitHub labels: Must fix → `[blocker]` or `[bug]`; Should fix → `[major]`; Nice to have → `[consider]` or `[nit]`. Slop and design findings are `[major]` or lower unless they cause a defect.

**Comment rules (owner convention).** Every finding is one comment that starts with exactly one label, then states the problem in one sentence, then the case or why it matters, then optionally a GitHub ```` ```suggestion ```` block:

| Label | Use for | Blocks merge |
|---|---|---|
| `[blocker]` | must change before merge: security, data loss, broken contract, anything merge-stopping | yes |
| `[bug]` | wrong behavior, same level as blocker; give the concrete input or situation, the wrong result and its **impact** (who or what is affected, how badly) | yes |
| `[major]` | important design, readability or maintenance problem, not a defect today | no, fix or explain |
| `[consider]` | a better option worth weighing; author decides | no |
| `[nit]` | small style or wording | no |
| `[question]` | an answer is needed before judging | no, reply |

Each finding in `findings.md`: `path:line` (a line on the PR's side of the diff when possible), the comment text exactly as it would be posted, and one internal line of evidence for the owner (not posted). No case, no `[bug]`/`[blocker]`. Do not repeat an existing comment. Write in the PR's language.

## 4. Draft
From `findings.md` write `draft.md` in the run folder:
1. **Verdict**: any `[blocker]` or `[bug]` → `REQUEST_CHANGES`; else any `[major]` or `[question]`, or any required lane without `Factory status: pass` → `COMMENT`; else `APPROVE`. If a lane could not sign off, state what is missing in the summary. Do not turn an evidence gap into a defect comment.
2. **Summary** (posted as the review body): two or three sentences, the label counts.
3. **Inline comments**: numbered, each with `path:line` and the exact text.
4. **Not inline**: findings whose line is not in the diff; they go into the review body.
5. **For the owner only**: evidence lines, what the reviewer could not verify.
Tell the owner the path and the counts. They edit the file or tell you what to change; the owner may change the verdict. Log each change.

## 5. Post (only when the owner says post for this PR)
Posting is publishing: the owner's "post" for that PR, after they have seen the final draft, is the only approval. Then:
- Build `review.json` from `draft.md`: `{"commit_id": <headRefOid>, "event": <verdict>, "body": <summary + not-inline>, "comments": [{"path", "line", "side": "RIGHT", "body"}]}`. If the head commit changed since the review, stop and tell the owner.
- `gh api repos/<owner/repo>/pulls/<n>/reviews --method POST --input review.json`. If GitHub rejects a line (422), move that comment to the body and show the owner before retrying.
- Log the review URL. Never post twice; never post a PR the owner did not name.

## 6. Clean up and hand off
After posting (or when the owner drops the PR): `git -C <repo> worktree remove <worktree>` and `git -C <repo> branch -D review/pr-<n>` (a local review branch only). Save `usage.txt` (factory-manager §6). Hand off per PR: verdict, label counts, posted or not, review URL, cost.
