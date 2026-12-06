"""Population Manager: Oversees Carrying Capacity, Mating, and Genealogical Tracking.
"""
import random
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
from simulation.fly.fly import Fly
from simulation.genetics.reproduction import reproduce
from simulation.evolution.selection import select_parent_pair
from simulation.evolution.genealogy import GenealogyGraph
from simulation.evolution.generation import GenerationTracker

class PopulationManager:
    """Coordinates natural selection, reproduction cycles, and carrying capacity."""

    def __init__(self, config: Dict[str, Any], genealogy: GenealogyGraph):
        self.config = config
        self.genealogy = genealogy
        self.gen_tracker = GenerationTracker(config.get("initial_generation", 1))
        self.carrying_capacity = config.get("maximum_population", 300)
        self.maturity_age = config.get("maturity_age", 5.0)
        self.reproduction_cooldown_duration = config.get("reproduction_cooldown", 8.0)
        self.inbreeding_penalty_factor = config.get("inbreeding_penalty_factor", 0.35)

        # Death and birth counters
        self.dead_history: List[Dict[str, Any]] = []

    def spawn_initial_population(self, count: int = 100, seed: Optional[int] = None) -> List[Fly]:
        """Creates the founding generation (Generation 1)."""
        rng = random.Random(seed) if seed is not None else random
        flies = []
        for i in range(count):
            # Stagger initial positions across arena
            init_pos = np.array([
                rng.uniform(-35.0, 35.0),
                rng.uniform(10.0, 45.0),
                rng.uniform(-35.0, 35.0)
            ], dtype=np.float64)

            # Stagger founder ages so they do not all mature simultaneously
            founder_age_offset = rng.uniform(0.0, self.maturity_age * 1.5)
            f = Fly(
                fly_id=f"founder_{i+1:03d}",
                initial_position=init_pos,
                birth_time=-founder_age_offset,
                generation=1
            )
            # Register in genealogy
            self.genealogy.register_fly(f)
            flies.append(f)

        return flies

    def process_reproduction(
        self,
        active_flies: List[Fly],
        current_time: float,
        rng: Optional[random.Random] = None
    ) -> List[Fly]:
        """Identifies eligible pairs and breeds offspring if under carrying capacity."""
        if len(active_flies) >= self.carrying_capacity:
            return []

        # Find eligible adults
        eligible = [
            f for f in active_flies
            if f.is_eligible_to_reproduce(current_time=current_time, maturity_age=self.maturity_age)
        ]

        if len(eligible) < 2:
            return []

        r = rng if rng is not None else random
        new_offspring: List[Fly] = []

        # Determine how many pairs can mate this step (stochastic throttle)
        max_births_this_step = min(2, self.carrying_capacity - len(active_flies))
        for _ in range(max_births_this_step):
            if r.random() < 0.20:  # 20% chance of mating attempt per evaluation interval
                pair = select_parent_pair(
                    eligible_flies=eligible,
                    current_time=current_time,
                    inbreeding_penalty_factor=self.inbreeding_penalty_factor,
                    rng=r
                )
                if not pair:
                    continue

                parent_a, parent_b = pair

                # Produce child genome with actual parent fly IDs
                child_genome = reproduce(
                    parent_a_genome=parent_a.genome,
                    parent_b_genome=parent_b.genome,
                    parent_a_id=parent_a.id,
                    parent_b_id=parent_b.id,
                    config=self.config,
                    rng=r
                )

                # Spawn offspring near parents
                spawn_pos = (parent_a.controller.physics.position + parent_b.controller.physics.position) * 0.5
                spawn_pos += np.array([r.uniform(-1.0, 1.0), r.uniform(-1.0, 1.0), r.uniform(-1.0, 1.0)])

                child_fly = Fly(
                    genome=child_genome,
                    initial_position=spawn_pos,
                    birth_time=current_time,
                    generation=child_genome.generation
                )

                # Metabolic reproduction cost: mating consumes energy
                parent_a.controller.physiology.energy = max(10.0, parent_a.controller.physiology.energy - 20.0)
                parent_b.controller.physiology.energy = max(10.0, parent_b.controller.physiology.energy - 20.0)

                # Set parent cooldowns and increment offspring counts
                parent_a.reproduction_cooldown = self.reproduction_cooldown_duration
                parent_b.reproduction_cooldown = self.reproduction_cooldown_duration
                parent_a.offspring_count += 1
                parent_b.offspring_count += 1

                # Register in genealogy
                self.genealogy.register_fly(child_fly)
                new_offspring.append(child_fly)

                # Update eligible list (remove mating parents)
                eligible = [f for f in eligible if f.id not in (parent_a.id, parent_b.id)]
                if len(eligible) < 2:
                    break

        return new_offspring

    def handle_death(self, terminal_event: Dict[str, Any]) -> None:
        """Records terminal event and death record."""
        self.dead_history.append(terminal_event)
        self.genealogy.record_death(terminal_event["fly_id"], terminal_event["timestamp"])
