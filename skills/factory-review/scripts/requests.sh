#!/usr/bin/env bash
# List open PRs requesting my review. Skips PRs where I already left review threads that are still unresolved.
# Output TSV: status  repo#number  updated  title   (status: review | skip-unaddressed:<n>)
set -euo pipefail
me=$(gh api user -q .login)
gh api graphql --paginate -f q="is:pr is:open review-requested:$me" -f query='
query($q:String!,$endCursor:String){ search(query:$q,type:ISSUE,first:50,after:$endCursor){
  pageInfo{hasNextPage endCursor}
  nodes{... on PullRequest{ number title updatedAt repository{nameWithOwner}
    reviewThreads(first:100){nodes{isResolved comments(first:1){nodes{author{login}}}}}}}}}' \
| jq -r --arg me "$me" '.data.search.nodes[]
  | ([.reviewThreads.nodes[] | select(.isResolved|not) | select(.comments.nodes[0].author.login==$me)] | length) as $open
  | [ (if $open>0 then "skip-unaddressed:\($open)" else "review" end),
      "\(.repository.nameWithOwner)#\(.number)", .updatedAt[0:10], .title ] | @tsv'
