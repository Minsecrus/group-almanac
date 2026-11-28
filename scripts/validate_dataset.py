# -*- coding: utf-8 -*-
"""Schema and privacy validator for Group Almanac `kb-data.json` datasets.

Usage:
    python scripts/validate_dataset.py site/data/kb-data.json
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

REQUIRED_TOP_KEYS = {"meta", "groups", "daily_series", "categories", "tool_matrix", "entries", "resources"}
REQUIRED_ENTRY_KEYS = {
    "id", "code", "group", "category", "title", "summary", "details",
    "source", "date", "status", "status_type", "tags", "links",
}
VALID_STATUS_TYPES = {"danger", "warning", "success", "info", "muted"}
VALID_RESOURCE_TYPES = {"paper", "github", "model", "article", "tool", "file"}

# Strict PII / secret patterns blocked in public repositories
PII_PATTERNS = [
    ("xsec_token tracking param", r"xsec_token=|xsec_source="),
    ("raw WeChat wxid / chatroom", r"\bwxid_[a-zA-Z0-9_]+\b|@chatroom\b"),
    ("China mobile number", r"(?<!\d)1[3-9]\d{9}(?!\d)"),
    ("personal or company email", r"\b[a-zA-Z0-9._%+-]+@(?!example\.com\b|example\.org\b)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b"),
    ("unreplaced [M#] placeholder", r"\[M\d+\]"),
    ("private sharecode link", r"\?sharecode="),
    ("explicit personal contact label", r"(?:微信号|QQ号?)[:：]\s*[A-Za-z0-9_-]{4,}"),
]


def validate(json_path: Path) -> None:
    raw = json_path.read_text(encoding="utf-8")
    data = json.loads(raw)

    # 1. Top-level schema
    missing_top = REQUIRED_TOP_KEYS - set(data.keys())
    assert not missing_top, f"Missing top-level keys: {sorted(missing_top)}"
    assert len(data["groups"]) >= 1, "At least 1 group is required"
    assert len(data["daily_series"]) >= 1, "At least 1 daily_series point is required"
    assert len(data["categories"]) >= 2, "Categories must include 'all' and >=1 dossier category"
    assert len(data["tool_matrix"]) >= 1, "tool_matrix must not be empty"

    valid_groups = {g["id"] for g in data["groups"]}
    valid_cats = {c["id"] for c in data["categories"] if c["id"] != "all"}

    # 2. Entries schema
    seen_ids: set[str] = set()
    seen_codes: set[str] = set()
    for e in data["entries"]:
        missing = REQUIRED_ENTRY_KEYS - set(e.keys())
        assert not missing, f"Entry {e.get('id')} missing keys: {sorted(missing)}"
        assert e["id"] not in seen_ids, f"Duplicate entry id: {e['id']}"
        seen_ids.add(e["id"])
        assert e["code"] not in seen_codes, f"Duplicate entry code: {e['code']}"
        seen_codes.add(e["code"])
        assert e["group"] in valid_groups, f"Invalid group {e['group']!r} in entry {e['id']}"
        assert e["category"] in valid_cats, f"Invalid category {e['category']!r} in entry {e['id']}"
        assert e["status_type"] in VALID_STATUS_TYPES, f"Invalid status_type {e['status_type']!r} in {e['id']}"
        assert isinstance(e["details"], list) and len(e["details"]) > 0, f"Empty details in {e['id']}"
        for lnk in e["links"]:
            url = lnk.get("url") or ""
            if url:
                assert re.match(r"^https?://", url), f"Unsafe URL {url!r} in {e['id']}"

    # 3. Spotlight linkage
    for s in data.get("spotlight") or []:
        eid = s.get("entry_id")
        if eid:
            assert eid in seen_ids, f"Spotlight references unknown entry_id: {eid}"

    # 4. Resources schema
    seen_res_ids: set[str] = set()
    for r in data["resources"]:
        assert r["id"] not in seen_res_ids, f"Duplicate resource id: {r['id']}"
        seen_res_ids.add(r["id"])
        assert r["group"] in valid_groups, f"Invalid group {r['group']!r} in resource {r['id']}"
        assert r["type"] in VALID_RESOURCE_TYPES, f"Invalid resource type {r['type']!r} in {r['id']}"
        if r.get("url"):
            assert re.match(r"^https?://", r["url"]), f"Unsafe URL {r['url']!r} in {r['id']}"

    # 5. Privacy / PII audit
    violations: list[tuple[str, str, str]] = []
    for label, pat in PII_PATTERNS:
        for m in re.finditer(pat, raw):
            snippet = raw[max(0, m.start() - 16):min(len(raw), m.end() + 16)].replace("\n", " ")
            violations.append((label, m.group(0), snippet))
    assert not violations, f"Privacy / PII check failed: {violations[:5]}"

    print(
        f"VALIDATE_OK: groups={len(data['groups'])}, days={len(data['daily_series'])}, "
        f"entries={len(data['entries'])}, resources={len(data['resources'])}, matrix={len(data['tool_matrix'])}"
    )


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python scripts/validate_dataset.py <path-to-kb-data.json>", file=sys.stderr)
        sys.exit(2)
    validate(Path(sys.argv[1]))
