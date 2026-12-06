"""Natural Selection and Parent Pairing Mechanics.
"""
import random
from typing import List, Tuple, Optional
from simulation.fly.fly import Fly

def calculate_inbreeding_penalty(fly_a: Fly, fly_b: Fly) -> float:
    """Calculates relatedness penalty between two candidate parent flies.

    Returns value between 0.0 (unrelated) and 1.0 (identical parents / siblings).
    """
    if fly_a.id == fly_b.id:
        return 1.0

    # Direct parent-offspring relation
    if fly_a.id in (fly_b.parent_a_id, fly_b.parent_b_id) or fly_b.id in (fly_a.parent_a_id, fly_a.parent_b_id):
        return 0.75

    # Full or half siblings (shared parents)
    shared_parents = 0
    parents_a = {p for p in (fly_a.parent_a_id, fly_a.parent_b_id) if p}
    parents_b = {p for p in (fly_b.parent_a_id, fly_b.parent_b_id) if p}

    if parents_a and parents_b:
        shared = parents_a.intersection(parents_b)
        shared_parents = len(shared)
        if shared_parents == 2:
            return 0.6  # Full siblings
        elif shared_parents == 1:
            return 0.3  # Half siblings

    return 0.0


def select_parent_pair(
    eligible_flies: List[Fly],
    current_time: float,
    inbreeding_penalty_factor: float = 0.35,
    rng: Optional[random.Random] = None
) -> Optional[Tuple[Fly, Fly]]:
    """Selects two parent flies using survival-weighted tournament selection."""
    if len(eligible_flies) < 2:
        return None

    r = rng if rng is not None else random

    # Weight fitness by age survived and remaining energy
    def compute_fitness(fly: Fly) -> float:
        age_weight = max(1.0, fly.age(current_time))
        energy_weight = fly.controller.physiology.energy / 50.0
        return age_weight * energy_weight

    fitnesses = [compute_fitness(f) for f in eligible_flies]
    total_fit = sum(fitnesses)
    probs = [f / total_fit for f in fitnesses]

    # Select Parent A via roulette / survival-weighted selection
    parent_a = r.choices(eligible_flies, weights=probs, k=1)[0]

    # Candidate pool for Parent B
    candidates = [f for f in eligible_flies if f.id != parent_a.id]
    if not candidates:
        return None

    # Apply inbreeding penalty to Parent B weights
    penalized_weights = []
    for cand in candidates:
        cand_fit = compute_fitness(cand)
        penalty = calculate_inbreeding_penalty(parent_a, cand)
        adj_weight = max(0.01, cand_fit * (1.0 - (penalty * inbreeding_penalty_factor)))
        penalized_weights.append(adj_weight)

    parent_b = r.choices(candidates, weights=penalized_weights, k=1)[0]
    return parent_a, parent_b
