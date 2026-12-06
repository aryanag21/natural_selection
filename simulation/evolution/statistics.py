"""Evolutionary Statistics and Population Diversity Analytics.
"""
import math
import numpy as np
from typing import List, Dict, Any
from simulation.fly.fly import Fly
from simulation.genetics.gene_catalogue import ALL_GENES

def compute_population_metrics(
    active_flies: List[Fly],
    dead_history: List[Dict[str, Any]],
    current_time: float,
    current_generation: int
) -> Dict[str, Any]:
    """Calculates factual evolutionary statistics from the active and historical population."""
    pop_size = len(active_flies)
    if pop_size == 0:
        return {
            "population_size": 0,
            "current_generation": current_generation,
            "average_lifespan": 0.0,
            "trait_means": {g: 0.5 for g in ALL_GENES},
            "genetic_diversity": 0.0,
            "total_births": len(active_flies) + len(dead_history),
            "total_deaths": len(dead_history),
            "mortality_rate": 0.0,
            "reproduction_rate": 0.0
        }

    # Compute trait means and variances
    trait_means: Dict[str, float] = {}
    trait_variances: Dict[str, float] = {}
    for g in ALL_GENES:
        vals = [f.genome.get(g) for f in active_flies]
        m = float(np.mean(vals))
        v = float(np.var(vals))
        trait_means[g] = round(m, 4)
        trait_variances[g] = round(v, 4)

    # Overall genetic diversity = mean variance across all alleles
    genetic_diversity = round(float(np.mean(list(trait_variances.values()))), 4)

    # Lifespan: average of deceased flies plus current ages of living
    lifespans = [d.get("lifespan", 0.0) for d in dead_history] + [f.age(current_time) for f in active_flies]
    avg_lifespan = round(float(np.mean(lifespans)), 2) if lifespans else 0.0

    # Rates per minute
    time_window = max(1.0, current_time)
    reproduction_rate = round((len(active_flies) + len(dead_history)) / (time_window / 60.0), 2)
    mortality_rate = round(len(dead_history) / (time_window / 60.0), 2)

    return {
        "timestamp": round(current_time, 2),
        "population_size": pop_size,
        "current_generation": current_generation,
        "average_lifespan": avg_lifespan,
        "trait_means": trait_means,
        "trait_variances": trait_variances,
        "genetic_diversity": genetic_diversity,
        "total_births": len(active_flies) + len(dead_history),
        "total_deaths": len(dead_history),
        "mortality_rate": mortality_rate,
        "reproduction_rate": reproduction_rate
    }
