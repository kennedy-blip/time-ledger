#!/usr/bin/env python3
"""parity_check.py — runs the Python 3.12 mirrors against the shared golden
vectors, compares every computed result with tests/fixtures/parity/
expected-output.json, and writes real counts into
src/generated/parity-report.json.

Usage:
    python3 tools/parity_check.py            # verify
    python3 tools/parity_check.py --write    # regenerate expected-output.json
"""

from __future__ import annotations

import copy
import json
import os
import sys
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from time_ledger_core import csv_safety, duration, ics, invoice_chain, money, overlap, rounding  # noqa: E402

ROOT = os.getcwd()
FIXTURES = os.path.join(ROOT, "tests", "fixtures", "parity")
DOMAINS = {
    "duration": "duration-golden-vectors.json",
    "rounding": "rounding-golden-vectors.json",
    "money": "money-golden-vectors.json",
    "overlap": "overlap-golden-vectors.json",
    "invoiceChain": "invoice-chain-golden-vectors.json",
    "icsCsv": "ics-csv-golden-vectors.json",
    "sync": "sync-golden-vectors.json",
}


def expand_repeats(value):
    if isinstance(value, list):
        return [expand_repeats(v) for v in value]
    if isinstance(value, dict):
        if "$repeat" in value and isinstance(value.get("count"), int):
            base = expand_repeats(value["$repeat"])
            count = value["count"]
            if isinstance(base, str):
                return base * count
            return [copy.deepcopy(base) for _ in range(count)]
        return {k: expand_repeats(v) for k, v in value.items()}
    return value


def compute_duration(v):
    segs = duration.split_entry_across_local_days(v["startUtcSec"], v["endUtcSec"], v["offsetMinutes"])
    idx = duration.day_index(v["startUtcSec"], v["offsetMinutes"])
    week_start_day = duration.week_start_index(idx, v["weekStart"])
    return {
        "durationSec": duration.duration_seconds(v["startUtcSec"], v["endUtcSec"]),
        "segments": segs,
        "startDayIndex": idx,
        "startDayOfWeek": duration.day_of_week(idx),
        "weekStartDay": week_start_day,
        "weekStartDate": duration.date_from_day_index(week_start_day),
        "segmentDates": [duration.date_from_day_index(s["dayIndex"]) for s in segs],
    }


def compute_rounding(v):
    if v["kind"] == "single":
        return {"roundedSeconds": rounding.round_seconds(v["seconds"], v["rule"], v["unitSeconds"])}
    return rounding.round_entries(v["entries"], v["rule"], v["unitSeconds"], v["scope"])


def compute_money(v):
    try:
        kind = v["kind"]
        if kind == "line":
            return {"amountMinor": money.line_amount_minor(v["seconds"], v["rateMinorPerHour"])}
        if kind == "bps":
            return {"roundedMinor": money.round_bps(v["baseMinor"], v["bps"])}
        if kind == "totals":
            return money.compute_totals(v["lineAmounts"], v["discountBps"], v["taxBpsList"])
        if kind == "fixed":
            return {"text": money.format_fixed_decimal(v["minor"], v["exponent"])}
        raise ValueError(f"unknown money vector kind {kind}")
    except money.MoneyRangeError:
        return {"error": "MoneyRangeError"}
    except ValueError:
        return {"error": "ValueError"}


def compute_overlap(v):
    pairs = overlap.find_overlaps(v["entries"])
    inv = overlap.find_invalid(v["entries"])
    gaps = overlap.find_gaps(v["entries"], v["window"][0], v["window"][1], v["gapThresholdSec"])
    return {
        "overlaps": [[p["aId"], p["bId"]] for p in pairs],
        "invalid": [[i["id"], i["startSec"], i["endSec"]] for i in inv],
        "gaps": [[g["startSec"], g["endSec"], g["seconds"]] for g in gaps],
    }


def compute_invoice_chain(v, built_records):
    kind = v["kind"]
    if kind == "canonical":
        try:
            invoice_chain.validate_integer_only(v["value"])
            return {"json": invoice_chain.canonical_json(v["value"])}
        except ValueError:
            return {"error": "ValueError"}
    if kind == "chain":
        rec = invoice_chain.chain_record(v["fields"], v["prevHash"])
        built_records[v["name"]] = rec
        return {"recordHash": rec["recordHash"]}
    if kind == "verify":
        records = v.get("records") if "records" in v else [built_records[r] for r in v.get("recordsRef", [])]
        res = invoice_chain.verify_chain(records)
        return {"valid": res["valid"], "brokenAtIndex": res["brokenAtIndex"], "count": res["count"]}
    if kind == "verify-tamper":
        records = [copy.deepcopy(built_records[r]) for r in v.get("recordsRef", [])]
        t = v["tamper"]
        records[t["index"]][t["field"]] = t["value"]
        res = invoice_chain.verify_chain(records)
        return {"valid": res["valid"], "brokenAtIndex": res["brokenAtIndex"], "count": res["count"]}
    raise ValueError(f"unknown invoiceChain vector kind {kind}")


def compute_ics_csv(v):
    kind = v["kind"]
    if kind == "ics-escape":
        return {"text": ics.escape_text(v["input"])}
    if kind == "ics-fold":
        return {"lines": ics.fold_line(v["input"])}
    if kind == "ics-utc":
        return {"text": ics.format_utc(v["input"])}
    if kind == "ics-build":
        return {"text": ics.build_ics(v["events"])}
    if kind == "csv-cell":
        return {"text": csv_safety.escape_csv_cell(v["input"])}
    if kind == "csv-write":
        return {"text": csv_safety.write_csv(v["rows"], v["header"])}
    if kind == "csv-parse":
        return csv_safety.parse_csv(v["input"])
    raise ValueError(f"unknown icsCsv vector kind {kind}")


