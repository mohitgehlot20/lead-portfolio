"""Request-based SLO error-budget calculations for synthetic data."""
from dataclasses import dataclass
from decimal import Decimal, ROUND_FLOOR

@dataclass(frozen=True)
class Budget:
    allowed_errors: int
    remaining_errors: int
    burn_multiple: Decimal | None


def evaluate(requests: int, errors: int, target: str) -> Budget:
    """Calculate budget and burn rate using exact decimal input; no external services."""
    if requests < 0 or errors < 0 or errors > requests:
        raise ValueError('invalid request/error counts')
    slo = Decimal(target)
    if not slo.is_finite() or not 0 < slo < 1:
        raise ValueError('target must be between 0 and 1')
    fraction = 1 - slo
    allowed = int((Decimal(requests) * fraction).to_integral_value(rounding=ROUND_FLOOR))
    burn = (Decimal(errors) / Decimal(requests)) / fraction if requests else None
    return Budget(allowed, allowed - errors, burn)


if __name__ == '__main__':
    print(evaluate(100_000, 350, '0.999'))
