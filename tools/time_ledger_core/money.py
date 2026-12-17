"""Minor-unit money arithmetic — integer only.

Mirrors src/lib/money/money.js. The JavaScript mirror uses BigInt for every
product that can exceed 2^53 - 1; Python integers are unbounded.

Formulas (spec 4.8):
    line amount  amount = (seconds * rate + 1800) // 3600   (seconds >= 0, rate >= 0)
    bps rounding (base >= 0): (base * bps + 5000) // 10000
    bps rounding (base <  0): symmetric — same rule on magnitude, sign restored.

Safe range: |x| <= 2^53 - 1 minor units. Larger inputs are rejected.
"""

from __future__ import annotations

MAX_SAFE_MINOR = 2**53 - 1


class MoneyRangeError(ValueError):
    """Raised when an amount would leave the safe integer range."""


def _check_safe(x: int, what: str = "amount") -> int:
    x = int(x)
    if abs(x) > MAX_SAFE_MINOR:
        raise MoneyRangeError(
            f"{what} {x} exceeds the safe range |x| <= {MAX_SAFE_MINOR} minor units"
        )
    return x


def line_amount_minor(seconds: int, rate_minor_per_hour: int) -> int:
    seconds = int(seconds)
    rate = int(rate_minor_per_hour)
    if seconds < 0:
        raise ValueError("seconds must be >= 0")
    if rate < 0:
        raise ValueError("rate_minor_per_hour must be >= 0")
    amount = (seconds * rate + 1800) // 3600
    return _check_safe(amount, "line amount")


def round_bps(base_minor: int, bps: int) -> int:
    """Round base by basis points (0..10000 typically), half-up, symmetric."""
    base = int(base_minor)
    b = int(bps)
    if b < 0:
        raise ValueError("bps must be >= 0")
    if base >= 0:
        value = (base * b + 5000) // 10000
    else:
        value = -(((-base) * b + 5000) // 10000)
    return _check_safe(value, "rounded amount")


def compute_totals(line_amounts, discount_bps: int, tax_bps_list) -> dict:
    """Totals for issued invoices.

    subtotal     = sum(lines)
    discount     = min(subtotal, round_bps(subtotal, discount_bps))
    taxable_base = subtotal - discount
    tax_i        = round_bps(taxable_base, bps_i)      (non-compounding)
    total        = taxable_base + sum(tax_i)

    Credit notes carry negative lines; the discount clamp uses min() on the
    signed subtotal which keeps the discounted subtotal from going below zero
    in the positive case and mirrors symmetric behaviour for negatives.
    """
    amounts = [_check_safe(a, "line amount") for a in line_amounts]
    subtotal = sum(amounts)
    _check_safe(subtotal, "subtotal")
    discount = round_bps(subtotal, discount_bps)
    if subtotal >= 0:
        if discount > subtotal:
            discount = subtotal
    else:
        # Symmetric clamp: discount never flips the sign of the subtotal.
        if discount < subtotal:
            discount = subtotal
    taxable_base = subtotal - discount
    taxes = []
    for bps in tax_bps_list:
        tax = round_bps(taxable_base, bps)
        taxes.append({"bps": int(bps), "amountMinor": int(tax)})
        _check_safe(tax, "tax")
    total = taxable_base + sum(t["amountMinor"] for t in taxes)
    _check_safe(total, "total")
    return {
        "subtotalMinor": int(subtotal),
        "discountMinor": int(discount),
        "taxableBaseMinor": int(taxable_base),
        "taxes": taxes,
        "totalMinor": int(total),
    }


def format_fixed_decimal(minor: int, exponent: int) -> str:
    """Locale-independent fixed-decimal string.

    sign + integer part + decimal point + fractional digits equal to the
    currency exponent. No decimal point when the exponent is 0. Fractional
    part is zero-padded. Never use locale formatting for stored values.
    """
    value = int(minor)
    exp = int(exponent)
    if exp < 0:
        raise ValueError("exponent must be >= 0")
    sign = "-" if value < 0 else ""
    digits = str(abs(value))
    if exp == 0:
        return sign + digits
    if len(digits) <= exp:
        digits = digits.zfill(exp + 1)
    int_part = digits[: len(digits) - exp]
    frac_part = digits[len(digits) - exp :]
    return f"{sign}{int_part}.{frac_part}"
