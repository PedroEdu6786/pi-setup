#!/usr/bin/env python3
"""Token and cost report for a Factory run.

Usage: usage.py <manager-session.jsonl>
Follows every subagent_result to the child session (and their children) and sums
the usage Pi recorded on each assistant message, by agent and model.
"""
import json, sys
from collections import defaultdict
from pathlib import Path

def walk(path, label, rows, seen):
    path = Path(path).expanduser()
    if path in seen or not path.exists():
        return
    seen.add(path)
    for line in path.open():
        e = json.loads(line)
        m = e.get("message") or {}
        if e.get("type") == "message" and m.get("role") == "assistant" and m.get("usage"):
            u = m["usage"]
            key = (label, m.get("model", "?"))
            r = rows[key]
            r["turns"] += 1
            r["input"] += u.get("input", 0) + u.get("cacheRead", 0) + u.get("cacheWrite", 0)
            r["cached"] += u.get("cacheRead", 0)
            r["output"] += u.get("output", 0)
            r["usd"] += (u.get("cost") or {}).get("total", 0)
        if e.get("type") == "custom_message" and e.get("customType") == "subagent_result":
            d = e.get("details") or {}
            if d.get("sessionFile"):
                walk(d["sessionFile"], d.get("agent") or d.get("name") or "agent", rows, seen)

def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    rows = defaultdict(lambda: {"turns": 0, "input": 0, "cached": 0, "output": 0, "usd": 0.0})
    walk(sys.argv[1], "manager", rows, set())
    total = sum(r["usd"] for r in rows.values())
    print(f"{'agent':28} {'model':32} {'turns':>5} {'input':>10} {'cached%':>7} {'output':>8} {'USD':>8} {'share':>6}")
    for (label, model), r in sorted(rows.items(), key=lambda kv: -kv[1]["usd"]):
        cached = 100 * r["cached"] / r["input"] if r["input"] else 0
        share = 100 * r["usd"] / total if total else 0
        print(f"{label[:28]:28} {model[:32]:32} {r['turns']:5} {r['input']:10} {cached:6.0f}% {r['output']:8} {r['usd']:8.2f} {share:5.0f}%")
    print(f"{'total':28} {'':32} {'':5} {'':10} {'':7} {'':8} {total:8.2f}")

if __name__ == "__main__":
    main()