def compute_sync(v, sync_protocol):
    kind = v["kind"]
    if kind == "batch":
        body = expand_repeats(v["body"])
        ok, err, operations = sync_protocol.validate_batch(v["workspaceId"], body)
        return {"valid": ok, "error": err, "operationCount": len(operations)}
    if kind == "limits":
        return [
            {"limit": sync_protocol.normalize_limit(c["input"]), "cursor": sync_protocol.normalize_cursor(c["input"])}
            for c in v["cases"]
        ]
    if kind == "store":
        store = sync_protocol.RelayStore()
        statuses = [r["status"] for r in store.append(v["append"])]
        pages = []
        for p in v["pages"]:
            res = store.page(p["after"], p["limit"])
            pages.append({
                "sequences": [o["sequence"] for o in res["operations"]],
                "nextCursor": res["nextCursor"],
                "hasMore": res["hasMore"],
            })
        return {"statuses": statuses, "count": len(store._ordered), "pages": pages}
    raise ValueError(f"unknown sync vector kind {kind}")


def main():
    write = "--write" in sys.argv

    sync_root = os.path.join(ROOT, "services", "sync-server")
    sys.path.insert(0, sync_root)
    from app import protocol as sync_protocol  # noqa: E402

    results = {}
    passed = 0
    failed = 0
    failures = []

    for domain, file in DOMAINS.items():
        with open(os.path.join(FIXTURES, file), encoding="utf-8") as fh:
            spec = json.load(fh)
        results[domain] = {}
        built_records = {}
        for v in spec["vectors"]:
            if domain == "duration":
                got = compute_duration(v)
            elif domain == "rounding":
                got = compute_rounding(v)
            elif domain == "money":
                got = compute_money(v)
            elif domain == "overlap":
                got = compute_overlap(v)
            elif domain == "invoiceChain":
                got = compute_invoice_chain(v, built_records)
            elif domain == "icsCsv":
                got = compute_ics_csv(v)
            elif domain == "sync":
                got = compute_sync(v, sync_protocol)
            else:
                raise ValueError(f"unknown domain {domain}")

            results[domain][v["name"]] = got
            expect = v.get("expect", got)
            comparable = got
            if domain == "sync" and v["kind"] == "store":
                comparable = {"statuses": got["statuses"], "count": got["count"]}
            if comparable == expect:
                passed += 1
            else:
                failed += 1
                failures.append({"domain": domain, "name": v["name"], "got": got, "expect": expect})

            if domain == "sync" and v["kind"] == "limits":
                case_ok = all(
                    got[i]["limit"] == c["expectLimit"] and got[i]["cursor"] == c["expectCursor"]
                    for i, c in enumerate(v["cases"])
                )
                if not case_ok:
                    passed -= 1
                    failed += 1
                    failures.append({"domain": domain, "name": v["name"] + "/cases", "got": got, "expect": v["cases"]})
            if domain == "sync" and v["kind"] == "store":
                page_ok = all(got["pages"][i] == p["expect"] for i, p in enumerate(v["pages"]))
                head = {"statuses": got["statuses"], "count": got["count"]}
                head_ok = head == v["expect"]
                if not page_ok or not head_ok:
                    passed -= 1
                    failed += 1
                    failures.append({"domain": domain, "name": v["name"] + "/pages", "got": got, "expect": v["expect"]})

    expected_path = os.path.join(FIXTURES, "expected-output.json")
    if write:
        with open(expected_path, "w", encoding="utf-8") as fh:
            json.dump(results, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
        print(f"parity_check: wrote {expected_path} ({passed} vectors)")
    else:
        if not os.path.exists(expected_path):
            print("parity_check: expected-output.json missing — run with --write first", file=sys.stderr)
            sys.exit(1)
        with open(expected_path, encoding="utf-8") as fh:
            expected = json.load(fh)
        for domain, by_name in results.items():
            for name, got in by_name.items():
                want = expected.get(domain, {}).get(name)
                if want is None:
                    passed -= 1
                    failed += 1
                    failures.append({"domain": domain, "name": name, "got": got, "expect": "MISSING in expected-output.json"})
                elif got != want:
                    passed -= 1
                    failed += 1
                    failures.append({"domain": domain, "name": name + " (vs expected-output.json)", "got": got, "expect": want})

    report_path = os.path.join(ROOT, "src", "generated", "parity-report.json")
    os.makedirs(os.path.dirname(report_path), exist_ok=True)
    report = {"generatedAt": datetime.now(timezone.utc).isoformat()}
    if os.path.exists(report_path):
        try:
            with open(report_path, encoding="utf-8") as fh:
                report = json.load(fh)
        except Exception:
            pass
    report["generatedAt"] = datetime.now(timezone.utc).isoformat()
    report["python"] = {
        "vectorsRun": passed + failed,
        "passed": passed,
        "failed": failed,
        "runner": "tools/parity_check.py",
    }
    if "javascript" not in report:
        report["javascript"] = {"status": "JavaScript parity not run in this build environment", "vectorsRun": 0, "passed": 0, "failed": 0}
    with open(report_path, "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2, ensure_ascii=False)
        fh.write("\n")

    if failed > 0:
        print(f"parity_check: FAIL — {failed} mismatches ({passed} passed)", file=sys.stderr)
        for f in failures[:20]:
            print(f"  - {f['domain']}/{f['name']}", file=sys.stderr)
            print(f"      got:    {json.dumps(f['got'], ensure_ascii=False)}", file=sys.stderr)
            print(f"      expect: {json.dumps(f['expect'], ensure_ascii=False)}", file=sys.stderr)
        sys.exit(1)
    print(f"parity_check: PASS — {passed} vectors matched expected-output.json exactly.")


if __name__ == "__main__":
    main()
