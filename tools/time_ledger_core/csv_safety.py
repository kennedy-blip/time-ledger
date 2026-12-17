"""RFC 4180 CSV reader/writer with spreadsheet-injection protection.

Mirrors src/lib/csv/csv.js.

Writer: fields containing comma, quote, CR or LF are quoted; embedded quotes
are doubled. Text cells beginning with '=', '+', '-', '@', tab or carriage
return are prefixed with a single quote to neutralize formula injection —
documented side effect: literal negative numbers are affected too.

Reader: tolerant of CRLF/LF/CR terminators, quoted fields with embedded
newlines and doubled quotes. Malformed rows are reported, never thrown past
the caller: parse_csv returns {"rows": [...], "errors": [...]}.
"""

from __future__ import annotations

INJECTION_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def needs_injection_guard(value: str) -> bool:
    return value.startswith(INJECTION_PREFIXES)


def escape_csv_cell(value) -> str:
    if value is None:
        return ""
    s = str(value)
    if needs_injection_guard(s):
        s = "'" + s
    if any(c in s for c in (',', '"', '\r', '\n')):
        return '"' + s.replace('"', '""') + '"'
    return s


def write_csv(rows, header=None) -> str:
    out_lines = []
    if header is not None:
        out_lines.append(",".join(escape_csv_cell(h) for h in header))
    for row in rows:
        out_lines.append(",".join(escape_csv_cell(cell) for cell in row))
    return "\r\n".join(out_lines) + "\r\n"


def parse_csv(text: str) -> dict:
    rows = []
    errors = []
    if text.startswith("\ufeff"):
        text = text[1:]
    row = []
    field = []
    in_quotes = False
    i = 0
    n = len(text)
    row_no = 1
    col_no = 1
    field_had_quotes = False
    while i < n:
        ch = text[i]
        if in_quotes:
            if ch == '"':
                if i + 1 < n and text[i + 1] == '"':
                    field.append('"')
                    i += 2
                    continue
                in_quotes = False
                i += 1
                continue
            field.append(ch)
            i += 1
            continue
        if ch == '"':
            if len(field) > 0:
                errors.append({"row": row_no, "column": col_no, "message": "quote in unquoted field"})
            in_quotes = True
            field_had_quotes = True
            i += 1
            continue
        if ch == ',':
            row.append("".join(field))
            field = []
            field_had_quotes = False
            col_no += 1
            i += 1
            continue
        if ch == '\r' or ch == '\n':
            if ch == '\r' and i + 1 < n and text[i + 1] == '\n':
                i += 2
            else:
                i += 1
            row.append("".join(field))
            field = []
            field_had_quotes = False
            # Skip fully empty trailing line at EOF
            if len(row) == 1 and row[0] == "" and i >= n:
                row = []
            else:
                rows.append(row)
            row = []
            col_no = 1
            row_no += 1
            continue
        if field_had_quotes:
            errors.append({"row": row_no, "column": col_no, "message": "text after closing quote"})
            field_had_quotes = False
        field.append(ch)
        i += 1
    if in_quotes:
        errors.append({"row": row_no, "column": col_no, "message": "unterminated quoted field"})
    if len(field) > 0 or len(row) > 0:
        row.append("".join(field))
        rows.append(row)
    # A single empty line yields [[""]] which represents one empty record; the
    # caller decides how to treat blank rows.
    return {"rows": rows, "errors": errors}
