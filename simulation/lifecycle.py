"""Lifecycle Manager: Handles Birth, Aging, Terminal Events, and Clean Removal.
"""
from typing import List, Dict, Any, Tuple
from simulation.fly.fly import Fly
from simulation.population import Population
from simulation.evolution.population_manager import PopulationManager

class LifecycleManager:
    """Oversees life progression and terminal explosion processing."""

    def __init__(self, population: Population, pop_manager: PopulationManager):
        self.population = population
        self.pop_manager = pop_manager

    def process_step(
        self,
        dt: float,
        timestamp: float,
        config: Dict[str, Any],
        terminal_events_buffer: List[Dict[str, Any]]
    ) -> List[Fly]:
        """Runs reproduction and removes flies that triggered terminal events."""
        # 1. Process reproduction
        new_offspring = self.pop_manager.process_reproduction(
            active_flies=self.population.all(),
            current_time=timestamp
        )
        if new_offspring:
            self.population.add_all(new_offspring)

        # 2. Cleanup deceased flies that triggered terminal events
        for event in terminal_events_buffer:
            dead_id = event["fly_id"]
            self.population.remove(dead_id)
            self.pop_manager.handle_death(event)

        return new_offspring
