# Engineering reference examples

These self-contained, synthetic Python exercises demonstrate reasoning about safe deployment and operational reliability. They do not connect to any real cloud account or claim to be production implementations.

- `rotation_planner.py`: deterministic dependency waves, unknown-dependency and cycle detection, reverse-order rollback of completed waves. Real credential rotations also require provider-specific actions, partial-wave reconciliation and validation gates.
- `slo_budget.py`: exact-decimal request-based SLO calculations, with explicit no-traffic handling and validation. The result describes a single measurement window, not a paging policy.

Run `python3 -m unittest discover -s engineering -v` from the repo root. No dependencies required.
