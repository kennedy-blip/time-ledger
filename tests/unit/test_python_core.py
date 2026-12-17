"""Python unit tests for tools/time_ledger_core — mirrors of the JS suite.

Covers duration/bucketing golden behaviour, rounding, money (half-unit
boundaries, symmetric credit-note rounding, fixed-decimal, range rejection),
overlap/gaps, canonical JSON and the invoice chain, ICS/CSV safety.
"""

from __future__ import annotations

import json
import os
import sys
import unittest

ROOT = os.getcwd()
sys.path.insert(0, os.path.join(ROOT, "tools"))

from time_ledger_core import csv_safety, duration, ics, invoice_chain, money, overlap, rounding  # noqa: E402

FIXTURES = os.path.join(ROOT, "tests", "fixtures", "parity")


class DurationTests(unittest.TestCase):
    def test_golden_vectors(self):
        with open(os.path.join(FIXTURES, "duration-golden-vectors.json"), encoding="utf-8") as fh:
            spec = json.load(fh)
        for v in spec["vectors"]:
            segs = duration.split_entry_across_local_days(v["startUtcSec"], v["endUtcSec"], v["offsetMinutes"])
            idx = duration.day_index(v["startUtcSec"], v["offsetMinutes"])
            got = {
                "durationSec": duration.duration_seconds(v["startUtcSec"], v["endUtcSec"]),
                "segments": segs,
                "startDayIndex": idx,
                "startDayOfWeek": duration.day_of_week(idx),
                "weekStartDay": duration.week_start_index(idx, v["weekStart"]),
                "weekStartDate": duration.date_from_day_index(duration.week_start_index(idx, v["weekStart"])),
                "segmentDates": [duration.date_from_day_index(s["dayIndex"]) for s in segs],
            }
            self.assertEqual(got, v["expect"], f"vector {v['name']}")

    def test_floor_ms(self):
        self.assertEqual(duration.floor_ms_to_seconds(1500), 1)
        self.assertEqual(duration.floor_ms_to_seconds(999), 0)


class RoundingTests(unittest.TestCase):
    def test_zero_stays_zero_for_every_rule(self):
        for rule in rounding.RULES:
            self.assertEqual(rounding.round_seconds(0, rule, 60), 0)

    def test_half_up_boundaries(self):
        self.assertEqual(rounding.round_seconds(30, "nearest", 60), 60)
        self.assertEqual(rounding.round_seconds(29, "nearest", 60), 0)
        self.assertEqual(rounding.round_seconds(450, "nearest", 900), 900)
        self.assertEqual(rounding.round_seconds(449, "nearest", 900), 0)

    def test_rejects_negative(self):
        with self.assertRaises(ValueError):
            rounding.round_seconds(-1, "up", 60)

    def test_per_project_day_aggregation(self):
        entries = [
            {"id": "A", "projectId": "P", "localDay": 0, "startSec": 0, "endSec": 40},
            {"id": "B", "projectId": "P", "localDay": 0, "startSec": 0, "endSec": 35},
        ]
        res = rounding.round_entries(entries, "nearest", 60, "per-project-day")
        self.assertEqual(res["totalRawSeconds"], 75)
        self.assertEqual(res["totalRoundedSeconds"], 60)


class MoneyTests(unittest.TestCase):
    def test_half_unit_boundaries(self):
        self.assertEqual(money.line_amount_minor(1800, 1), 1)
        self.assertEqual(money.line_amount_minor(1799, 1), 0)
        self.assertEqual(money.line_amount_minor(1800, 3), 2)

    def test_bigint_range(self):
        self.assertEqual(money.line_amount_minor(2**34, 2**30), 5124095576030431)
        with self.assertRaises(money.MoneyRangeError):
            money.line_amount_minor(2**40, 2**30)

    def test_symmetric_credit_note_rounding(self):
        self.assertEqual(money.round_bps(-3, 5000), -2)
        self.assertEqual(money.round_bps(3, 5000), 2)

    def test_totals(self):
        totals = money.compute_totals([10000, 2500], 1000, [2000, 500])
        self.assertEqual(totals["subtotalMinor"], 12500)
        self.assertEqual(totals["discountMinor"], 1250)
        self.assertEqual(totals["taxableBaseMinor"], 11250)
        self.assertEqual(totals["totalMinor"], 14063)

    def test_discount_clamp(self):
        totals = money.compute_totals([1000], 10000, [])
        self.assertEqual(totals["taxableBaseMinor"], 0)
        self.assertEqual(totals["totalMinor"], 0)

    def test_fixed_decimal(self):
        self.assertEqual(money.format_fixed_decimal(12345, 2), "123.45")
        self.assertEqual(money.format_fixed_decimal(-5, 2), "-0.05")
        self.assertEqual(money.format_fixed_decimal(7, 0), "7")
        self.assertEqual(money.format_fixed_decimal(5, 3), "0.005")
        self.assertEqual(money.format_fixed_decimal(0, 2), "0.00")


