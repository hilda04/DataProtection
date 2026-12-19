"""Compare approved retention rules to documented practice, using synthetic facts."""
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Fact:
    activity: str
    source: str
    months: int | None  # None means explicitly indefinite, missing facts are omitted

    def __post_init__(self):
        if not self.activity.strip() or not self.source.strip():
            raise ValueError("Activity and citation required")
        if self.months is not None and (type(self.months) is not int or self.months < 0):
            raise ValueError("Expected non-negative whole months or indefinite")


def assess(policy: Fact, evidence: list[Fact]):
    relevant = [e for e in evidence if e.activity == policy.activity]
    conflicts = [e.source for e in relevant if e.months != policy.months]
    status = "missing" if not relevant else "contradicted" if conflicts else "consistent"
    return dict(activity=policy.activity, status=status, policy=policy.source,
                evidence=[e.source for e in relevant], conflicts=conflicts)


def simulate(policy, evidence, source, months):
    matches = [i for i, e in enumerate(evidence)
               if e.activity == policy.activity and e.source == source]
    if len(matches) != 1:
        raise ValueError("Select exactly one evidence record")
    proposed = list(evidence)
    i = matches[0]
    proposed[i] = replace(proposed[i], months=months, source="Proposed change to " + source)
    return {"before": assess(policy, evidence), "proposed": assess(policy, proposed)}
