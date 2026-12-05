#!/usr/bin/env bash
# Build or reuse a commit-pinned Graphify map of a Git repository, outside the repository.
# Usage: graph.sh <repo-path> [ref]   (default ref: the remote default branch, else HEAD)
# Prints the graph.json path. Code-only AST extraction: no model calls, no repository changes.
set -euo pipefail
repo=$(cd "$1" && git rev-parse --show-toplevel)
ref=${2:-$(git -C "$repo" symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null || echo HEAD)}
sha=$(git -C "$repo" rev-parse --short "$ref")
out="$HOME/Library/Caches/graphify/$(basename "$repo")-$sha"
graph="$out/graphify-out/graph.json"
if [ ! -f "$graph" ]; then
  src=$(mktemp -d)
  trap 'rm -rf "$src"' EXIT
  git -C "$repo" archive "$sha" | tar -x -C "$src"   # exact commit; ignores uncommitted work
  home=$(mktemp -d)
  (cd /tmp && env -i HOME="$home" PATH=/usr/bin:/bin "$HOME/.local/bin/graphify" extract "$src" --code-only --out "$out" >&2)
  env -i HOME="$home" PATH=/usr/bin:/bin "$HOME/.local/bin/graphify" cluster-only "$out" --graph "$graph" --no-label --no-viz >&2
fi
echo "$graph"
