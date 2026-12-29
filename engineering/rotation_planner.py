"""Synthetic dependency planner: no production endpoints, credentials or side effects."""
from dataclasses import dataclass
from typing import Iterable

@dataclass(frozen=True)
class Consumer:
    name: str
    after: tuple[str, ...] = ()


def plan(consumers: Iterable[Consumer]) -> tuple[tuple[str, ...], ...]:
    """Return parallel-safe waves in deterministic order; reject cycles and missing dependencies."""
    items = list(consumers)
    graph = {c.name: set(c.after) for c in items}
    if len(graph) != len(items):
        raise ValueError('duplicate consumer name')
    missing = {d for dependencies in graph.values() for d in dependencies} - graph.keys()
    if missing:
        raise ValueError(f'unknown dependencies: {sorted(missing)}')
    remaining, complete, waves = set(graph), set(), []
    while remaining:
        wave = tuple(sorted(n for n in remaining if graph[n] <= complete))
        if not wave:
            raise ValueError(f'cyclic dependencies: {sorted(remaining)}')
        waves.append(wave)
        complete.update(wave)
        remaining.difference_update(wave)
    return tuple(waves)


def rollback(waves: tuple[tuple[str, ...], ...], completed: int) -> tuple[tuple[str, ...], ...]:
    """Reverse completed waves only. An incomplete wave requires explicit operator reconciliation."""
    if not 0 <= completed <= len(waves):
        raise ValueError('completed wave count out of range')
    return tuple(reversed(waves[:completed]))


if __name__ == '__main__':
    samples = [Consumer('secret'), Consumer('ingestion', ('secret',)), Consumer('orchestrator', ('secret',)), Consumer('reports', ('ingestion', 'orchestrator'))]
    waves = plan(samples)
    for i, wave in enumerate(waves, 1): print(f'Wave {i}: {", ".join(wave)}')
    print('Rollback after two completed waves:', rollback(waves, 2))