class OverlapTests(unittest.TestCase):
    def test_half_open_adjacency(self):
        pairs = overlap.find_overlaps([
            {"id": "a", "startSec": 0, "endSec": 10},
            {"id": "b", "startSec": 10, "endSec": 20},
        ])
        self.assertEqual(pairs, [])

    def test_pair_ordering(self):
        pairs = overlap.find_overlaps([
            {"id": "c", "startSec": 0, "endSec": 10},
            {"id": "a", "startSec": 0, "endSec": 10},
            {"id": "b", "startSec": 0, "endSec": 10},
        ])
        self.assertEqual([(p["aId"], p["bId"]) for p in pairs], [("a", "b"), ("a", "c"), ("b", "c")])

    def test_invalid_flagged_not_dropped(self):
        inv = overlap.find_invalid([{"id": "x", "startSec": 10, "endSec": 10}])
        self.assertEqual(len(inv), 1)

    def test_gap_threshold_inclusive(self):
        gaps = overlap.find_gaps([{"id": "e", "startSec": 50, "endSec": 100}], 0, 100, 50)
        self.assertEqual(gaps, [{"startSec": 0, "endSec": 50, "seconds": 50}])


class ChainTests(unittest.TestCase):
    def test_canonical_escaping(self):
        self.assertEqual(invoice_chain.canonical_json({"b": 1, "a": 2}), '{"a":2,"b":1}')
        self.assertEqual(invoice_chain.canonical_json({"s": "\u00e9"}), '{"s":"\\u00e9"}')
        self.assertEqual(invoice_chain.canonical_json({"s": "\ud834\udd1e"}), '{"s":"\\ud834\\udd1e"}')

    def test_integer_only(self):
        with self.assertRaises(ValueError):
            invoice_chain.canonical_json({"x": 1.5})

    def test_chain_tamper_detection(self):
        r1 = invoice_chain.chain_record({"sequence": 1, "totalMinor": 100}, None)
        r2 = invoice_chain.chain_record({"sequence": 2, "totalMinor": 200}, r1["recordHash"])
        self.assertTrue(invoice_chain.verify_chain([r1, r2])["valid"])
        r2b = dict(r2)
        r2b["totalMinor"] = 999
        self.assertFalse(invoice_chain.verify_chain([r1, r2b])["valid"])


class IcsCsvTests(unittest.TestCase):
    def test_ics_escaping(self):
        self.assertEqual(ics.escape_text("a,b;c"), "a\\,b\\;c")
        self.assertEqual(ics.escape_text("a\nb"), "a\\nb")

    def test_fold_never_splits_utf8(self):
        parts = ics.fold_line("\u00e9" * 50)
        self.assertEqual(len(parts), 2)
        self.assertEqual(len(parts[0].encode("utf-8")), 74)
        for p in parts:
            self.assertLessEqual(len(p.encode("utf-8")), 75)

    def test_csv_injection_protection(self):
        self.assertEqual(csv_safety.escape_csv_cell("=SUM(A1)"), "'=SUM(A1)")
        self.assertEqual(csv_safety.escape_csv_cell("-5"), "'-5")

    def test_csv_parse_malformed_reported(self):
        res = csv_safety.parse_csv("a,\"unclosed\r\n")
        self.assertEqual(len(res["errors"]), 1)
        self.assertEqual(res["errors"][0]["message"], "unterminated quoted field")


if __name__ == "__main__":
    unittest.main()
