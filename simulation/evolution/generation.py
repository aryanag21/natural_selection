"""Overlapping Generation Tracker.
"""
from typing import List, Dict, Any
from simulation.fly.fly import Fly

class GenerationTracker:
    """Monitors active generation distributions in overlapping populations."""

    def __init__(self, initial_generation: int = 1):
        self.highest_generation = initial_generation

    def update(self, active_flies: List[Fly]) -> Dict[str, Any]:
        """Calculates active generation counts and maximum generation."""
        gen_counts: Dict[int, int] = {}
        for f in active_flies:
            g = f.generation
            gen_counts[g] = gen_counts.get(g, 0) + 1
            if g > self.highest_generation:
                self.highest_generation = g

        return {
            "highest_generation": self.highest_generation,
            "generation_distribution": {str(k): v for k, v in sorted(gen_counts.items())}
        }
